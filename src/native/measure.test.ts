// The surface module, called as a surface calls it: on mount at 0 cells, then after each layout and each setState.

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import measure, { type Surface } from "./measure.js";

const BOX = "Box";
const MEDIUM = 77;
const LARGE = 73;

/** A surface laid out at `columns`, keeping what the module set and posted. */
function surfaceAt(columns: number, state?: number) {
  const posts: number[] = [];
  const surface: Surface & { posts: number[] } = {
    posts,
    columns,
    state,
    setState: (next) => (surface as { state: number | undefined }).state = next,
    post: (data) => posts.push(data),
    elements: { Box: BOX },
  };
  return surface;
}

beforeAll(() => {
  Object.assign(globalThis, { h: (type: unknown) => ({ type }) });
});
afterAll(() => {
  delete (globalThis as { h?: unknown }).h;
});

describe("the width measure", () => {
  it("posts the cells it was laid out at, and draws an empty Box", () => {
    const surface = surfaceAt(MEDIUM);
    expect(measure(null, surface)).toEqual({ type: BOX });
    expect(surface.posts).toEqual([MEDIUM]);
  });

  it("posts nothing before its first layout", () => {
    const surface = surfaceAt(0);
    measure(null, surface);
    expect(surface.posts).toEqual([]);
  });

  it("posts a width once, however often it is called again", () => {
    const surface = surfaceAt(MEDIUM);
    measure(null, surface);
    measure(null, surface);
    expect(surface.posts).toEqual([MEDIUM]);
  });

  it("posts again when the text size moves the width", () => {
    const surface = surfaceAt(LARGE, MEDIUM);
    measure(null, surface);
    expect(surface.posts).toEqual([LARGE]);
  });
});
