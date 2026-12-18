// Where a search path starts on disk. The order is the override contract (template/load.test.ts asserts the walk);
// this suite pins the dirs it is handed: the package's own views last, a project's ahead of them.

import { describe, it, expect, afterAll, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PROJECT_DIR_ENV, VIEWS_DIR, VIEW_EXT } from "../data/markup.js";
import { loadTemplate } from "../template/load.js";
import { bundledViewsDir, defaultViewsPath, viewsDir } from "./view-dirs.js";

/** The health check the package ships, which must resolve wherever the engine runs. */
const BUNDLED = "welcome";
/** Read from the manifest rather than retyped, since drift is the thing being gated. */
const OWN_NAME = (
  JSON.parse(fs.readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as {
    name: string;
  }
).name;

const dirs: string[] = [];
const mkdir = (): string => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cc-views-dirs-"));
  dirs.push(dir);
  return dir;
};
afterAll(() => dirs.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

describe("the default search path", () => {
  it("ends on the package's own views, so the bundled health check always resolves", () => {
    const search = defaultViewsPath();
    expect(search[search.length - 1]).toBe(bundledViewsDir());
    expect(() => loadTemplate(BUNDLED, search)).not.toThrow();
  });

  it("puts the project's own views/ ahead of them, so a project can shadow one", () => {
    const search = defaultViewsPath();
    const project = search.indexOf(path.join(process.cwd(), VIEWS_DIR));
    expect(project).toBeGreaterThanOrEqual(0);
    expect(project).toBeLessThan(search.length - 1);
  });

  it("finds the project's views/ from the PROJECT root, not from wherever the session cd'ed to", () => {
    // A hook inherits the session's cwd, which follows a `cd views`: the project's eight views vanished from a sandbox
    // session that way, drawn raw (2026-10-22). Claude Code pins the root in CLAUDE_PROJECT_DIR for every hook.
    const root = mkdir();
    vi.stubEnv(PROJECT_DIR_ENV, root);
    try {
      expect(defaultViewsPath()).toContain(path.join(root, VIEWS_DIR));
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("resolves the bundled dir to somewhere that actually holds the health check", () => {
    expect(fs.existsSync(path.join(bundledViewsDir(), BUNDLED + VIEW_EXT))).toBe(true);
  });

  // The defect this pins: the dir is found by walking UPWARDS, and a host that bundles the engine has its own views/
  // one hop above the bundle. Claiming it made the engine serve the host's templates as its own, silently, which is
  // what a `cp` into the host's tree was papering over. Whatever comes back, the manifest beside it must name US. This
  // also gates the package name the resolution is spelled with: a name that no longer matches the manifest makes every
  // candidate fail the check, and the dir handed back then holds no manifest at all.
  it("answers with a dir belonging to THIS package, never one it merely found above", () => {
    const parent = path.dirname(bundledViewsDir());
    const manifest: unknown = JSON.parse(fs.readFileSync(path.join(parent, "package.json"), "utf8"));
    expect((manifest as { name?: unknown }).name).toBe(OWN_NAME);
  });

  it("names a plugin's own views dir when the host sets its root", () => {
    const root = mkdir();
    const before = process.env.CLAUDE_PLUGIN_ROOT;
    process.env.CLAUDE_PLUGIN_ROOT = root;
    try {
      expect(viewsDir()).toBe(path.join(root, VIEWS_DIR));
    } finally {
      if (before == null) delete process.env.CLAUDE_PLUGIN_ROOT;
      else process.env.CLAUDE_PLUGIN_ROOT = before;
    }
  });
});
