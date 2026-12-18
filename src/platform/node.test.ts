// Node's adapter answers what the modules it wraps answer: the port adds no opinion of its own.

import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { VIEW_EXT } from "../data/markup.js";
import { nodePlatform } from "./node.js";
import { activeTheme } from "./theme.js";
import { maxBoxWidth } from "./tty-width.js";
import { bundledViewsDir, defaultViewsPath, viewsDir } from "./view-dirs.js";

const VIEW = "box";
const FORCED_WIDTH = 60;

describe("the Node platform", () => {
  const file = path.join(bundledViewsDir(), VIEW + VIEW_EXT);

  it("reads the disk: a file's text, its bytes, its existence and its directory", () => {
    const { files } = nodePlatform;
    expect(files.read(file)).toBe(fs.readFileSync(file, "utf8"));
    expect(Buffer.from(files.readBase64(file), "base64").toString("utf8")).toBe(files.read(file));
    expect([files.exists(file), files.exists(file + VIEW_EXT)]).toEqual([true, false]);
    expect(files.list(bundledViewsDir())).toContain(VIEW + VIEW_EXT);
  });

  it("starts the search where the package's views lie", () => {
    expect(nodePlatform.viewsDir()).toBe(viewsDir());
    expect(nodePlatform.viewsPath()).toEqual(defaultViewsPath());
  });

  it("resolves the width, the theme and the parser the way the edge always did", () => {
    expect(nodePlatform.width({ width: FORCED_WIDTH })).toBe(maxBoxWidth({ width: FORCED_WIDTH }));
    expect(nodePlatform.theme()).toBe(activeTheme());
    expect(nodePlatform.markdown()).toBe(nodePlatform.markdown());
    expect(typeof nodePlatform.markdown().Lexer).toBe("function");
  });

  it("draws diagrams", () => {
    expect(nodePlatform.diagram).toBeTypeOf("function");
  });
});
