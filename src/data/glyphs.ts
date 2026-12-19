// The furniture glyphs, shared because what draws a frame and what turns it into strokes (picture/) must agree.

// The frame is the notice kit's, so a view's box and a hook's notice close on the same corners. FRAME_V is also the
// separator a table view draws between its columns.
export {
  FRAME_V,
  FRAME_H,
  FRAME_TL,
  FRAME_TR,
  FRAME_BL,
  FRAME_BR,
  FRAME_TEE_L,
  FRAME_TEE_R,
} from "@tayomi/cc-system-message";

/** The section bar a template draws down its left margin, and the band of a quote. */
export const GUTTER_BAR = "▎";

/** The rounded Powerline caps banner.view sets either side of its band. */
export const CAP_LEFT = "\ue0b6";
export const CAP_RIGHT = "\ue0b4";
