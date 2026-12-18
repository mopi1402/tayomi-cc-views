import { describe, it, expect } from "vitest";
import { indexRgb } from "./sgr.js";

/** Index 79 sits at levels (1, 4, 3) of the cube, read off xterm's own table. */
const CUBE_INDEX = 79;
const CUBE_79 = [95, 215, 175];
/** Between two indices, which no table holds. */
const NOT_AN_INDEX = CUBE_INDEX + 0.5;
/** The grey ramp opens at 232 on its darkest step. */
const RAMP_FIRST_INDEX = 232;
const RAMP_FIRST_RGB = [8, 8, 8];
const LAST_INDEX = 255;
const LAST_RGB = [238, 238, 238];
const THEME_SLOT = 15;

describe("indexRgb", () => {
  it("reads an index in the cube", () => {
    expect(indexRgb(CUBE_INDEX)).toEqual(CUBE_79);
  });

  it("reads both ends of the grey ramp", () => {
    expect(indexRgb(RAMP_FIRST_INDEX)).toEqual(RAMP_FIRST_RGB);
    expect(indexRgb(LAST_INDEX)).toEqual(LAST_RGB);
  });

  it("names no colour for a theme slot, which belongs to the terminal", () => {
    expect(indexRgb(THEME_SLOT)).toBeUndefined();
  });

  it("names no colour off the table", () => {
    expect(indexRgb(LAST_INDEX + 1)).toBeUndefined();
    expect(indexRgb(NOT_AN_INDEX)).toBeUndefined();
  });
});
