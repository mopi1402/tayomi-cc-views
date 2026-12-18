// A diagram source, drawn by the renderer it is handed and kept in the cache it is handed: nothing here reaches the
// machine, so a Node hook and a mod's sandbox draw a graph the same way. Each edge brings its own renderer and memory.

import type * as Renderer from "@tayomi/mermaid2term";
import { printedWidth } from "../layout/measure.js";

/** The SIDE a drawing is painted for, in the two words the renderer's `background` option takes. */
export const DARK_BACKGROUND = "dark";
export const LIGHT_BACKGROUND = "light";
export type Background = typeof DARK_BACKGROUND | typeof LIGHT_BACKGROUND;

/** A theme and a border mode the operator asked for, and the side of the terminal it will be painted onto. */
export interface Paint {
  theme: string;
  background: Background;
  borders?: string;
}

/** Mermaid's own default palette: what an unasked drawing takes, so a diagram looks here as it does on a forge. */
export const UNASKED_THEME = "default";
/** No padding inside a node's frame: the tighter drawing a terminal column can afford. */
export const UNASKED_BORDERS = "padless";

/**
 * The header naming a flowchart's direction, and the only directions a caller may force: `BT` and `RL` are deliberate
 * rarities and stay the author's word. Anchored to a line's start, so a label spelling `graph TD` is text.
 */
export const FLOWCHART_DIRECTION_RE = /^([ \t]*(?:flowchart|graph)[ \t]+)(TD|TB|LR)\b/m;
/** Reads ACROSS the terminal. */
export const WIDE = "LR";
/** Reads DOWN, as narrow as the same graph gets. */
export const TALL = "TD";
export type Direction = typeof WIDE | typeof TALL;

/** A drawing's footprint on screen, in COLUMNS and lines: a sequence costs bytes and no screen space. */
export interface DiagramSize {
  cols: number;
  lines: number;
}

/** A drawing, and whether it only fit the width by being FOLDED into strips. */
export interface Drawing {
  drawn: string;
  folded: boolean;
}

/** What one source drew as, at one width, paint and height: every one of them names another drawing. */
export interface DrawnKey {
  source: string;
  width: number;
  paint: Paint;
  height?: number;
}

/** Best effort on both sides: a cache that cannot answer is a miss, one that cannot keep is a redraw next time. */
export interface DrawingCache {
  get(key: DrawnKey): Drawing | undefined;
  set(key: DrawnKey, drawing: Drawing): void;
}

/** The renderer's exports a draw spends. */
export type DiagramRenderer = Pick<
  typeof Renderer,
  "declaredType" | "THEMES" | "BORDER_MODES" | "renderThemedText" | "displayWidth" | "printToConsole"
>;

/** What a renderer ends its output with, and what a DRAWING does not include. */
const TRAILING_NEWLINES = /\n+$/;

/** The same graph, asked to run in `direction`. A source whose header names no arbitrable direction is untouched. */
function orient(source: string, direction: Direction): string {
  return source.replace(FLOWCHART_DIRECTION_RE, `$1${direction}`);
}

export function sizeOf(drawn: string): DiagramSize {
  const lines = drawn.split("\n");
  return { cols: Math.max(...lines.map(printedWidth)), lines: lines.length };
}

/**
 * One diagram source, drawn to the text a terminal shows.
 *
 * THROWS where the source declares no type the renderer knows and where the renderer answers a void, and that is the
 * contract: the caller's fail-open turns the throw into the block's own markdown on screen, which for a diagram source
 * is a graph that draws itself anywhere the hook does not run.
 *
 * `height` is a ceiling the renderer tightens toward, never a promise: a graph that cannot get that short comes back
 * as short as it gets. `whole` THROWS where the drawing only fits folded, for a caller with somewhere better to put it
 * than a graph cut into strips.
 */
export function drawDiagram(
  renderer: DiagramRenderer,
  cache: DrawingCache,
  paint: Paint,
  source: string,
  width: number,
  direction?: Direction,
  height?: number,
  whole = false
): string {
  const once = (towards: Direction | undefined): Drawing => {
    // Forcing rewrites the SOURCE, so the cache needs no direction in its key: an oriented twin IS another source.
    const key = { source: towards === undefined ? source : orient(source, towards), width, paint, height };
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    const drawing = draw(renderer, key);
    cache.set(key, drawing);
    return drawing;
  };
  const drawing = once(direction);
  if (whole && drawing.folded) throw new Error(`diagram: wider than the ${width} columns it was given`);
  // Turned only under a height ceiling it misses: everywhere a drawing has the room it wants, the author's direction
  // stands. The turn is kept only when it fits UNFOLDED and is SHORTER.
  if (height === undefined || direction !== undefined) return drawing.drawn;
  const declared = source.match(FLOWCHART_DIRECTION_RE)?.[2];
  const lines = sizeOf(drawing.drawn).lines;
  if (declared === undefined || lines <= height) return drawing.drawn;
  const turned = once(declared === WIDE ? TALL : WIDE);
  return !turned.folded && sizeOf(turned.drawn).lines < lines ? turned.drawn : drawing.drawn;
}

/** One drawing, laid out: THROWS on a source the renderer does not know, and where it answers a void. */
function draw(renderer: DiagramRenderer, { source, width, paint, height }: DrawnKey): Drawing {
  // The version-skew seam: a type from a mermaid newer than this renderer is no error to it, the fallback draws ANY
  // text as flowchart boxes of its own syntax. `undefined` is the renderer's own word that it holds no parser for this
  // source, and the one chance to show the fence instead of nonsense.
  if (renderer.declaredType(source) === undefined) {
    throw new Error("diagram: the source declares no type the renderer knows");
  }
  // A name the renderer does not hold falls to the unasked one, as the border mode does: a typo changes nothing.
  const theme = renderer.THEMES.has(paint.theme) ? paint.theme : UNASKED_THEME;
  const modes: readonly string[] = renderer.BORDER_MODES;
  const borders = (modes.includes(paint.borders ?? "") ? paint.borders : UNASKED_BORDERS) as Renderer.BorderMode;
  // Folded at the width this module was GIVEN, which is the box the drawing has to sit in. Worth saying because the
  // reference binary cannot: it folds at its own console's 80 columns whatever `--width` asked for, so any box wider
  // than that came back cut through its own frame. A graph too wide to lay out still folds, at the right number now.
  const text = renderer.renderThemedText(source, { width, height, background: paint.background, borders }, theme);
  const folded = text.plain.split("\n").some((line) => renderer.displayWidth(line) > width);
  const drawn = renderer.printToConsole(text, width, paint.background);
  // A renderer drawing nothing is a failure the caller must see as one, or the view renders a void. An empty source and
  // ordinary prose both land here: neither is an error to the renderer, and both come back blank.
  if (drawn.trim() === "") throw new Error("diagram: the renderer drew nothing");
  // The renderer's own trailing newline comes OFF: what this returns is the drawing, and a view's render is a value the
  // pipeline puts its own separator after (pipeline.ts). Left on, the two stack and the diagram floats a blank line
  // above the prose that follows it.
  return { drawn: drawn.replace(TRAILING_NEWLINES, ""), folded };
}
