// The port itself: one adapter installed, read back whole, and a core asking too early told so by name.

import { describe, it, expect, afterEach, vi } from "vitest";
import { install, join, platform, type Platform } from "./platform.js";
import { nodePlatform } from "./node.js";

const DIR = "views";
const FILE = "box.view";

afterEach(() => install(nodePlatform));

describe("the platform port", () => {
  it("answers with the adapter an edge installed, whole", () => {
    const sandbox: Platform = { ...nodePlatform, viewsPath: () => [DIR] };
    install(sandbox);
    expect(platform()).toBe(sandbox);
  });

  it("refuses by name when no edge installed one, rather than drawing on a guess", async () => {
    vi.resetModules();
    const fresh = await import("./platform.js");
    expect(() => fresh.platform()).toThrow(/no platform installed/);
  });
});

describe("a path the core spells", () => {
  it("joins a dir and a file with one solidus, a trailing one included", () => {
    expect(join(DIR, FILE)).toBe(`${DIR}/${FILE}`);
    expect(join(`${DIR}/`, FILE)).toBe(`${DIR}/${FILE}`);
  });
});
