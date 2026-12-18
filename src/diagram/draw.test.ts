// The drawing as any edge drives it: a renderer and a cache handed in. What it owes: each drawing laid out once per
// cache, a source the renderer does not know refused, and a graph turned only when that is what fits a height.

import { describe, it, expect } from "vitest";
import * as mermaid2term from "@tayomi/mermaid2term";
import { printedText } from "../layout/measure.js";
import {
  DARK_BACKGROUND,
  drawDiagram,
  sizeOf,
  UNASKED_BORDERS,
  UNASKED_THEME,
  type DiagramRenderer,
  type Drawing,
  type DrawingCache,
  type Paint,
} from "./draw.js";

const PAINT: Paint = { theme: UNASKED_THEME, background: DARK_BACKGROUND, borders: UNASKED_BORDERS };
const WIDTH = 60;
const NODE = "source";
const GRAPH = `flowchart TD\n  A[${NODE}] --> B[render]`;
/** A chain that runs long down and short across. */
const CHAIN = "flowchart TD\n  A --> B --> C --> D --> E";

/** The bundled renderer, counting the layouts it is asked for. */
function counted(): { renderer: DiagramRenderer; layouts: () => number } {
  let layouts = 0;
  const renderer: DiagramRenderer = {
    ...mermaid2term,
    renderThemedText: (...args) => (layouts++, mermaid2term.renderThemedText(...args)),
  };
  return { renderer, layouts: () => layouts };
}

function mapCache(): DrawingCache & { size: () => number } {
  const held = new Map<string, Drawing>();
  return {
    get: (key) => held.get(JSON.stringify(key)),
    set: (key, drawing) => void held.set(JSON.stringify(key), drawing),
    size: () => held.size,
  };
}

describe("drawDiagram", () => {
  it("draws a source the renderer knows, and lays it out once for a cache that keeps it", () => {
    const { renderer, layouts } = counted();
    const cache = mapCache();
    const first = drawDiagram(renderer, cache, PAINT, GRAPH, WIDTH);
    expect(printedText(first)).toContain(NODE);
    expect(drawDiagram(renderer, cache, PAINT, GRAPH, WIDTH)).toBe(first);
    expect(layouts()).toBe(1);
  });

  it("keeps another width as another drawing", () => {
    const cache = mapCache();
    drawDiagram(mermaid2term, cache, PAINT, GRAPH, WIDTH);
    drawDiagram(mermaid2term, cache, PAINT, GRAPH, WIDTH / 2);
    expect(cache.size()).toBe(2);
  });

  it("refuses a source that declares no type the renderer knows, which a caller shows as its fence", () => {
    expect(() => drawDiagram(mermaid2term, mapCache(), PAINT, "plain prose", WIDTH)).toThrow();
  });

  it("turns a graph that misses its height ceiling when the other direction is shorter", () => {
    const tall = drawDiagram(mermaid2term, mapCache(), PAINT, CHAIN, WIDTH);
    const ceiling = sizeOf(tall).lines - 1;
    expect(sizeOf(drawDiagram(mermaid2term, mapCache(), PAINT, CHAIN, WIDTH, undefined, ceiling)).lines).toBeLessThan(
      sizeOf(tall).lines
    );
  });
});
