import { describe, it, expect } from "vitest";
import { INK, penCss, readSgr, type Pen } from "./ink.js";
import { R, RESET_MARK, ansi256, renderTags, rgb, tagMark } from "../style.js";
import { ESC, EXT_BG, FG_BRIGHT_FIRST, FG_FIRST, INDEX_SEL, PARAM, RGB_SEL } from "../data/sgr.js";

const slot = (code: number): string => `${ESC}[${code}m`;
const fill256 = (n: number): string => `${ESC}[${EXT_BG}${PARAM}${INDEX_SEL}${PARAM}${n}m`;
const fillRgb = (r: number, g: number, b: number): string =>
  `${ESC}[${EXT_BG}${PARAM}${RGB_SEL}${PARAM}${r}${PARAM}${g}${PARAM}${b}m`;

/** The pen a run of sequences leaves, read one after the other from a plain pen. */
const penAfter = (...sequences: string[]): Pen => sequences.reduce(readSgr, {});

/** Index 79 of the xterm cube: levels 1, 4 and 3 of 0, 95, 135, 175, 215, 255. */
const CUBE_79 = 79;
const CUBE_79_CSS = "#5fd7af";
const SLOT_RED = 1;
const LAVENDER = [177, 185, 249] as const;
const LAVENDER_CSS = "#b1b9f9";
const CSS_COLOUR = /^#[0-9a-f]{6}$/;

describe("readSgr", () => {
  it("paints an indexed ink with the cube's own RGB", () => {
    expect(penAfter(ansi256(CUBE_79)).fg).toBe(CUBE_79_CSS);
  });

  it("paints a truecolor ink as given", () => {
    expect(penAfter(rgb(...LAVENDER)).fg).toBe(LAVENDER_CSS);
  });

  it("paints a theme slot, and its bright twin apart from it", () => {
    const dark = penAfter(slot(FG_FIRST + SLOT_RED)).fg;
    const light = penAfter(slot(FG_BRIGHT_FIRST + SLOT_RED)).fg;
    expect(dark).toMatch(CSS_COLOUR);
    expect(light).toMatch(CSS_COLOUR);
    expect(dark).not.toBe(light);
  });

  it("fills an indexed and a truecolor background", () => {
    expect(penAfter(fill256(CUBE_79)).bg).toBe(CUBE_79_CSS);
    expect(penAfter(fillRgb(...LAVENDER)).bg).toBe(LAVENDER_CSS);
  });

  it("weighs bold and dims dim", () => {
    expect(penAfter(renderTags(tagMark("b"))).bold).toBe(true);
    expect(penAfter(renderTags(tagMark("dim"))).dim).toBe(true);
  });

  it("draws plain again after a reset, however the template wrote it", () => {
    expect(penAfter(ansi256(CUBE_79), R)).toEqual({});
    expect(penAfter(ansi256(CUBE_79), renderTags(RESET_MARK))).toEqual({});
  });

  it("keeps an ink on through a bold that follows it", () => {
    expect(penAfter(ansi256(CUBE_79), renderTags(tagMark("b")))).toEqual({ fg: CUBE_79_CSS, bold: true });
  });

  it("reads what is no SGR as a reset, as a terminal draws on after it", () => {
    expect(penAfter(ansi256(CUBE_79), `${ESC}[2J`)).toEqual({});
  });
});

describe("penCss", () => {
  it("writes nothing for a plain pen, so a plain run wears the image's own ink", () => {
    expect(penCss({})).toBe("");
    expect(INK).toMatch(CSS_COLOUR);
  });

  it("writes every stroke of the pen, dim as an opacity", () => {
    const pen = penAfter(ansi256(CUBE_79), fill256(CUBE_79), renderTags(tagMark("b")), renderTags(tagMark("dim")));
    const css = penCss(pen);
    expect(css).toContain(`color:${CUBE_79_CSS}`);
    expect(css).toContain(`background:${CUBE_79_CSS}`);
    expect(css).toContain("font-weight:bold");
    expect(css).toMatch(/opacity:/);
  });
});
