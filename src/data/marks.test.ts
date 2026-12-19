// The invariant the whole reserved alphabet rests on. It is checked here rather than trusted, because both properties
// it buys are silent when they break: a forgeable mark lets data drive the layout, and a mark that costs a column skews
// every frame.

import { describe, it, expect } from "vitest";
import {
  COLUMN_MARK,
  CONTROL_MARKS,
  FIGURE_MARK,
  FIGURE_RE,
  RESUME_MARK,
  SPAN_MARK,
  WRAP_MARKS,
  ZONE_MARK,
  ZONE_SPLIT,
  dropControl,
  figureAt,
  figureOf,
  hasControlMark,
  zoneToken,
} from "./marks.js";
import { displayWidth } from "@tayomi/utils/terminal";

const C0_CEILING = 0x20;
/** A figure as a template's image would carry it. */
const FIGURE = { cols: 28, rows: 13, uri: "data:image/png;base64,iVBORw0KGgo=" };

describe("the reserved control marks", () => {
  it("are C0 controls, so no message can type one and none costs a column", () => {
    for (const mark of CONTROL_MARKS) {
      expect(mark).toHaveLength(1); // a spelling, not a code, is forgeable text
      expect(mark.codePointAt(0)).toBeLessThan(C0_CEILING);
      expect(displayWidth(mark)).toBe(0);
    }
  });

  it("claim each code once, so no two channels collide", () => {
    expect(new Set(CONTROL_MARKS).size).toBe(CONTROL_MARKS.length);
  });

  it("are detected together, so a render can assert none survived", () => {
    expect(hasControlMark("plain text")).toBe(false);
    for (const mark of CONTROL_MARKS) {
      expect(hasControlMark(`before${mark}after`)).toBe(true);
    }
  });

  it("hold BOTH marks of a span, which is what puts them under every rule above", () => {
    // Enrolment is the whole test story for these two: out of the list they cost nothing to leave a render, and none of
    // the assertions here would look at them. They are named as a PAIR because that is how they are written, and one
    // enrolled without the other would pass every rule above while the screen kept a stray code.
    expect(CONTROL_MARKS).toContain(RESUME_MARK);
    expect(CONTROL_MARKS).toContain(SPAN_MARK);
  });

  it("avoid every code JS reads as WHITESPACE, which a trim would eat on the way in", () => {
    // What decides which codes are free: a value is trimmed before it is measured, so a mark spelled \t, \n, \v, \f or
    // \r is a channel silently cut at either end of the string it delimits.
    for (const mark of CONTROL_MARKS) expect(mark.trim()).toBe(mark);
  });

  it("enrol the WRAPPER's own marks, which the render strips on the strength of that list", () => {
    // A mark on the sweep list and off this one leaves the sweep working and every other rule here blind to it.
    for (const mark of WRAP_MARKS) expect(CONTROL_MARKS).toContain(mark);
  });

  it("come OFF a message's text, the one direction a code must never travel", () => {
    // "No message can type one" is a property of a keyboard, not of the channel: a payload is JSON and JSON spells any
    // code point. Since one of these resolves to a style, a byte the model emitted would close a colour the template
    // opened.
    const typed = CONTROL_MARKS.join("x");
    expect(dropControl(typed)).toBe("x".repeat(CONTROL_MARKS.length - 1));
    expect(hasControlMark(dropControl(typed))).toBe(false);
    expect(dropControl("plain text")).toBe("plain text");
  });
});

describe("a figure", () => {
  it("is read back whole, wherever on the line it sits", () => {
    const line = `left ${figureOf(FIGURE)}right`;
    const found = [...line.matchAll(FIGURE_RE)];
    expect(found).toHaveLength(1);
    expect(figureAt(found[0])).toEqual(FIGURE);
    expect(line.replace(FIGURE_RE, "")).toBe("left right");
  });

  it("is bracketed by a reserved mark, so no message can type one", () => {
    expect(CONTROL_MARKS).toContain(FIGURE_MARK);
    expect([...dropControl(`x${figureOf(FIGURE)}`).matchAll(FIGURE_RE)]).toHaveLength(0);
  });

  it("survives the wrapper's sweep, being the picture's to read and never the wrapper's", () => {
    expect(WRAP_MARKS).not.toContain(FIGURE_MARK);
  });
});

describe("a column mark", () => {
  it("is a reserved mark, so no message can part a zone into columns", () => {
    expect(CONTROL_MARKS).toContain(COLUMN_MARK);
    expect(dropControl(`left${COLUMN_MARK}right`)).toBe("leftright");
  });
});

describe("a zone token", () => {
  const ZONE = 12;

  it("splits a message into the text around it and the index it stands for", () => {
    expect(`before${zoneToken(ZONE)}after`.split(ZONE_SPLIT)).toEqual(["before", String(ZONE), "after"]);
  });

  it("is bracketed by a reserved mark, so no message can type one", () => {
    expect(CONTROL_MARKS).toContain(ZONE_MARK);
    expect(dropControl(`x${zoneToken(ZONE)}`).split(ZONE_SPLIT)).toHaveLength(1);
  });

  it("leaves a near miss as text: an index needs both marks", () => {
    expect(`${ZONE_MARK}${ZONE} after`.split(ZONE_SPLIT)).toHaveLength(1);
  });
});
