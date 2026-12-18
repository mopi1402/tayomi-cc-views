// A zone's render laid out with a surface's own elements, for a host with no grid to print rows on (Claude Desktop):
// a frame becomes a rounded Box, a vertical stroke one Box down its section, a band its caps close one block in its
// fill's ink, a view's image an Svg over the cells it covers, and every other row a line of monospaced runs in the
// pens the render wrote.

import { CAP_LEFT, CAP_RIGHT, FRAME_BL, FRAME_BR, FRAME_H, FRAME_TL, FRAME_TR, FRAME_V, GUTTER_BAR } from "../data/glyphs.js";
import { NL } from "../data/markup.js";
import { COLUMN_MARK, type Figure } from "../data/marks.js";
import { BRIGHT_TO_SLOT } from "../data/sgr.js";
import { cellsOf, slotCss, type Cell, type Pen } from "../picture/ink.js";
import { PIXELS_PER_ROW, SVG_SOURCE_MAX, figureSvg, liftFigures } from "../picture/picture.js";
import { IMAGE_URI } from "../template/load.js";

/**
 * What a surface draws with: the factory a mod's runtime names `h`, the two elements every surface carries, and the
 * one that shows a picture, which a surface without it leaves blank.
 */
export interface Ui {
  h: (type: unknown, props: Record<string, unknown> | null, ...children: unknown[]) => unknown;
  Box: unknown;
  Text: unknown;
  Svg?: unknown;
  /** A terminal's picture leaf, pixels over a box of cells. */
  Image?: unknown;
  /** The key an Image is mounted under, which is what its host swaps it by. */
  imageKey?: (png: string) => string;
  /** A terminal draws every glyph and ink as the engine drew them: its rows stay rows. */
  glyphs?: boolean;
}

// Claude Code paints a name in a colour of its own and admits no spelling for the terminal's slot (measured 2026-12-18),
// so the sixteen slots are spelled out: Ghostty's default palette.
export const TERMINAL_INKS = [
  "#1d1f21", "#cc6666", "#b5bd68", "#f0c674", "#81a2be", "#b294bb", "#8abeb7", "#c5c8c6",
  "#666666", "#d54e53", "#b9ca4a", "#e7c547", "#7aa6da", "#c397d8", "#70c0b1", "#eaeaea",
];
/** A terminal's ink: a theme slot in that palette, any other as the render wrote it. */
const termInk = (slot: number | undefined, ink: string | undefined): string | undefined =>
  slot === undefined ? ink : TERMINAL_INKS[slot];

/** A cell of a row, or the figure opening at its column, which prints nothing and stands for the image. */
type Spot = Cell & { figure?: Figure };
type Row = Spot[];

/** A surface collapses a run of spaces, which would close up every column the render aligned. */
const NBSP = " ";
const BLANK = " ";
const STROKES: readonly string[] = [FRAME_V, GUTTER_BAR];
// The share of its one-cell Box a stroke fills: a Box width is cells or a percentage, never pixels.
const STROKE_WIDTH: Readonly<Record<string, string>> = { [GUTTER_BAR]: "35%", [FRAME_V]: "12%" };
/** The surface's own text colour, a theme key that follows the person's theme. */
const TEXT = "text";
const BOLD = "bold";
const ROUND = "round";
const TRUNCATE = "truncate-end";
const TRAILING_LINES = /\n+$/;
/** A Desktop line stands 2.5 times as tall as its cell is wide (measured 2026-12-18), where a figure's row stands 2. */
export const LINE_ASPECT = 2.5;
const FIGURE_ALT = "illustration";
const NO_PEN: Pen = {};
const BLACK = 0;
const WHITE = 7;
// A mod never learns which side Desktop shows (its `theme` row reads `auto` on both, measured 2026-11-07). An ink that
// is the strongest text on one side is invisible on the other, so it takes the key that follows the theme.
const STRONG_INKS: ReadonlySet<string | undefined> = new Set([BLACK, WHITE, WHITE + BRIGHT_TO_SLOT].map(slotCss));
// Two levels of furniture, kept apart as a terminal keeps them. A rule is drawn in a dark grey, faint on a dark page and
// dark on a light one: a grey translucent over either stays faint. A dim stroke is the text dimmed: the same grey, less
// translucent, so it reads plainer than a rule on either side.
const FAINT = "#8080802e";
const DIMMED = "#808080a6";
const GREY = /^#([0-9a-f]{2})\1\1$/;
const HEX = 16;
const MID_GREY = 0x80;
const isFaint = (ink: string): boolean => {
  const grey = GREY.exec(ink);
  return grey !== null && Number.parseInt(grey[1], HEX) < MID_GREY;
};

const at = (row: Row, col: number): Cell | undefined => row.find((cell) => cell.col === col);
const slice = (row: Row, from: number, to: number): Row => row.filter((cell) => cell.col >= from && cell.col < to);
const shown = (cell: Cell): boolean => cell.c.trim() !== "";
/** The row up to its last shown cell. */
const trimEnd = (row: Row): Row => {
  let end = row.length;
  while (end > 0 && !shown(row[end - 1])) end--;
  return row.slice(0, end);
};
/** The pen's ink as either side of the theme shows it; on a ground of its own, as the render chose it. */
function fgOf(pen: Pen): string | undefined {
  if (pen.fg === undefined || pen.bg !== undefined) return pen.fg;
  if (STRONG_INKS.has(pen.fg)) return TEXT;
  return isFaint(pen.fg) ? FAINT : pen.fg;
}
const inkOf = (pen: Pen): string => fgOf(pen) ?? (pen.dim ? DIMMED : TEXT);
const strokesOf = (row: Row): number[] => row.filter((cell) => STROKES.includes(cell.c)).map((cell) => cell.col);

/** The row's cells merged into runs, one per pen. */
function runsOf(row: Row): { text: string; pen: Pen }[] {
  const runs: { text: string; pen: Pen }[] = [];
  for (const { c, pen } of row) {
    const last = runs.at(-1);
    if (last !== undefined && last.pen === pen) last.text += c;
    else runs.push({ text: c, pen });
  }
  return runs;
}

/** One row as one line of monospaced runs: cut at the edge rather than wrapped, which would break every column. */
function lineOf(row: Row, ui: Ui): unknown {
  const runs = runsOf(row);
  if (runs.length === 0) return ui.h(ui.Text, { mono: true }, NBSP);
  return ui.h(
    ui.Text,
    { mono: true, wrap: TRUNCATE },
    ...runs.map(({ text, pen }) =>
      ui.h(
        ui.Text,
        {
          color: ui.glyphs === true ? termInk(pen.fgSlot, pen.fg) : fgOf(pen),
          backgroundColor: ui.glyphs === true ? termInk(pen.bgSlot, pen.bg) : pen.bg,
          weight: pen.bold ? BOLD : undefined,
          dimColor: pen.dim,
        },
        text.replaceAll(BLANK, NBSP)
      )
    )
  );
}

const columnOf = (rows: Row[], ui: Ui): unknown =>
  ui.h(ui.Box, { flexDirection: "column" }, ...rows.map((row) => lineOf(row, ui)));

// A vertical stroke is one Box the height of its section: a glyph per row leaves the surface's line gap between them.
function barOf(rows: Row[], col: number, ui: Ui): unknown {
  const glyph = rows.map((row) => at(row, col)).find((cell) => cell !== undefined && STROKES.includes(cell.c));
  const ink = glyph === undefined ? DIMMED : inkOf(glyph.pen);
  // A rule crossing the stroke keeps running under it, so the two meet.
  const under = rows.map((row): Row => {
    const left = at(row, col - 1);
    return [left?.c === FRAME_H ? { ...left, col } : { c: BLANK, col, w: 1, pen: {} }];
  });
  return ui.h(
    ui.Box,
    { flexDirection: "row", justifyContent: "center", position: "relative" },
    columnOf(under, ui),
    ui.h(ui.Box, { position: "absolute", top: 0, bottom: 0, width: STROKE_WIDTH[glyph?.c ?? FRAME_V], backgroundColor: ink })
  );
}

// An image lies over blank lines as wide as its cells: a Box counts in another unit than the characters beside it.
function figureOf(figure: Figure, ui: Ui): unknown {
  const { cols, rows } = figure;
  const source = figureSvg(figure);
  const shows = ui.Svg !== undefined && source.length <= SVG_SOURCE_MAX;
  const lines = Math.ceil((rows * PIXELS_PER_ROW) / LINE_ASPECT);
  const blank = Array.from({ length: lines }, () => ui.h(ui.Text, { mono: true }, NBSP.repeat(cols)));
  const over = ui.h(ui.Box, { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }, ui.h(ui.Svg, { source, alt: FIGURE_ALT }));
  // Its own height, never the row's: stretched, the image would float in the middle of a taller box.
  return ui.h(ui.Box, { flexDirection: "column", position: "relative", alignSelf: "flex-start" }, ...blank, ...(shows ? [over] : []));
}

// A terminal's Image holds its cells itself, where an Svg lies over blank lines.
function imageOf({ cols, rows, uri }: Figure, ui: Ui): unknown {
  const png = uri.slice(IMAGE_URI.length);
  return ui.h(ui.Image, { key: ui.imageKey?.(png), source: { png }, columns: cols, rows, alt: FIGURE_ALT });
}

const unmarked = (row: Row): Row => row.filter((spot) => spot.figure === undefined);

// Rows an image covers are one row of Boxes: the cells left of it, the image, then the cells right of it in sections.
function sectionsOf(rows: Row[], ui: Ui): unknown[] {
  const terminal = ui.glyphs === true;
  const pictures = !terminal || ui.Image !== undefined;
  const at = pictures ? rows.findIndex((row) => row.some((spot) => spot.figure !== undefined)) : -1;
  if (at < 0) return terminal ? rows.map((row) => lineOf(unmarked(row), ui)) : strokedOf(rows, ui);
  const { col, figure } = rows[at].find((spot) => spot.figure !== undefined) as Required<Spot>;
  const span = rows.slice(at, at + figure.rows);
  const left = span.map((row) => slice(row, 0, col));
  const right = span.map((row) => slice(row, col + figure.cols, Infinity));
  return [
    ...sectionsOf(rows.slice(0, at), ui),
    ui.h(
      ui.Box,
      { flexDirection: "row" },
      ...(left.some((row) => row.length) ? [columnOf(left, ui)] : []),
      terminal ? imageOf(figure, ui) : figureOf(figure, ui),
      ...(terminal || right.some((row) => row.some(shown)) ? [ui.h(ui.Box, { flexDirection: "column" }, ...sectionsOf(right, ui))] : [])
    ),
    ...sectionsOf(rows.slice(at + figure.rows), ui),
  ];
}

// A band its Powerline caps close is one rounded block in the fill's own ink: the caps leave, the column they held too.
function bandAt(rows: Row[], i: number, ui: Ui): { element: unknown; next: number } | null {
  const left = rows[i].find((cell) => cell.c === CAP_LEFT);
  // Beside a stroke it is its column's block, which the section holding that stroke draws.
  if (left === undefined || strokesOf(rows[i]).some((col) => col < left.col)) return null;
  const ink = left.pen.fg;
  const onFill = (cell: Cell | undefined): boolean => ink !== undefined && cell?.pen.bg === ink;
  const caps = (cell: Cell, cap: string): boolean => cell.c === cap;
  // A wrapped band carries no right cap: it runs while a row is its fill alone, no cap opening another under it.
  const runs = (row: Row): boolean =>
    row.some(onFill) && !row.some((cell) => caps(cell, CAP_LEFT)) && row.filter(shown).every((cell) => onFill(cell) || caps(cell, CAP_RIGHT));
  let k = i;
  while (k < rows.length - 1 && !rows[k].some((cell) => caps(cell, CAP_RIGHT)) && runs(rows[k + 1])) k++;
  const group = rows.slice(i, k + 1).map((row, n) => {
    const bare = row.filter((cell) => !caps(cell, CAP_LEFT) && !caps(cell, CAP_RIGHT));
    // The column the cap held leaves with it, unless the row starts on its fill.
    return n === 0 || onFill(bare[0]) ? bare : bare.slice(1);
  });
  return {
    element: ui.h(
      ui.Box,
      { flexDirection: "column", borderStyle: ROUND, borderColor: ink, backgroundColor: ink, paddingX: 1 },
      ...group.map((row) => lineOf(row, ui))
    ),
    next: k + 1,
  };
}

// A column between strokes: its bands each one block, every other row a line.
function bandedOf(rows: Row[], ui: Ui): unknown {
  const out: unknown[] = [];
  for (let i = 0; i < rows.length; ) {
    const block = bandAt(rows, i, ui);
    if (block === null) out.push(lineOf(rows[i++], ui));
    else {
      out.push(block.element);
      i = block.next;
    }
  }
  return ui.h(ui.Box, { flexDirection: "column", alignItems: "flex-start" }, ...out);
}

// Rows sharing the same stroke columns are one section: its text between the strokes, each stroke one Box.
function strokedOf(rows: Row[], ui: Ui): unknown[] {
  const out: unknown[] = [];
  for (let i = 0; i < rows.length; ) {
    const key = strokesOf(rows[i]).join();
    let j = i + 1;
    while (j < rows.length && strokesOf(rows[j]).join() === key) j++;
    const band = rows.slice(i, j);
    if (key === "") out.push(...band.map((row) => lineOf(row, ui)));
    else {
      const end = Math.max(...band.map((row) => row.reduce((w, cell) => Math.max(w, cell.col + cell.w), 0)));
      const parts: unknown[] = [];
      let from = 0;
      for (const col of strokesOf(rows[i])) {
        parts.push(columnOf(band.map((row) => slice(row, from, col)), ui), barOf(band, col, ui));
        from = col + 1;
      }
      parts.push(bandedOf(band.map((row) => slice(row, from, end)), ui));
      out.push(ui.h(ui.Box, { flexDirection: "row", alignItems: "stretch" }, ...parts));
    }
    i = j;
  }
  return out;
}

/** The shown cells of a row, a blank either side in their own pen, as a badge sits on its rule. */
function badgeOf(row: Row): Row {
  const kept = trimEnd(row);
  const first = kept.findIndex(shown);
  if (first < 0) return [];
  const pad = (cell: Cell): Cell => ({ ...cell, c: BLANK });
  return [pad(kept[first]), ...kept.slice(first), pad(kept[kept.length - 1])];
}

// A frame is a native rounded Box; the badge its top rule carries moves to the right end of its first row.
function frameAt(rows: Row[], i: number, ui: Ui): { element: unknown; next: number } | null {
  const ends = rows[i].filter(shown);
  const [first, last] = [ends[0], ends.at(-1)];
  if (first?.c !== FRAME_TL || last?.c !== FRAME_TR) return null;
  const [l, r] = [first.col, last.col];
  let k = i + 1;
  while (k < rows.length && at(rows[k], l)?.c === FRAME_V && at(rows[k], r)?.c === FRAME_V) k++;
  if (k >= rows.length || at(rows[k], l)?.c !== FRAME_BL || at(rows[k], r)?.c !== FRAME_BR) return null;
  const inner = rows.slice(i + 1, k).map((row) => slice(row, l + 1, r));
  const body = sectionsOf(inner, ui);
  const badge = badgeOf(slice(rows[i], l + 1, r).filter((cell) => cell.c !== FRAME_H));
  if (badge.length && body.length) {
    const head = trimEnd(inner[0]);
    body[0] = ui.h(ui.Box, { flexDirection: "row", justifyContent: "space-between" }, lineOf(head, ui), lineOf(badge, ui));
  }
  return {
    element: ui.h(ui.Box, { flexDirection: "column", borderStyle: ROUND, borderColor: inkOf(first.pen) }, ...body),
    next: k + 1,
  };
}

const rowOf = (drawnLine: string): Row => {
  const { line, figures } = liftFigures(drawnLine);
  // Last, so a lookup by column meets the cell the figure lies over first.
  return [...cellsOf(line), ...figures.map(({ col, figure }) => ({ c: "", col, w: 0, pen: NO_PEN, figure }))];
};

// Rows with no column to part: a band and a frame each one block, the rows between them in sections.
function looseOf(rows: Row[], ui: Ui): unknown[] {
  const out: unknown[] = [];
  let loose: Row[] = [];
  for (let i = 0; i < rows.length; ) {
    const block = bandAt(rows, i, ui) ?? frameAt(rows, i, ui);
    if (block === null) {
      loose.push(rows[i++]);
      continue;
    }
    out.push(...sectionsOf(loose, ui), block.element);
    loose = [];
    i = block.next;
  }
  return [...out, ...sectionsOf(loose, ui)];
}

/** What a marked row holds: its left column, the gutter between, its right column. */
const COLUMN_PARTS = 3;

// Rows the engine parted into two columns are one row of two zones, each read alone, and one stroke between them.
function columnsOf(lines: string[], ui: Ui): unknown[] {
  const parts = lines.map((line) => line.split(COLUMN_MARK));
  // A near miss is printed as the rows it came as, never swallowed.
  if (parts.some((row) => row.length !== COLUMN_PARTS)) return looseOf(lines.map((line) => rowOf(line.replaceAll(COLUMN_MARK, ""))), ui);
  const right = parts.map((row) => row[2]);
  while (right.length && !rowOf(right[right.length - 1]).some(shown)) right.pop();
  const gutter = [rowOf(parts[0][1])];
  const [at] = strokesOf(gutter[0]);
  const end = gutter[0].reduce((w, cell) => Math.max(w, cell.col + cell.w), 0);
  const column = (side: string[]): unknown => ui.h(ui.Box, { flexDirection: "column", alignItems: "flex-start" }, ...blocksOf(side, ui));
  const between = ui.h(
    ui.Box,
    { flexDirection: "row", alignItems: "stretch" },
    columnOf([slice(gutter[0], 0, at)], ui),
    barOf(gutter, at, ui),
    columnOf([slice(gutter[0], at + 1, end)], ui)
  );
  return [ui.h(ui.Box, { flexDirection: "row", alignItems: "stretch" }, column(parts.map((row) => row[0])), between, column(right))];
}

function blocksOf(lines: string[], ui: Ui): unknown[] {
  const out: unknown[] = [];
  for (let i = 0; i < lines.length; ) {
    const parted = lines[i].includes(COLUMN_MARK);
    let j = i + 1;
    while (j < lines.length && lines[j].includes(COLUMN_MARK) === parted) j++;
    const run = lines.slice(i, j);
    out.push(...(parted ? columnsOf(run, ui) : looseOf(run.map(rowOf), ui)));
    i = j;
  }
  return out;
}

/** One zone's render as one element, closed by a blank line as a paragraph break would close it. */
export function zoneOf(drawn: string, ui: Ui): unknown {
  const lines = drawn.replace(TRAILING_LINES, "").split(NL);
  const close = lineOf([], ui);
  if (ui.glyphs === true) return ui.h(ui.Box, { flexDirection: "column" }, ...sectionsOf(lines.map(rowOf), ui), close);
  return ui.h(ui.Box, { flexDirection: "column", alignItems: "flex-start" }, ...blocksOf(lines, ui), close);
}
