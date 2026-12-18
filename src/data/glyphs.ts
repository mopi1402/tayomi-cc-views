// The furniture glyphs, shared because what draws a frame and what turns it into strokes (picture/) must agree.

/** A frame's side, and the separator a table view draws between its columns. */
export const FRAME_V = "│";
/** A frame's top and bottom, and every rule. */
export const FRAME_H = "─";
export const FRAME_TL = "╭";
export const FRAME_TR = "╮";
export const FRAME_BL = "╰";
export const FRAME_BR = "╯";
/** Where an inner rule meets a frame's sides. */
export const FRAME_TEE_L = "├";
export const FRAME_TEE_R = "┤";

/** The section bar a template draws down its left margin, and the band of a quote. */
export const GUTTER_BAR = "▎";

/** The rounded Powerline caps banner.view sets either side of its band. */
export const CAP_LEFT = "\ue0b6";
export const CAP_RIGHT = "\ue0b4";
