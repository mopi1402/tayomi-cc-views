// The engine's CORE runs where Node does not: a Claude Code mod draws with it inside a sandbox holding neither Node's
// modules nor `process`. Every module the core reaches is read here, so a Node import slipped into a render fails this
// suite and never a session. What the machine offers arrives through the platform port (src/platform/platform.ts).

import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src");

/** What the sandbox runs: the mod's entry and its surface module, the pipeline, and the palette a host extends. */
const CORE_ENTRIES = ["mod.ts", "native/measure.ts", "pipeline.ts", "style.ts"];

/** The globals Node lends a module that the sandbox lacks, reached without an import. */
const PROCESS = "process";
const NODE_GLOBALS: ReadonlySet<string> = new Set([PROCESS, "Buffer", "require", "__dirname", "__filename"]);
/**
 * Packages the sandbox runs as they are: pure ESM, which the host's build bundles into the mod. Of @tayomi/utils only
 * the two narrow doors: its root barrel also opens `io` and `process`, which are Node's.
 */
const PURE_PACKAGES: ReadonlySet<string> = new Set([
  "marked",
  "@tayomi/mermaid2term",
  "@tayomi/cc-system-message",
  "@tayomi/utils/ansi",
  "@tayomi/utils/terminal",
]);
const RELATIVE = ".";
const TS_EXT = ".ts";
const JS_EXT = /\.js$/;

/** Every value import a module makes, and every way it reaches the host process without one. */
function touches(file: string): { imports: string[]; ambient: string[] } {
  const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const imports: string[] = [];
  const ambient: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) && !node.importClause?.isTypeOnly && ts.isStringLiteral(node.moduleSpecifier)) {
      imports.push(node.moduleSpecifier.text);
    } else if (ts.isExportDeclaration(node) && !node.isTypeOnly && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      imports.push(node.moduleSpecifier.text);
    } else if (ts.isMetaProperty(node) && node.keywordToken === ts.SyntaxKind.ImportKeyword) {
      ambient.push(node.getText());
    } else if (
      ts.isIdentifier(node) &&
      NODE_GLOBALS.has(node.text) &&
      !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node)
    ) {
      ambient.push(node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { imports, ambient };
}

/** Each module the entries reach, keyed by its path under src/, with what it reaches outside the core. */
function reach(entries: string[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const queue = entries.map((entry) => path.join(SRC, entry));
  while (queue.length > 0) {
    const file = queue.shift()!;
    const rel = path.relative(SRC, file);
    if (out.has(rel)) continue;
    const { imports, ambient } = touches(file);
    const outside = imports.filter((spec) => !spec.startsWith(RELATIVE) && !PURE_PACKAGES.has(spec));
    out.set(rel, [...new Set([...outside, ...ambient])]);
    for (const spec of imports) {
      if (spec.startsWith(RELATIVE)) queue.push(path.resolve(path.dirname(file), spec.replace(JS_EXT, TS_EXT)));
    }
  }
  return out;
}

describe("the core", () => {
  it("reaches no Node module and no process", () => {
    const offenders = [...reach(CORE_ENTRIES)].filter(([, outside]) => outside.length > 0);
    expect(Object.fromEntries(offenders)).toEqual({});
  });

  it("loads with no platform installed: a module asking for one while it loads would beat every edge to it", async () => {
    // A fresh graph holds a fresh port, empty: the state every edge's imports run in, before its own body installs.
    vi.resetModules();
    for (const rel of reach(CORE_ENTRIES).keys()) await expect(import(path.join(SRC, rel))).resolves.toBeDefined();
  });

  it("is told apart from a module that does reach Node", () => {
    const fixture = path.join(SRC, "platform", "tty-width.ts");
    expect(touches(fixture).imports).toContain("node:fs");
    expect(touches(fixture).ambient).toContain(PROCESS);
  });
});
