// The control codes the engine reserves, shared because three modules must agree.
//
// Every one is a C0 control, which buys both properties at once: displayWidth counts a C0 as zero columns, and no message
// can type one. RULE_MARK was a six-character escape SEQUENCE until 2026-08-01, stripped by printedWidth wherever it
// appeared, so a value carrying that text measured six columns short and pulled its box open. Hence a code, never a
// spelling.

const control = (n: number): string => String.fromCharCode(n);

/** A line the framer fills with dashes up to its own width. */
export const RULE_MARK = control(1);

/** The hanging-indent boundary: left of it is the prefix a wrapped row blanks. */
export const HANG_MARK = control(2);

/** Breaks the tag shape inside a value the MESSAGE supplied, so data cannot style. */
export const INERT_MARK = control(3);

/**
 * What a span the ENGINE inserted closes on, where `{{/}}` clears: the style the span interrupted comes back. A code
 * and not a tag, because a tag needs a NAME the palette answers for and every such name is one a carrier may fill the
 * tone slot with, putting the engine's terminator one `tone:` field from a message.
 */
export const RESUME_MARK = control(4);

/**
 * Where a span the ENGINE inserted BEGINS, which is how its resume knows how far to unwind. A resume ends a FRAME,
 * everything opened since this code. Pop one entry instead and the style that comes back is the body's last tag.
 */
export const SPAN_MARK = control(5);

/** Where the folded prefix starts PAINTING: left of it goes to bare spaces, tags and all. */
export const VOID_MARK = control(6);

/**
 * Where a line's closing furniture begins. Drawn whole while the line fits; the moment it folds the tail is dropped and
 * every row is squared to the width instead, which is what turns a wrapped band from a staircase into a rectangle.
 */
export const TAIL_MARK = control(7);

/**
 * Brackets a cell of measured width, at both ends, so the wrapper knows where the columns beside it resume.
 *
 * Codes 9 to 13 are skipped here and below: JS counts every one of them as whitespace, and a value passes through
 * `.trim()` on its way in, so a mark chosen there is a cell that silently loses its rows.
 */
export const CELL_MARK = control(8);

/** Between two rows of such a cell. */
export const STACK_MARK = control(14);

/** Brackets a FIGURE: an image a picture lays over blank cells, from the row it opens on. */
export const FIGURE_MARK = control(15);
const FIGURE_SEP = " ";

/** An image, in cells of the engine's grid, from the line its figure opens on and the column it opens at. */
export interface Figure {
  cols: number;
  rows: number;
  uri: string;
}

export const figureOf = ({ cols, rows, uri }: Figure): string =>
  `${FIGURE_MARK}${cols}${FIGURE_SEP}${rows}${FIGURE_SEP}${uri}${FIGURE_MARK}`;

// eslint-disable-next-line security/detect-non-literal-regexp
export const FIGURE_RE = new RegExp(
  `${FIGURE_MARK}(\\d+)${FIGURE_SEP}(\\d+)${FIGURE_SEP}([^${FIGURE_MARK}]*)${FIGURE_MARK}`,
  "g"
);

export const figureAt = (m: RegExpMatchArray): Figure => ({ cols: Number(m[1]), rows: Number(m[2]), uri: m[3] });

/** Brackets the index of a zone a host lays out with elements of its own, standing in the message for the zone. */
export const ZONE_MARK = control(16);

export const zoneToken = (index: number): string => `${ZONE_MARK}${index}${ZONE_MARK}`;

/** Splits a message on its zone tokens, each index captured between the text around it. */
// eslint-disable-next-line security/detect-non-literal-regexp
export const ZONE_SPLIT = new RegExp(`${ZONE_MARK}(\\d+)${ZONE_MARK}`);

/** Brackets the gutter between two columns of a row, for a host that lays the columns out with elements of its own. */
export const COLUMN_MARK = control(17);

export const CONTROL_MARKS: readonly string[] = [
  RULE_MARK,
  HANG_MARK,
  INERT_MARK,
  RESUME_MARK,
  SPAN_MARK,
  VOID_MARK,
  TAIL_MARK,
  CELL_MARK,
  STACK_MARK,
  FIGURE_MARK,
  ZONE_MARK,
  COLUMN_MARK,
];

/**
 * The marks the WRAPPER alone reads, and none of them may reach a terminal: the render strips this list whole once the
 * layout is settled. A mark left off it is an invisible code on screen and a width nobody can account for.
 */
export const WRAP_MARKS: readonly string[] = [
  HANG_MARK,
  VOID_MARK,
  TAIL_MARK,
  CELL_MARK,
  STACK_MARK,
];

export function hasControlMark(s: string): boolean {
  return CONTROL_MARKS.some((m) => s.includes(m));
}

/**
 * Every reserved code OUT of a string, for text arriving from a message. "No message can type one" is a property of the
 * keyboard, not of the channel: a payload is JSON, and JSON spells any code point. Dropped rather than escaped, a
 * control having no visible text to preserve.
 */
export function dropControl(s: string): string {
  return CONTROL_MARKS.reduce((out, m) => (out.includes(m) ? out.split(m).join("") : out), s);
}
