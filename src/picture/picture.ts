// A view as ONE markdown image for a client showing no ANSI (Claude Desktop), drawn again at every band of its column.

import { NL, TABLE_MARK } from "../data/markup.js";
import { CAP_LEFT, CAP_RIGHT, FRAME_BL, FRAME_BR, FRAME_H, FRAME_TL, FRAME_TR, FRAME_V, GUTTER_BAR } from "../data/glyphs.js";
import { FIGURE_RE, figureAt, figureOf, type Figure } from "../data/marks.js";
import { displayWidth } from "@tayomi/utils/terminal";
import { ANSI_RE } from "../style.js";
import { GROUND, INK, LIGHT_INK, cellsOf, penCss } from "./ink.js";
import type { DrawOptions, RenderOptions } from "../options.js";

/** The code column of Claude Desktop, which a table cell reaches and a paragraph does not: 735 px wide (2026-11-03). */
const COLUMN = 735;
/** The widths a window narrower than that gives the column, and one past it. */
const BAND_FIRST = 480;
const BAND_LAST = 740;
const BAND_STEP = 20;
const BANDS: readonly number[] = Array.from(
  { length: (BAND_LAST - BAND_FIRST) / BAND_STEP + 1 },
  (_, i) => BAND_FIRST + i * BAND_STEP
);

/** Menlo's advance, the width every column is laid out on. */
const ADVANCE = 0.602;
const FONT = 14;
const LINE_HEIGHT = 1.45;
/** How far a narrow band may shrink its font, once its lines are as tight as they go. */
const FONT_MIN = 10;
const FONT_STEP = 0.5;
/** The room a band has to spare goes to blank lines first, then to every line, each capped; the rest centres it. */
const LH_MIN = 1.2;
const LH_MAX = 1.7;
/** How tight a block of fill may go, nothing parting its rows. */
const LH_MIN_FILLED = 1.05;
const BLANK_GROWTH = 2;
/** A blank line spread no further than a text line. */
const UNSPREAD = 1;
/** A row of half blocks, whose pixels join only while its rows touch. */
const PIXEL_LH = 1;
/** Every number the image carries is rounded here: a sixteen-digit float costs bytes and draws nothing more. */
const DECIMALS = 4;
/** The band the code column lights, whose natural height fixes the image's: wider ones spread out, narrower ones tighten. */
const REFERENCE = Math.max(...BANDS.filter((band) => band <= COLUMN));

export const SVG_NS = "http://www.w3.org/2000/svg";
const XHTML_NS = "http://www.w3.org/1999/xhtml";
/** What every picture's source opens on, and how a reader of the message knows one was drawn. */
export const PICTURE_URI = "data:image/svg+xml;base64,";

const columnsAt = (band: number, font: number): number => Math.floor(band / (ADVANCE * font));
const fixed = (n: number): number => Number(n.toFixed(DECIMALS));

/** The Block Elements, whose halves draw pixels only while the rows they sit on touch. */
const BLOCKS_FIRST = 0x2580;
const BLOCKS_LAST = 0x259f;

/** UTF-8, then base64: no Buffer outside Node. */
const base64 = (text: string): string =>
  btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(""));

const escapeXml = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** What a blank line holds, since an empty row has no line box and would fold to nothing. */
const BLANK_ROW = " ";

/** Every class the markup and the stylesheet must agree on. */
export const CLASS = {
  band: "b",
  line: "l",
  rows: "k",
  dashes: "h",
  cell: "c",
  frame: "v",
  gutter: "q",
  figure: "f",
  fill: "g",
  topLeft: "tl",
  topRight: "tr",
  bottomLeft: "bl",
  bottomRight: "br",
  capLeft: "cl",
  capRight: "cr",
} as const;

/** The glyphs drawn as CSS, so a line box taller than the font's never opens a gap in a frame. */
const STROKES: Readonly<Record<string, string>> = { [FRAME_V]: CLASS.frame, [GUTTER_BAR]: CLASS.gutter };
const DRAWN: Readonly<Record<string, string>> = {
  [FRAME_TL]: `<span class="${CLASS.topLeft}"><i></i></span>`,
  [FRAME_TR]: `<span class="${CLASS.topRight}"><i></i></span>`,
  [FRAME_BL]: `<span class="${CLASS.bottomLeft}"><i></i></span>`,
  [FRAME_BR]: `<span class="${CLASS.bottomRight}"><i></i></span>`,
  [CAP_LEFT]: `<span class="${CLASS.capLeft}"></span>`,
  [CAP_RIGHT]: `<span class="${CLASS.capRight}"></span>`,
};
const ASCII = /^[\x20-\x7e]$/;
const TRAILING_BLANKS = /\s+$/;

/** A vertical glyph lifted out of its row, to be drawn down every row it runs through in one piece. */
interface Stroke {
  col: number;
  cls: string;
  style: string;
}

/** A figure and the column it opens at. */
export interface Placed {
  col: number;
  figure: Figure;
}

/** Columns `start` to `end` of a row, laid on one ground; `capped` once a Powerline cap closes it. */
interface Segment {
  start: number;
  end: number;
  ink: string;
  capped: boolean;
}

interface Row {
  html: string;
  strokes: Stroke[];
  figures: Placed[];
  fills: Segment[];
}

/** The grounds a line lays, each cap that closes one folded into it, and the columns of the caps so absorbed. */
function groundsOf(line: string): { fills: Segment[]; absorbed: Set<number> } {
  const fills: Segment[] = [];
  const caps: { col: number; c: string; ink: string | undefined }[] = [];
  for (const { c, col, w, pen } of cellsOf(line)) {
    if (c === CAP_LEFT || c === CAP_RIGHT) caps.push({ col, c, ink: pen.fg });
    if (pen.bg === undefined || w === 0) continue;
    const last = fills.at(-1);
    if (last && last.ink === pen.bg && last.end === col) last.end = col + w;
    else fills.push({ start: col, end: col + w, ink: pen.bg, capped: false });
  }
  const absorbed = new Set<number>();
  for (const cap of caps) {
    const closed = fills.find((f) =>
      f.ink === cap.ink && (cap.c === CAP_LEFT ? f.start === cap.col + 1 : f.end === cap.col)
    );
    if (!closed) continue;
    if (cap.c === CAP_LEFT) closed.start = cap.col;
    else closed.end = cap.col + 1;
    closed.capped = true;
    absorbed.add(cap.col);
  }
  return { fills, absorbed };
}

/** The line's figures where they open, and the line without them: the blank cells they lie over stay. */
export function liftFigures(line: string): { line: string; figures: Placed[] } {
  const figures = [...line.matchAll(FIGURE_RE)].map((m) => ({
    col: displayWidth(line.slice(0, m.index).replace(FIGURE_RE, "").replace(ANSI_RE, "")),
    figure: figureAt(m),
  }));
  return { line: figures.length === 0 ? line : line.replace(FIGURE_RE, ""), figures };
}

/** One drawn line as HTML: every run wears the pen its sequences leave it, laid on the engine's columns, its ground lifted out. */
function rowOf(drawn: string): Row {
  const { line, figures } = liftFigures(drawn);
  const { fills, absorbed } = groundsOf(line);
  let html = "";
  let inner = "";
  let plain = "";
  let dashes = 0;
  let style = "";
  const strokes: Stroke[] = [];
  const flush = (): void => {
    inner += escapeXml(plain);
    plain = "";
    if (dashes > 0) inner += `<span class="${CLASS.dashes}" style="width:${dashes}ch"></span>`;
    dashes = 0;
  };
  const close = (): void => {
    flush();
    if (inner !== "") html += style === "" ? inner : `<span style="${style}">${inner}</span>`;
    inner = "";
  };
  for (const { c, col, w, pen } of cellsOf(line)) {
    // The ground is drawn behind the rows as one shape, so a run carries its ink alone.
    const here = penCss({ ...pen, bg: undefined });
    if (here !== style) {
      close();
      style = here;
    }
    if (c === FRAME_H) {
      if (plain !== "") flush();
      dashes++;
      continue;
    }
    if (dashes > 0) flush();
    if (absorbed.has(col)) plain += " ";
    else if (c in STROKES) {
      // The bar's cell stays in the row as a blank, so every column after it keeps its place.
      strokes.push({ col, cls: STROKES[c], style: here });
      plain += " ";
    } else if (c in DRAWN) {
      flush();
      inner += DRAWN[c];
    } else if (ASCII.test(c) || w === 0) plain += c;
    else {
      flush();
      inner += `<span class="${CLASS.cell}" style="width:${w}ch">${escapeXml(c)}</span>`;
    }
  }
  close();
  return { html: html === "" ? BLANK_ROW : html, strokes, figures, fills };
}

/** A render's rows, less the blank ones it ends on, which would only sink the image's last line: a figure's are its own. */
function linesOf(drawn: string): string[] {
  const all = drawn.split(NL);
  const kept = drawn.replace(TRAILING_BLANKS, "").split(NL);
  const reach = Math.max(0, ...all.flatMap((line, r) => [...line.matchAll(FIGURE_RE)].map((m) => r + figureAt(m).rows)));
  return kept.length >= reach ? kept : [...kept, ...all.slice(kept.length, reach)];
}

/** A filled row is a text row laid on a ground, which may sit tighter than text: nothing parts its rows. */
type RowKind = "text" | "filled" | "blank" | "pixel";

function rowKind(line: string): RowKind {
  const printed = line.replace(ANSI_RE, "");
  if (groundsOf(line.replace(FIGURE_RE, "")).fills.length && !isPixel(printed)) return "filled";
  if (printed.trim() === "") return "blank";
  return isPixel(printed) ? "pixel" : "text";
}

function isPixel(printed: string): boolean {
  return [...printed].some((c) => {
    const cp = c.codePointAt(0) ?? 0;
    return c !== GUTTER_BAR && cp >= BLOCKS_FIRST && cp <= BLOCKS_LAST;
  });
}

/** A band's line height, and the factor a blank line spreads by on top of it. */
interface Spacing {
  lh: number;
  blank: number;
}
const NATURAL: Spacing = { lh: LINE_HEIGHT, blank: UNSPREAD };

/** The spacing that fills `room` em with these rows, or undefined when even the tightest one overflows it. */
function spacing(kinds: readonly RowKind[], room: number, floored = true): Spacing | undefined {
  const plain = kinds.filter((k) => k === "text").length;
  const text = plain + kinds.filter((k) => k === "filled").length;
  const blank = kinds.filter((k) => k === "blank").length;
  // A pixel row keeps one line height whatever the band does, so it only ever takes room away.
  const free = room - kinds.filter((k) => k === "pixel").length;
  const spread = text + blank;
  if (spread === 0) return free < 0 && floored ? undefined : { lh: LINE_HEIGHT, blank: UNSPREAD };
  if (free <= spread * LINE_HEIGHT) {
    const lh = Math.max(0, free) / spread;
    const floor = !floored ? 0 : plain === 0 ? LH_MIN_FILLED : LH_MIN;
    return lh < floor ? undefined : { lh, blank: UNSPREAD };
  }
  const blankFactor = blank === 0 ? UNSPREAD : Math.min(BLANK_GROWTH, (free - text * LINE_HEIGHT) / (blank * LINE_HEIGHT));
  if (blankFactor < BLANK_GROWTH && blank > 0) return { lh: LINE_HEIGHT, blank: blankFactor };
  return { lh: Math.min(LH_MAX, free / (text + blank * blankFactor)), blank: blankFactor };
}

/** A band as it will be laid out: the font it settled on, the lines drawn at that font's columns, and their spacing. */
interface Layout {
  font: number;
  lines: string[];
  kinds: RowKind[];
  space: Spacing;
}

/** The largest font whose lines fit the band once spaced, or the smallest font at its tightest when none does. */
function layout(band: number, room: number, drawAt: (columns: number) => string[]): Layout {
  for (let font = FONT; ; font -= FONT_STEP) {
    const lines = drawAt(columnsAt(band, font));
    const kinds = lines.map(rowKind);
    const space = spacing(kinds, room / font);
    if (space) return { font, lines, kinds, space };
    // Past the font's floor the lines tighten past theirs: a band that overflows hides its last rows.
    if (font - FONT_STEP < FONT_MIN) return { font, lines, kinds, space: spacing(kinds, room / font, false) ?? NATURAL };
  }
}

/** What one row stands, in em of its band's font. */
function rowEm(kind: RowKind, space: Spacing): number {
  if (kind === "pixel") return PIXEL_LH;
  return kind === "blank" ? space.lh * space.blank : space.lh;
}

/** One row's own line height, written only where it differs from the band's. */
const rowStyle = (kind: RowKind, space: Spacing): string =>
  kind === "text" || kind === "filled" || (kind === "blank" && space.blank === UNSPREAD) ? "" : ` style="line-height:${fixed(rowEm(kind, space))}"`;

/** Every vertical glyph as one stroke per unbroken run down the same column, in the same kind and the same ink. */
function strokesOf(rows: readonly Row[], heights: readonly number[]): string {
  const open = new Map<string, { top: number; height: number; stroke: Stroke }>();
  let out = "";
  const close = ({ top, height, stroke }: { top: number; height: number; stroke: Stroke }): void => {
    const ink = stroke.style === "" ? "" : `;${stroke.style}`;
    out += `<i class="${stroke.cls}" style="left:${stroke.col}ch;top:${fixed(top)}em;height:${fixed(height)}em${ink}"></i>`;
  };
  let top = 0;
  rows.forEach((row, r) => {
    const here = new Set<string>();
    for (const stroke of row.strokes) {
      const key = `${stroke.col} ${stroke.cls} ${stroke.style}`;
      here.add(key);
      const run = open.get(key);
      if (run) run.height += heights[r];
      else open.set(key, { top, height: heights[r], stroke });
    }
    for (const [key, run] of open) {
      if (here.has(key)) continue;
      close(run);
      open.delete(key);
    }
    top += heights[r];
  });
  for (const run of open.values()) close(run);
  return out;
}

/** Every figure laid over the rows it spans, its image named by the class `classOf` gives it. */
function figuresOf(rows: readonly Row[], heights: readonly number[], classOf: (uri: string) => string): string {
  let out = "";
  let top = 0;
  rows.forEach((row, r) => {
    for (const { col, figure } of row.figures) {
      const height = heights.slice(r, r + figure.rows).reduce((em, h) => em + h, 0);
      out +=
        `<i class="${CLASS.figure} ${classOf(figure.uri)}" ` +
        `style="left:${col}ch;top:${fixed(top)}em;width:${figure.cols}ch;height:${fixed(height)}em"></i>`;
    }
    top += heights[r];
  });
  return out;
}

/** A fill as one shape: a box, rounded by `radius` em when a cap closes it. */
const fillOf = (left: number, top: number, width: number, height: number, ink: string, radius?: number): string =>
  `<i class="${CLASS.fill}" style="left:${left}ch;top:${top}em;width:${width}ch;height:${height}em;background:${ink}` +
  `${radius === undefined ? "" : `;border-radius:${radius}em`}"></i>`;

/**
 * Every ground as shapes behind the rows: a capped one and the grounds it touches below as one rounded block, the holes
 * under its words filled, the others as one box per unbroken run down the same columns in the same ink.
 */
function fillsOf(rows: readonly Row[], heights: readonly number[]): string {
  const tops: number[] = [];
  heights.forEach((_, r) => tops.push(r === 0 ? 0 : tops[r - 1] + heights[r - 1]));
  const taken = new Set<Segment>();
  const touches = (a: Segment, b: Segment): boolean => a.ink === b.ink && a.start < b.end && b.start < a.end;
  let out = "";
  rows.forEach((row, r) => {
    for (const seed of row.fills) {
      if (!seed.capped || taken.has(seed)) continue;
      taken.add(seed);
      let [first, last, start, end] = [r, r, seed.start, seed.end];
      for (let below = r + 1; below < rows.length; below++) {
        const joined = rows[below].fills.filter((f) => !taken.has(f) && touches(f, { ...seed, start, end }));
        if (joined.length === 0) break;
        for (const f of joined) {
          taken.add(f);
          start = Math.min(start, f.start);
          end = Math.max(end, f.end);
        }
        last = below;
      }
      const height = heights.slice(first, last + 1).reduce((em, h) => em + h, 0);
      out += fillOf(start, tops[first], end - start, height, seed.ink, heights[first] / 2);
    }
  });
  const open = new Map<string, { top: number; height: number; f: Segment }>();
  const close = ({ top, height, f }: { top: number; height: number; f: Segment }): void => {
    out += fillOf(f.start, top, f.end - f.start, height, f.ink);
  };
  rows.forEach((row, r) => {
    const here = new Set<string>();
    for (const f of row.fills) {
      if (taken.has(f)) continue;
      const key = `${f.start} ${f.end} ${f.ink}`;
      here.add(key);
      const run = open.get(key);
      if (run) run.height += heights[r];
      else open.set(key, { top: tops[r], height: heights[r], f });
    }
    for (const [key, run] of open) {
      if (here.has(key)) continue;
      close(run);
      open.delete(key);
    }
  });
  for (const run of open.values()) close(run);
  return out;
}

const C = CLASS;
const CORNERS = [C.topLeft, C.topRight, C.bottomLeft, C.bottomRight];
const CAPS = [C.capLeft, C.capRight];
const among = (classes: readonly string[], tail = ""): string => classes.map((c) => `.${c}${tail}`).join(",");

// A fill lies under the rows, as tall as the rows it spans, so a Powerline cap left standing meets it edge to edge.
const CSS =
  `.${C.band}{display:none}.${C.line}{white-space:pre}.${C.rows}{position:relative;z-index:0}` +
  `.${C.rows}>.${C.fill}{z-index:-1}` +
  `.${C.rows}>i{position:absolute;width:1ch;background:linear-gradient(currentColor,currentColor) no-repeat}` +
  `.${C.rows}>.${C.frame}{background-position:center;background-size:1px 100%}` +
  `.${C.rows}>.${C.gutter}{background-position:left;background-size:25% 100%}` +
  `.${C.rows}>.${C.figure}{background:center/contain no-repeat}` +
  `${among([C.dashes, C.cell, ...CORNERS, ...CAPS])}{display:inline-block;height:1lh;vertical-align:top}` +
  `.${C.dashes}{background:linear-gradient(currentColor,currentColor) no-repeat center/100% 1px}` +
  `.${C.cell}{text-align:center}` +
  `${among([...CORNERS, ...CAPS])}{width:1ch;position:relative}` +
  `${among(CORNERS, " i")}{position:absolute;border:0 solid currentColor}` +
  `.${C.topLeft} i{left:50%;top:50%;right:0;bottom:0;border-width:1px 0 0 1px;border-top-left-radius:.5ch}` +
  `.${C.topRight} i{left:0;top:50%;right:50%;bottom:0;border-width:1px 1px 0 0;border-top-right-radius:.5ch}` +
  `.${C.bottomLeft} i{left:50%;top:0;right:0;bottom:50%;border-width:0 0 1px 1px;border-bottom-left-radius:.5ch}` +
  `.${C.bottomRight} i{left:0;top:0;right:50%;bottom:50%;border-width:0 1px 1px 0;border-bottom-right-radius:.5ch}` +
  `${among(CAPS)}{background:currentColor}` +
  `.${C.capLeft}{border-radius:100% 0 0 100%/50% 0 0 50%}.${C.capRight}{border-radius:0 100% 100% 0/0 50% 50% 0}`;

/** What would close an image's alt text, its link, or the table cell it sits in, early. */
const ALT_BREAKERS = /[[\]()|]/g;
/** A table of one empty-headed cell, the image's own row under it. */
const DELIM_CELL = "---";
const cellRow = (text: string): string => `${TABLE_MARK} ${text} ${TABLE_MARK}`;

/** Whether the zones leave for a surface other than a terminal: a picture, or a host laying them out as one. */
export const leavesTerminal = (options: RenderOptions | undefined): boolean => options?.picture === true;

/** Whether a host lays the zones out on a surface with no grid of cells, where two columns cannot be rows side by side. */
export const laysPicture = (options: RenderOptions | undefined): boolean =>
  options?.lay !== undefined && options.picture === true;

/**
 * What a zone leaves as: its own render for a terminal, what a host laying it out puts in its place, or one image whose
 * every band `draw` lays out again.
 */
export function drawnFor(
  options: RenderOptions | undefined,
  alt: string,
  draw: (options: DrawOptions | undefined) => string,
  written?: string
): string {
  if (options?.lay !== undefined) {
    const inPicture = options.picture === true;
    return options.lay(draw({ ...options, inPicture, withFigures: inPicture || options.images === true }), written);
  }
  if (options?.picture !== true) return draw(options);
  return picture((columns) => draw({ ...options, inPicture: true, withFigures: true, width: columns }), alt);
}

/** One band as its own SVG: its rows, their strokes and their figures, laid at the font and spacing it settled on. */
function bandOf(i: number, band: number, h: number, laid: Layout, classOf: (uri: string) => string, ink = INK): string {
  const { font, lines, kinds, space } = laid;
  const rows = lines.map(rowOf);
  const heights = kinds.map((k) => rowEm(k, space));
  // The rounded heights the rows are written with, so a fill spans exactly the rows it lies behind.
  const written = heights.map(fixed);
  const body =
    fillsOf(rows, written) +
    rows.map((row, r) => `<div class="${C.line}"${rowStyle(kinds[r], space)}>${row.html}</div>`).join("") +
    strokesOf(rows, heights) +
    figuresOf(rows, heights, classOf);
  const ground =
    `font:${font}px/${fixed(space.lh)} Menlo,Consolas,monospace;color:${ink};` +
    // Centred down, left as prose is; safe, so a band too tall to hold keeps its first row in view.
    `height:100%;display:flex;flex-direction:column;justify-content:safe center`;
  return (
    `<svg class="${C.band} ${C.band}${i}" width="100%" height="100%" viewBox="0 0 ${band} ${h}" preserveAspectRatio="xMinYMin meet">` +
    `<foreignObject width="${band}" height="${h}"><div xmlns="${XHTML_NS}" style="${ground}">` +
    `<div class="${C.rows}">${body}</div></div></foreignObject></svg>`
  );
}

/** A half block holds two pixels down one cell, so an image's cells are its columns by twice its rows in pixels. */
export const PIXELS_PER_ROW = 2;
/** Desktop's ceiling on an Svg's source (claude-code types, 2026-11-07): an image past it is left blank. */
export const SVG_SOURCE_MAX = 131072;
/** A figure as the one document a surface draws: its image over the pixels its cells hold. */
export function figureSvg({ cols, rows, uri }: Figure): string {
  const [w, h] = [cols, rows * PIXELS_PER_ROW];
  return `<svg xmlns="${SVG_NS}" viewBox="0 0 ${w} ${h}"><image href="${uri}" width="${w}" height="${h}"/></svg>`;
}
/** A page on the light side, which an image asks itself: it follows the page it is shown on (Chromium, tried 2026-12-18). */
export const ON_LIGHT = "@media(prefers-color-scheme:light)";
/** A light page shows the dark ground under a drawing whose inks are set for it. */
const GROUNDED = `${ON_LIGHT}{:root{background:${GROUND}}}`;
/** A cell laid as text stands twice as tall as it is wide: a figure's rows keep that share of the cells they cover. */
const CELL_SPACE: Spacing = { lh: 2 * ADVANCE, blank: UNSPREAD };

/**
 * A drawing as one image over the cells it took: its rectangle blank, the first row carrying the figure. For a surface
 * whose lines of text do not touch, where a drawing made of rows would come apart.
 */
export function drawingRows(drawn: string[], onLight?: string[]): string[] {
  if (!drawn.length) return drawn;
  const lines = linesOf(drawn.join(NL));
  const cols = Math.max(...drawn.map((row) => displayWidth(row.replace(ANSI_RE, ""))));
  const kinds = lines.map(rowKind);
  const width = fixed(cols * ADVANCE * FONT);
  const height = fixed(kinds.reduce((em, kind) => em + rowEm(kind, CELL_SPACE), 0) * FONT);
  const sided = (side: string[], i: number, ink: string): string =>
    bandOf(i, width, height, { font: FONT, lines: linesOf(side.join(NL)), kinds, space: CELL_SPACE }, () => "", ink);
  const svgOf = (bands: string[], lit: string): string =>
    `<svg xmlns="${SVG_NS}" viewBox="0 0 ${width} ${height}"><style>${CSS}.${C.band}0{display:inline}${lit}</style>${bands.join("")}</svg>`;
  const figured = (svg: string): Figure => ({ cols, rows: drawn.length, uri: PICTURE_URI + base64(svg) });
  const dark = sided(drawn, 0, INK);
  // The same drawing painted for a light page takes the dark one's place there; too heavy to hold both, the dark one
  // lies on the ground its inks are set for.
  const both = onLight?.length === drawn.length && figured(svgOf([dark, sided(onLight, 1, LIGHT_INK)], `${ON_LIGHT}{.${C.band}0{display:none}.${C.band}1{display:inline}}`));
  const held = both && figureSvg(both).length <= SVG_SOURCE_MAX ? both : figured(svgOf([dark], GROUNDED));
  const blank = " ".repeat(cols);
  const figure = figureOf(held);
  return drawn.map((_, r) => (r === 0 ? figure + blank : blank));
}

/** One view, drawn at every band, as a markdown image. */
export function picture(draw: (columns: number) => string, alt: string): string {
  const drawn = new Map<number, string[]>();
  const drawAt = (columns: number): string[] => {
    const known = drawn.get(columns);
    if (known) return known;
    const lines = linesOf(draw(columns));
    drawn.set(columns, lines);
    return lines;
  };
  // An image is carried once, in the stylesheet, however many bands lay it.
  const images = new Map<string, string>();
  const classOf = (uri: string): string => {
    const known = images.get(uri);
    if (known) return known;
    const cls = `${C.figure}${images.size}`;
    images.set(uri, cls);
    return cls;
  };
  const naturalEm = (lines: readonly string[]): number => lines.map(rowKind).reduce((em, k) => em + rowEm(k, NATURAL), 0);
  const svgOf = (width: number, height: number, bands: string[], lit: string[]): string => {
    const sources = [...images].map(([uri, cls]) => `.${C.rows}>.${cls}{background-image:url(${escapeXml(uri)})}`);
    return (
      `<svg xmlns="${SVG_NS}" viewBox="0 0 ${width} ${height}"><style>${CSS}${sources.join("")}${lit.join("")}${GROUNDED}</style>` +
      `${bands.join("")}</svg>`
    );
  };
  const atFont = BANDS.map((band) => drawAt(columnsAt(band, FONT)).join(NL));
  let svg: string;
  if (atFont.every((lines) => lines === atFont[0])) {
    // Nothing a band would change: one drawing at its natural height, which the page scales as it scales any image.
    const lines = drawAt(columnsAt(COLUMN, FONT));
    const h = fixed(naturalEm(lines) * FONT);
    const laid: Layout = { font: FONT, lines, kinds: lines.map(rowKind), space: NATURAL };
    svg = svgOf(COLUMN, h, [bandOf(0, COLUMN, h, laid, classOf)], [`.${C.band}0{display:inline}`]);
  } else {
    // The reference band at its natural spacing fixes the image's height; every other band fills its share of it.
    const height = fixed(naturalEm(drawAt(columnsAt(REFERENCE, FONT))) * FONT);
    const bands = BANDS.map((band, i) => {
      const h = fixed((height * band) / REFERENCE);
      return bandOf(i, band, h, layout(band, h, drawAt), classOf);
    });
    // The widest band whose floor the image reaches wins the cascade, so no two can show at a boundary.
    const lit = BANDS.map(
      (band, i) => `@media (min-width:${i === 0 ? 0 : band}px){.${C.band}{display:none}.${C.band}${i}{display:inline}}`
    );
    svg = svgOf(REFERENCE, height, bands, lit);
  }
  const image = `![${alt.replace(ALT_BREAKERS, "")}](${PICTURE_URI}${base64(svg)})`;
  // A table cell, which Desktop does not inset as it does a paragraph; blank lines keep it off the prose around.
  return NL + [cellRow(""), cellRow(DELIM_CELL), cellRow(image)].join(NL) + NL;
}
