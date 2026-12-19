// What a picture paints a run with: the SGR a render wrote, read back into CSS for a page that has no terminal theme.

import {
  BG_BRIGHT_FIRST,
  BG_BRIGHT_LAST,
  BG_FIRST,
  BG_LAST,
  BG_TO_FG,
  BOLD,
  BRIGHT_TO_SLOT,
  DIM,
  EXT_BG,
  EXT_FG,
  EXT_HEAD,
  EXT_SPAN,
  FG_BRIGHT_FIRST,
  FG_BRIGHT_LAST,
  FG_FIRST,
  FG_LAST,
  INDEX_SEL,
  PARAM,
  RESET,
  RGB_SEL,
  SGR,
  indexRgb,
} from "../data/sgr.js";
import { clusterMap, clusterWidth } from "@tayomi/utils/terminal";
import { ANSI_RE } from "../style.js";

/** The sixteen theme slots, set for the dark page Desktop shows the image on: an image has no theme to ask. */
const THEME_SLOTS = [
  "#000000", "#cd3131", "#0dbc79", "#e5e510", "#2472c8", "#bc3fbc", "#11a8cd", "#e5e5e5",
  "#666666", "#f14c4c", "#23d18b", "#f5f543", "#3b8eea", "#d670d6", "#29b8db", "#ffffff",
];
const DIM_OPACITY = 0.55;
/** The ink a run with no colour of its own wears. No ground: the image lies on the page it is shown in. */
export const INK = "#e6e6e6";
/** The dark page those inks are set for, laid under a drawing a light page shows in them. */
export const GROUND = "#1a1a1a";
/** What a run with no colour of its own wears in a drawing painted for a light page. */
export const LIGHT_INK = "#1a1a1a";

/** What the sequences read so far paint the next run with. */
export interface Pen {
  fg?: string;
  bg?: string;
  /** The theme slot an ink was named by, which a terminal paints in its own theme's colour. */
  fgSlot?: number;
  bgSlot?: number;
  bold?: boolean;
  dim?: boolean;
}

const inRange = (n: number, first: number, last: number): boolean => n >= first && n <= last;
// Hex, the one raw form both a page's CSS and a mod's elements take.
const HEX = 16;
const BYTE_DIGITS = 2;
const rgbCss = (rgb: readonly number[]): string =>
  `#${rgb.map((n) => n.toString(HEX).padStart(BYTE_DIGITS, "0")).join("")}`;
/** The ink an index paints with: a theme slot as this page sets it, or the cube's and the ramp's own RGB. */
export const slotCss = (n: number): string | undefined => {
  if (n < THEME_SLOTS.length) return THEME_SLOTS[n];
  const rgb = indexRgb(n);
  return rgb && rgbCss(rgb);
};

/** A base-sixteen ink's slot, or undefined for any other parameter. */
function baseSlot(n: number): number | undefined {
  if (inRange(n, FG_FIRST, FG_LAST)) return n - FG_FIRST;
  if (inRange(n, FG_BRIGHT_FIRST, FG_BRIGHT_LAST)) return n - FG_BRIGHT_FIRST + BRIGHT_TO_SLOT;
  return undefined;
}

/** A slot of the theme's sixteen, or undefined for an ink past them. */
const themeSlot = (n: number | undefined): number | undefined =>
  n !== undefined && n < THEME_SLOTS.length ? n : undefined;

/** The pen once one sequence is read; an empty or unreadable one is a reset, as a terminal reads it. */
export function readSgr(pen: Pen, sequence: string): Pen {
  const p = (SGR.exec(sequence)?.[1] ?? RESET).split(PARAM);
  let next: Pen = { ...pen };
  for (let i = 0; i < p.length; i++) {
    const n = Number(p[i]);
    if (p[i] === RESET || p[i] === "") next = {};
    else if (p[i] === BOLD) next.bold = true;
    else if (p[i] === DIM) next.dim = true;
    else if (n === EXT_FG || n === EXT_BG) {
      const sel = p[i + 1];
      const index = sel === INDEX_SEL ? Number(p[i + EXT_HEAD]) : undefined;
      const colour =
        index !== undefined
          ? slotCss(index)
          : sel === RGB_SEL
            ? rgbCss(p.slice(i + EXT_HEAD, i + EXT_SPAN[RGB_SEL]).map(Number))
            : undefined;
      if (n === EXT_FG) [next.fg, next.fgSlot] = [colour, themeSlot(index)];
      else [next.bg, next.bgSlot] = [colour, themeSlot(index)];
      i += (EXT_SPAN[sel] ?? 1) - 1;
    } else if (inRange(n, BG_FIRST, BG_LAST) || inRange(n, BG_BRIGHT_FIRST, BG_BRIGHT_LAST)) {
      next.bgSlot = baseSlot(n - BG_TO_FG);
      next.bg = next.bgSlot === undefined ? undefined : slotCss(next.bgSlot);
    } else {
      const slot = baseSlot(n);
      if (slot !== undefined) [next.fg, next.fgSlot] = [slotCss(slot), slot];
    }
  }
  return next;
}

/** The pen as an inline style, empty for a pen that paints nothing. */
export const penCss = (pen: Pen): string =>
  [
    pen.fg && `color:${pen.fg}`,
    pen.bg && `background:${pen.bg}`,
    pen.bold && "font-weight:bold",
    pen.dim && `opacity:${DIM_OPACITY}`,
  ]
    .filter(Boolean)
    .join(";");

/** One cluster of a drawn line: the column it opens at, the columns it spans, and the pen it is printed in. */
export interface Cell {
  c: string;
  col: number;
  w: number;
  pen: Pen;
}

/** Every cluster of a line with the column it opens at and the pen it is printed in. */
export function* cellsOf(line: string): Generator<Cell> {
  let pen: Pen = {};
  let col = 0;
  let at = 0;
  const runs: { text: string; pen: Pen }[] = [];
  for (const m of line.matchAll(ANSI_RE)) {
    runs.push({ text: line.slice(at, m.index), pen });
    pen = readSgr(pen, m[0]);
    at = m.index + m[0].length;
  }
  runs.push({ text: line.slice(at), pen });
  for (const run of runs) {
    for (const c of clusterMap(run.text).values()) {
      const w = clusterWidth(c);
      yield { c, col, w, pen: run.pen };
      col += w;
    }
  }
}
