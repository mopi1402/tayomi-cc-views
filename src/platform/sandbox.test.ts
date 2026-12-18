// The platform a mod's sandbox offers: every view on the path read once through `$.fs`, then answered synchronously,
// since the core asks while it draws. An `$.fs` in memory shows what it was asked and when.

import { describe, it, expect } from "vitest";
import { printedText } from "../layout/measure.js";
import { sandboxPlatform, type SandboxFs } from "./sandbox.js";
import { join } from "./platform.js";
import { DEFAULT_THEME } from "../data/theme.js";
import { DARK_BACKGROUND, LIGHT_BACKGROUND, type Background } from "../diagram/draw.js";
import { VIEW_EXT } from "../data/markup.js";

const HOST = "host/views";
const ENGINE = "engine/views";
const BOX = `box${VIEW_EXT}`;
const TLDR = `tldr${VIEW_EXT}`;
const IMAGE = "box.png";
const STRAY = "README.md";
const NOTES = "notes";
const WIDTH = 42;
const NODE = "source";
const GRAPH = `flowchart TD\n  A[${NODE}] --> B[render]`;

/** A disk of `dir -> name -> text`, listing a nested directory and a stray file beside the views. */
function memoryFs(disk: Record<string, Record<string, string>>): SandboxFs & { reads: string[] } {
  const reads: string[] = [];
  const held = (file: string): string => {
    reads.push(file);
    const [dir, name] = [file.slice(0, file.lastIndexOf("/")), file.slice(file.lastIndexOf("/") + 1)];
    return disk[dir][name];
  };
  return {
    reads,
    list: async (dir) => {
      const names = disk[dir];
      if (names === undefined) throw new Error(`ENOENT: ${dir}`);
      return [...Object.keys(names).map((name) => ({ name, kind: "file" })), { name: NOTES, kind: "dir" }];
    },
    read: async (file) => held(file),
    bytes: async (file) => held(file),
  };
}

const disk = {
  [HOST]: { [BOX]: "host box", [IMAGE]: "iVBORw0KGgo=", [STRAY]: "notes" },
  [ENGINE]: { [BOX]: "engine box", [TLDR]: "tldr" },
};

describe("the sandbox platform", () => {
  it("reads every view on the path and every image beside them once, and nothing else", async () => {
    const fs = memoryFs(disk);
    await sandboxPlatform(fs, [HOST, ENGINE]);
    expect(fs.reads.sort()).toEqual([join(ENGINE, BOX), join(ENGINE, TLDR), join(HOST, BOX), join(HOST, IMAGE)].sort());
  });

  it("holds an image as the bytes it was lent, never as a view", async () => {
    const { files } = await sandboxPlatform(memoryFs(disk), [HOST]);
    expect(files.readBase64(join(HOST, IMAGE))).toBe(disk[HOST][IMAGE]);
    expect(files.list(HOST)).toEqual([BOX]);
  });

  it("answers from what it read, each dir its own views", async () => {
    const { files } = await sandboxPlatform(memoryFs(disk), [HOST, ENGINE]);
    expect(files.read(join(HOST, BOX))).toBe(disk[HOST][BOX]);
    expect([files.exists(join(ENGINE, TLDR)), files.exists(join(HOST, TLDR))]).toEqual([true, false]);
    expect(files.list(ENGINE).sort()).toEqual([BOX, TLDR]);
  });

  it("holds no view for a dir the disk lacks, as a search path routinely names one", async () => {
    const { files } = await sandboxPlatform(memoryFs(disk), ["gone", ENGINE]);
    expect(files.list("gone")).toEqual([]);
  });

  it("refuses by name a file it never read", async () => {
    const { files } = await sandboxPlatform(memoryFs(disk), [HOST]);
    expect(files.exists(join(HOST, STRAY))).toBe(false);
    expect(() => files.read(join(HOST, STRAY))).toThrow(STRAY);
    expect(() => files.readBase64(join(HOST, STRAY))).toThrow(STRAY);
  });

  it("keeps the path in the host's order, the engine's own views last", async () => {
    const platform = await sandboxPlatform(memoryFs(disk), [HOST, ENGINE]);
    expect([platform.viewsPath(), platform.viewsDir()]).toEqual([[HOST, ENGINE], ENGINE]);
  });

  it("draws at the width each render is handed, on the host's own default theme", async () => {
    const platform = await sandboxPlatform(memoryFs(disk), [HOST]);
    expect(platform.width({ width: WIDTH })).toBe(WIDTH);
    expect(platform.width()).toBeGreaterThan(WIDTH);
    expect(platform.theme()).toBe(DEFAULT_THEME);
  });

  it("draws a diagram with the renderer it was bundled with", async () => {
    const platform = await sandboxPlatform(memoryFs(disk), [HOST]);
    expect(printedText(platform.diagram?.(GRAPH, WIDTH) ?? "")).toContain(NODE);
  });

  it("draws a diagram for the side it is asked, the same drawing under other inks", async () => {
    const platform = await sandboxPlatform(memoryFs(disk), [HOST]);
    const side = (background?: Background): string =>
      platform.diagram?.(GRAPH, WIDTH, undefined, undefined, undefined, undefined, false, background) ?? "";
    expect(side(LIGHT_BACKGROUND)).not.toBe(side());
    expect(printedText(side(LIGHT_BACKGROUND))).toBe(printedText(side()));
    expect(side(DARK_BACKGROUND)).toBe(side());
  });

  it("lends the parser it was bundled with", async () => {
    const platform = await sandboxPlatform(memoryFs(disk), [HOST]);
    expect(typeof platform.markdown().Lexer).toBe("function");
  });
});
