// A diagram drawn as a Node edge draws it (draw.ts): the renderer this package installed, a LIBRARY loaded on the first
// draw, and a cache on disk. Nothing spawns, and nothing on the machine can be missing that the lockfile did not promise.
//
// Why a cache all the same: each flush is a fresh process (hook/runner.ts), so nothing survives between two deltas,
// while transform() re-renders every block of the message on every one of them. Reading a drawing back from disk is an
// order of magnitude cheaper than laying it out again, and a diagram sitting at the top of a long message is
// re-rendered once per delta, thousands of times.
//
// The cache discipline is stream-state.ts's, for the same reason: up to three flushes are in flight at once. Write-once
// under a content hash, temporary file then atomic rename, never a read-modify-write. A key names its own value, so two
// racing writers write the same bytes and neither can lose an update.

import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { ENGINE_VERSION } from "../data/engine.js";
import { MERMAID_BORDERS_ENV, MERMAID_THEME_ENV } from "../data/markup.js";
import { DEFAULT_STATE_DIR } from "../platform/scratch.js";
import { isLight } from "../data/theme.js";
import { activeTheme } from "../platform/theme.js";
import {
  DARK_BACKGROUND,
  drawDiagram,
  FLOWCHART_DIRECTION_RE,
  LIGHT_BACKGROUND,
  sizeOf,
  TALL,
  UNASKED_BORDERS,
  UNASKED_THEME,
  WIDE,
  type Background,
  type DiagramSize,
  type Direction,
  type DrawingCache,
  type DrawnKey,
  type Paint,
} from "./draw.js";
// TYPES alone, erased at compile time. Naming the module in a VALUE import is exactly what load() exists to avoid.
import type * as Renderer from "@tayomi/mermaid2term";

/** The renderer's npm home. Resolved from THIS module, so the engine's own dependency answers wherever it is installed. */
const RENDERER_PKG = "@tayomi/mermaid2term";

let renderer: typeof Renderer | undefined;

/**
 * The renderer, loaded on the FIRST draw of a process and never before. This module sits on the path of every flush,
 * where the cache answers most of them without drawing at all, and loading the renderer costs some forty milliseconds
 * measured: hoisted to a static import, that price would be paid by every flush of every message, diagram or not.
 *
 * `require` and not `import()`, because a draw is synchronous all the way down to the pipeline that calls it. Node
 * requires an ES module from synchronous code since 22.12, which is the floor this package declares.
 */
function load(): typeof Renderer {
  renderer ??= createRequire(import.meta.url)(RENDERER_PKG) as typeof Renderer;
  return renderer;
}

const asked = (env: NodeJS.ProcessEnv, name: string, unasked: string): string => {
  const named = (env[name] ?? "").trim();
  return named === "" ? unasked : named;
};

/** Never undefined: an unasked drawing has a side too, and the two sides are two entries in the cache key. */
export function requestedPaint(env: NodeJS.ProcessEnv = process.env): Paint {
  return {
    theme: asked(env, MERMAID_THEME_ENV, UNASKED_THEME),
    background: isLight(activeTheme(env)) ? LIGHT_BACKGROUND : DARK_BACKGROUND,
    borders: asked(env, MERMAID_BORDERS_ENV, UNASKED_BORDERS),
  };
}

/** Enough of a digest to name a file, and far past collision for the handful of diagrams one message holds. */
const KEY_CHARS = 32;
const DIGEST = "sha256";
const HEX = "hex";

const CACHE_SUBDIR = "diagram";
/** What a folded drawing's file adds to the name its unfolded twin would have. */
const FOLDED_SUFFIX = ".folded";

/**
 * The key a source draws under. Width and paint are both in it: the same graph at another width, under another theme
 * or on the other side is another drawing, and a key blind to any of them hands one screen another's render.
 */
function cacheKey(source: string, width: number, paint: Paint, height?: number): string {
  return createHash(DIGEST)
    .update(`${width}\n${height ?? ""}\n${paint.theme}\n${paint.background}\n${paint.borders ?? ""}\n${source}`)
    .digest(HEX)
    .slice(0, KEY_CHARS);
}

/**
 * Where a source's drawing is kept. EXPORTED because a sidecar must name that file to prove a hit is a hit, and asking
 * the owner beats a test recomputing the same digest and drifting from it.
 *
 * Under the ENGINE'S OWN version, because a drawing belongs to the engine that made it: the state dir outlives an
 * upgrade, and the day a render changes shape, every entry an older engine wrote would otherwise be served as if it
 * were the new one. A version is what a redraw costs, and a redraw is a fraction of a millisecond.
 */
export function diagramCachePath(
  source: string,
  width: number,
  stateDir: string = DEFAULT_STATE_DIR,
  paint: Paint = requestedPaint(),
  height?: number
): string {
  return path.join(stateDir, CACHE_SUBDIR, ENGINE_VERSION, cacheKey(source, width, paint, height));
}

/** Best effort by construction: a cache that cannot be read is a cache miss, never an error on screen. */
function readCache(file: string): string | undefined {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return undefined;
  }
}

/** Write-once and atomic, so a reader sees the whole drawing or no file at all. */
function writeCache(file: string, text: string): void {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.part`;
    fs.writeFileSync(tmp, text, "utf8");
    fs.renameSync(tmp, file);
  } catch {
    // the draw still stands: a cache miss next time costs a redraw, never a render
  }
}

/** The disk under `stateDir`, keyed as diagramCachePath names a drawing: a folded one is kept apart. */
function diskCache(stateDir: string): DrawingCache {
  const file = ({ source, width, paint, height }: DrawnKey): string =>
    diagramCachePath(source, width, stateDir, paint, height);
  return {
    get: (key) => {
      const hit = readCache(file(key));
      if (hit !== undefined) return { drawn: hit, folded: false };
      const foldedHit = readCache(file(key) + FOLDED_SUFFIX);
      return foldedHit === undefined ? undefined : { drawn: foldedHit, folded: true };
    },
    set: (key, drawing) => writeCache(drawing.folded ? file(key) + FOLDED_SUFFIX : file(key), drawing.drawn),
  };
}

/** One diagram source, drawn as `drawDiagram` says, by the renderer this package installed and under `stateDir`. */
export function renderDiagram(
  source: string,
  width: number,
  stateDir: string | undefined = DEFAULT_STATE_DIR,
  direction?: Direction,
  env: NodeJS.ProcessEnv = process.env,
  height?: number,
  whole = false,
  side?: Background
): string {
  // A side asked for outranks the host's own: a page showing either wants both drawings.
  const paint = { ...requestedPaint(env), ...(side === undefined ? {} : { background: side }) };
  return drawDiagram(load(), diskCache(stateDir ?? DEFAULT_STATE_DIR), paint, source, width, direction, height, whole);
}

/**
 * Both footprints of one graph, for the layer that DECIDES: this module makes direction measurable and forceable only.
 * `undefined` where the header names no arbitrable direction. Each measure is a cached render, forcing after is free.
 */
export function measureDiagram(
  source: string,
  width: number,
  stateDir: string | undefined = DEFAULT_STATE_DIR
): Record<Direction, DiagramSize> | undefined {
  if (!FLOWCHART_DIRECTION_RE.test(source)) return undefined;
  return {
    [WIDE]: sizeOf(renderDiagram(source, width, stateDir, WIDE)),
    [TALL]: sizeOf(renderDiagram(source, width, stateDir, TALL)),
  };
}
