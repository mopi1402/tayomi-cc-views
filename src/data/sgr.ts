// The SGR grammar and the xterm-256 geometry, shared by the writer (style.ts) and the reader into CSS (picture/ink.ts).

export const ESC = "\x1b";

// A base-sixteen background sits ten above its foreground; the extended forms differ only by their selector.
export const BG_FIRST = 40;
export const BG_LAST = 47;
export const BG_BRIGHT_FIRST = 100;
export const BG_BRIGHT_LAST = 107;
export const BG_TO_FG = 10;
export const EXT_BG = 48;
export const EXT_FG = 38;
// Parameters an extended colour spends, selector included: a foreground skipped by another count misreads what follows.
export const INDEX_SEL = "5";
export const RGB_SEL = "2";
export const EXT_SPAN: Record<string, number> = { [INDEX_SEL]: 3, [RGB_SEL]: 5 };
/** The code and its selector, ahead of the colour's own parameters. */
export const EXT_HEAD = 2;
export const SGR = /^\x1b\[([0-9;]*)m$/;
export const PARAM = ";";
export const RESET = "0";
export const BOLD = "1";
export const DIM = "2";
// The bright run continues the same sixteen, which is why it starts eight in.
export const FG_FIRST = 30;
export const FG_LAST = 37;
export const FG_BRIGHT_FIRST = 90;
export const FG_BRIGHT_LAST = 97;
export const BRIGHT_TO_SLOT = 8;

// A 6x6x6 cube, then a 24-step grey ramp; the first sixteen are the theme's and no arithmetic reaches them.
const CUBE_FIRST = 16;
const CUBE_SIDE = 6;
const CUBE_LEVELS = [0, 95, 135, 175, 215, 255];
const RAMP_FIRST = CUBE_FIRST + CUBE_SIDE ** 3;
const RAMP_BASE = 8;
const RAMP_STEP = 10;
const INDEX_LAST = 255;

/** The RGB an index names, or undefined for a theme slot (0..15) and anything off the table. */
export function indexRgb(n: number): number[] | undefined {
  if (!Number.isInteger(n) || n < CUBE_FIRST || n > INDEX_LAST) return undefined;
  if (n >= RAMP_FIRST) {
    const v = RAMP_BASE + (n - RAMP_FIRST) * RAMP_STEP;
    return [v, v, v];
  }
  const i = n - CUBE_FIRST;
  return [2, 1, 0].map((p) => CUBE_LEVELS[Math.floor(i / CUBE_SIDE ** p) % CUBE_SIDE]);
}
