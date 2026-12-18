// A zone's rows read back into elements: what the surface draws natively (a frame, a stroke, a capped band) leaves
// its glyphs behind, and every other cell keeps its column and its pen. The elements here are a recording factory,
// so a case reads the tree the surface would be handed.

import { describe, it, expect } from "vitest";
import { LINE_ASPECT, TERMINAL_INKS, zoneOf, type Ui } from "./zone.js";

/** A raw colour, the one spelling Claude Code paints as written. */
const HEX_INK = /^#[0-9a-f]{6}$/;
import { readSgr } from "../picture/ink.js";
import { R, ansi256, renderTags, tagMark } from "../style.js";
import { NL } from "../data/markup.js";
import { CAP_LEFT, CAP_RIGHT, FRAME_BL, FRAME_BR, FRAME_H, FRAME_TL, FRAME_TR, FRAME_V, GUTTER_BAR } from "../data/glyphs.js";
import { BRIGHT_TO_SLOT, ESC, EXT_BG, FG_BRIGHT_FIRST, FG_FIRST, INDEX_SEL, PARAM } from "../data/sgr.js";
import { COLUMN_MARK, figureOf } from "../data/marks.js";
import { IMAGE_URI } from "../template/load.js";
import { PIXELS_PER_ROW, SVG_SOURCE_MAX } from "../picture/picture.js";

interface El {
  type: string;
  props: Record<string, unknown>;
  children: (El | string)[];
}

const BOX = "Box";
const TEXT = "Text";
const SVG = "Svg";
const IMAGE = "Image";
const ui: Ui = {
  h: (type, props, ...children) => ({ type, props: props ?? {}, children }) as El,
  Box: BOX,
  Text: TEXT,
  Svg: SVG,
};
const NBSP = " ";

const draw = (...rows: string[]): El => zoneOf(rows.join(NL), ui) as El;
const all = (el: El): El[] => [el, ...el.children.flatMap((c) => (typeof c === "string" ? [] : all(c)))];
const textOf = (el: El | string): string =>
  typeof el === "string" ? el.replaceAll(NBSP, " ") : el.children.map(textOf).join("");
/** The lines the zone prints, each a monospaced Text, in the order drawn. */
const linesOf = (el: El): string[] => all(el).filter((e) => e.props.mono === true).map(textOf);
const boxes = (el: El, prop: string): El[] => all(el).filter((e) => e.type === BOX && e.props[prop] !== undefined);

/** Index 79 of the xterm cube, a green no theme slot names. */
const GREEN = 79;
const GOLD = 214;
const inkOf = (n: number): string | undefined => readSgr({}, ansi256(n)).fg;
const painted = (n: number, text: string): string => `${ansi256(n)}${text}${R}`;
const rule = (n: number): string => FRAME_H.repeat(n);
/** A ground in an indexed colour, as a band lays it under its words. */
const fill256 = (n: number): string => `${ESC}[${EXT_BG}${PARAM}${INDEX_SEL}${PARAM}${n}m`;
/** As wide as a frame's body row, ` body `. */
const SPAN = 6;
const BADGE_RULE = 2;

describe("a row with no furniture", () => {
  it("is one monospaced line, each run in its pen's ink", () => {
    const el = draw(`plain ${painted(GREEN, "green")}`);
    const runs = all(el).filter((e) => e.type === TEXT && e.props.mono === undefined);
    expect(runs.map((r) => [textOf(r), r.props.color])).toEqual([
      ["plain ", undefined],
      ["green", inkOf(GREEN)],
    ]);
  });

  it("holds its spaces, which a surface would collapse and close up the columns with", () => {
    const el = draw("a   b");
    expect(all(el).some((e) => e.children.includes(`a${NBSP.repeat(3)}b`))).toBe(true);
  });

  it("is cut at the edge rather than wrapped, which would break every column under it", () => {
    expect(all(draw("row"))[1].props.wrap).toBe("truncate-end");
  });

  it("paints the inks one side of the theme would hide in the surface's own text colour, which follows it", () => {
    const [BLACK, WHITE] = [0, 7];
    const brightWhite = `${ESC}[${FG_BRIGHT_FIRST + WHITE}m`;
    const black = `${ESC}[${FG_FIRST + BLACK}m`;
    const runs = all(draw(`${brightWhite}title${R} ${black}shade${R}`)).filter((e) => e.props.color !== undefined);
    expect(runs.map((r) => [textOf(r), r.props.color])).toEqual([
      ["title", "text"],
      ["shade", "text"],
    ]);
  });
});

describe("furniture a dark terminal shows faint", () => {
  /** The grey a rule is drawn in, two thirds of the way down the ramp's dark half. */
  const RULE_GREY = 238;
  const translucent = (ink: unknown): boolean => /^#[0-9a-f]{8}$/.test(String(ink));

  it("stays faint on either side of the theme: a dark grey is drawn translucent", () => {
    const [run] = all(draw(painted(RULE_GREY, rule(SPAN)))).filter((e) => e.props.color !== undefined);
    expect(translucent(run.props.color)).toBe(true);
  });

  it("draws a dim stroke plainer than a rule, as a terminal dims its text: the two levels stay apart", () => {
    const el = draw(`a${renderTags(tagMark("dim"))}${FRAME_V}${R}b`);
    const [stroke] = boxes(el, "position").filter((b) => b.props.position === "absolute");
    const alpha = (ink: unknown): number => Number.parseInt(String(ink).slice(-2), 16);
    const [ruled] = all(draw(painted(RULE_GREY, rule(SPAN)))).filter((e) => e.props.color !== undefined);
    expect(alpha(stroke.props.backgroundColor)).toBeGreaterThan(alpha(ruled.props.color));
  });

  it("keeps a grey laid on a ground of its own, which the ground already sets apart", () => {
    const [run] = all(draw(`${fill256(GOLD)}${ansi256(RULE_GREY)}word${R}`)).filter((e) => e.props.color !== undefined);
    expect(run.props.color).toBe(inkOf(RULE_GREY));
  });
});

describe("a frame", () => {
  const framed = (top: string): El =>
    draw(
      painted(GOLD, `${FRAME_TL}${top}${FRAME_TR}`),
      `${painted(GOLD, FRAME_V)} body ${painted(GOLD, FRAME_V)}`,
      painted(GOLD, `${FRAME_BL}${rule(SPAN)}${FRAME_BR}`)
    );

  it("becomes one rounded Box in its corner's ink, its glyphs gone", () => {
    const el = framed(rule(SPAN));
    const [frame] = boxes(el, "borderStyle");
    expect([frame.props.borderStyle, frame.props.borderColor]).toEqual(["round", inkOf(GOLD)]);
    expect(linesOf(frame).map((l) => l.trim())).toEqual(["body"]);
  });

  it("moves the badge its top rule carries to the right end of its first row", () => {
    const el = framed(`${rule(BADGE_RULE)}v3${rule(BADGE_RULE)}`);
    const head = boxes(el, "justifyContent").find((b) => b.props.justifyContent === "space-between");
    expect(head?.children.map((c) => textOf(c).trim())).toEqual(["body", "v3"]);
  });

  it("stays rows where its bottom never closes: a near miss is printed, never swallowed", () => {
    const top = `${FRAME_TL}${rule(SPAN)}${FRAME_TR}`;
    const el = draw(top, `${FRAME_V} body ${FRAME_V}`);
    expect(boxes(el, "borderStyle")).toEqual([]);
    expect(linesOf(el)).toContain(top);
  });
});

describe("a vertical stroke", () => {
  it("is one Box down every row of its section, in its glyph's ink, the glyph gone", () => {
    const bar = painted(GREEN, GUTTER_BAR);
    const el = draw(`${bar} one`, `${bar} two`);
    const strokes = boxes(el, "position").filter((b) => b.props.position === "absolute");
    expect(strokes.map((s) => s.props.backgroundColor)).toEqual([inkOf(GREEN)]);
    expect(linesOf(el).join()).not.toContain(GUTTER_BAR);
  });

  it("parts sections where its column moves", () => {
    const el = draw(`a${FRAME_V}b`, `ab${FRAME_V}c`);
    expect(boxes(el, "position").filter((b) => b.props.position === "absolute")).toHaveLength(2);
  });
});

describe("a band its caps close", () => {
  it("is one rounded block in its fill's ink, the caps gone", () => {
    const fill = `${ansi256(GOLD)}${CAP_LEFT}${R}${fill256(GOLD)} alert ${R}${ansi256(GOLD)}${CAP_RIGHT}${R}`;
    const el = draw(fill);
    const [band] = boxes(el, "backgroundColor").filter((b) => b.props.borderStyle === "round");
    expect(band.props.backgroundColor).toBe(inkOf(GOLD));
    expect(linesOf(band).join()).not.toMatch(new RegExp(`[${CAP_LEFT}${CAP_RIGHT}]`, "u"));
    expect(linesOf(band).join().trim()).toBe("alert");
  });

  // A wrapped band carries no right cap: its rows end on their fill still standing.
  it("ends with its fill where it wraps and no cap closes it, the rows under it left out", () => {
    const AFTER = "after";
    const open = `${ansi256(GOLD)}${CAP_LEFT}${R}${fill256(GOLD)} alert ${R}`;
    const el = draw(open, ` ${fill256(GOLD)} again ${R}`, "", AFTER);
    const [band] = boxes(el, "backgroundColor").filter((b) => b.props.borderStyle === "round");
    expect(linesOf(band).map((line) => line.trim())).toEqual(["alert", "again"]);
    expect(linesOf(el)).toContain(AFTER);
  });
});

const PNG = "iVBORw0KGgo=";
const URI = `${IMAGE_URI}${PNG}`;
const COLS = 4;
const ROWS = 2;
const blank = " ".repeat(COLS);
/** The image at the left of two rows, words beside it, and a row under it. */
const pictured = [`${figureOf({ cols: COLS, rows: ROWS, uri: URI })}${blank} one`, `${blank} two`, "under"];

describe("a wrapped band's end", () => {
  const open = `${ansi256(GOLD)}${CAP_LEFT}${R}${fill256(GOLD)} alert ${R}`;
  const blocks = (el: El): El[] => boxes(el, "backgroundColor").filter((b) => b.props.borderStyle === "round");

  it("leaves out a row that only holds a chip on the same ground: its words stand off the fill", () => {
    const CHIP = `status ${fill256(GOLD)}CHIP${R} ok`;
    const el = draw(open, ` ${fill256(GOLD)} again ${R}`, CHIP);
    expect(blocks(el).map((b) => linesOf(b).map((line) => line.trim()))).toEqual([["alert", "again"]]);
    expect(linesOf(el)).toContain("status CHIP ok");
  });

  it("parts two bands standing one under the other", () => {
    const el = draw(open, open);
    expect(blocks(el)).toHaveLength(2);
  });

  it("keeps every letter of a row that starts on its fill, no cap's column to give up", () => {
    const el = draw(open, `${fill256(GOLD)}more ${R}`);
    expect(linesOf(blocks(el)[0]).map((line) => line.trim())).toEqual(["alert", "more"]);
  });

  it("is its own row alone under a cap that carries no ink", () => {
    const AFTER = "plain";
    const el = draw(`${CAP_LEFT} bare`, AFTER);
    expect(linesOf(el)).toContain(AFTER);
  });
});

describe("a band beside a stroke, as one flows in the column an aside leaves", () => {
  const BESIDE = "drawn";
  const band = `${ansi256(GOLD)}${CAP_LEFT}${R}${fill256(GOLD)} alert ${R}${ansi256(GOLD)}${CAP_RIGHT}${R}`;

  it("is a block in its own column, what stands left of the stroke kept out of it", () => {
    const el = draw(`${BESIDE} ${FRAME_V} ${band}`);
    const [block] = boxes(el, "backgroundColor").filter((b) => b.props.borderStyle === "round");
    expect(linesOf(block).join().trim()).toBe("alert");
    expect(linesOf(el).join()).toContain(BESIDE);
  });
});

describe("rows parted into two columns", () => {
  const band = `${ansi256(GOLD)}${CAP_LEFT}${R}${fill256(GOLD)} alert ${R}${ansi256(GOLD)}${CAP_RIGHT}${R}`;
  const gutter = `${COLUMN_MARK}  ${painted(GREEN, FRAME_V)}  ${COLUMN_MARK}`;
  const LEFT = ["one", "two", "   ", "   ", "   "];
  const frame = [`${FRAME_TL}${rule(SPAN)}${FRAME_TR}`, `${FRAME_V} body ${FRAME_V}`, `${FRAME_BL}${rule(SPAN)}${FRAME_BR}`];
  const RIGHT = [band, "", ...frame];
  const el = draw(...LEFT.map((left, i) => `${left}${gutter}${RIGHT[i]}`));
  const [row] = el.children as El[];
  const [left, bar, right] = row.children as El[];

  it("are one row of two columns, each drawn as a zone of its own, with one stroke between them", () => {
    expect(row.props.flexDirection).toBe("row");
    expect(linesOf(left).map((line) => line.trim())).toEqual(LEFT.map((line) => line.trim()));
    expect(boxes(bar, "backgroundColor").map((b) => b.props.backgroundColor)).toEqual([inkOf(GREEN)]);
  });

  it("draw a band and a frame in a column as they are drawn alone: a block, and a rounded Box", () => {
    const rounded = boxes(right, "borderStyle");
    expect(rounded.map((b) => linesOf(b).join().trim())).toEqual(["alert", "body"]);
    expect(linesOf(right).join()).not.toContain(FRAME_TL);
  });

  it("stay the rows they came as where a row carries another count of marks: a near miss is printed", () => {
    const odd = draw(`one${gutter}two`, `three${COLUMN_MARK}four`);
    expect(linesOf(odd).map((line) => line.trim()).filter(Boolean)).toEqual(["one", "two", "threefour"]);
  });

  it("leave nothing of the left column in the right one", () => {
    expect(linesOf(right).join()).not.toContain("one");
  });
});

describe("a view's image", () => {
  const rows = pictured;
  const svgs = (el: El): El[] => all(el).filter((e) => e.type === SVG);

  /** The image's cells as blank lines, then the words beside it, the row under it and the zone's closing line. */
  const drawn = [...Array<string>(ROWS).fill(blank), " one", " two", "under", " "];

  it("is one Svg laid over blank lines as wide and as tall as its cells, the words it covers drawn beside it", () => {
    const el = zoneOf(rows.join(NL), ui) as El;
    const [svg] = svgs(el);
    expect(String(svg.props.source)).toContain(URI);
    const over = all(el).find((e) => e.children.includes(svg));
    expect(over?.props.position).toBe("absolute");
    expect(linesOf(el)).toEqual(drawn);
  });

  it("covers the lines its pixels fill, a line standing taller than a figure's row, and never stretches past them", () => {
    const TALL = 10;
    const tall = [`${figureOf({ cols: COLS, rows: TALL, uri: URI })}${blank}`, ...Array<string>(TALL - 1).fill(blank)];
    const el = zoneOf(tall.join(NL), ui) as El;
    const [svg] = svgs(el);
    const over = all(el).find((e) => e.children.includes(svg));
    const held = all(el).find((e) => over !== undefined && e.children.includes(over));
    const lines = Math.ceil((TALL * PIXELS_PER_ROW) / LINE_ASPECT);
    expect(lines).toBeLessThan(TALL);
    expect(held?.children.filter((c) => c !== over)).toHaveLength(lines);
    expect(held?.props.alignSelf).toBe("flex-start");
    // No words stand beside it: no column of blanks holds the row open to the figure's own rows.
    expect(linesOf(el)).toHaveLength(lines + 1);
  });

  it("stays blank cells on a surface without an Svg", () => {
    const el = zoneOf(rows.join(NL), { ...ui, Svg: undefined }) as El;
    expect(svgs(el)).toEqual([]);
    expect(linesOf(el)).toEqual(drawn);
  });

  it("stays blank past the ceiling Desktop sets on an Svg's source", () => {
    const heavy = rows.join(NL).replace(URI, URI + "A".repeat(SVG_SOURCE_MAX));
    expect(svgs(zoneOf(heavy, ui) as El)).toEqual([]);
  });
});

describe("a terminal's zone", () => {
  const terminal: Ui = { ...ui, glyphs: true };
  const framed = [
    painted(GOLD, `${FRAME_TL}${rule(SPAN)}${FRAME_TR}`),
    `${painted(GOLD, FRAME_V)} body ${painted(GOLD, FRAME_V)}`,
    painted(GOLD, `${FRAME_BL}${rule(SPAN)}${FRAME_BR}`),
  ];

  it("stays the rows the engine drew, every glyph kept: a terminal draws a frame, a stroke and a cap itself", () => {
    const el = zoneOf(framed.join(NL), terminal) as El;
    expect(boxes(el, "borderStyle")).toEqual([]);
    expect(linesOf(el).slice(0, framed.length).join(NL)).toContain(`${FRAME_V} body ${FRAME_V}`);
  });

  it("keeps every ink as the engine chose it, a theme slot in the terminal palette's own value", () => {
    const WHITE = 7;
    const brightWhite = `${ESC}[${FG_BRIGHT_FIRST + WHITE}m`;
    const WHITE_BRIGHT = TERMINAL_INKS[WHITE + BRIGHT_TO_SLOT];
    const RULE_GREY = 238;
    const el = zoneOf(`${brightWhite}title${R} ${painted(RULE_GREY, rule(SPAN))}`, terminal) as El;
    const inks = all(el).filter((e) => e.props.color !== undefined).map((e) => e.props.color);
    expect(inks).toEqual([WHITE_BRIGHT, inkOf(RULE_GREY)]);
  });

  describe("holding a view's image", () => {
    const images = (el: El): El[] => all(el).filter((e) => e.type === IMAGE);
    const KEY = "k1";

    it("draws it as one Image over its cells, keyed by the host, the words it covers drawn beside it", () => {
      const el = zoneOf(pictured.join(NL), { ...terminal, Image: IMAGE, imageKey: () => KEY }) as El;
      const [image, ...others] = images(el);
      expect(others).toEqual([]);
      expect(image.props).toMatchObject({ key: KEY, source: { png: PNG }, columns: COLS, rows: ROWS });
      expect(linesOf(el)).toEqual([" one", " two", "under", " "]);
    });

    it("stays its blank cells on a terminal with no Image", () => {
      const el = zoneOf(pictured.join(NL), terminal) as El;
      expect(images(el)).toEqual([]);
      expect(linesOf(el)).toEqual([`${blank} one`, `${blank} two`, "under", " "]);
    });
  });

  it("paints a chip's ink and ground in the terminal palette's own values, never by a name Claude Code repaints", () => {
    /** The chip a lit badge wears, black on yellow. */
    const chip = `${ESC}[30;43m`;
    const [BLACK, YELLOW] = [TERMINAL_INKS[0], TERMINAL_INKS[3]];
    expect(YELLOW).toMatch(HEX_INK);
    const [run] = all(zoneOf(`${chip}QUESTION${R}`, terminal) as El).filter((e) => e.props.backgroundColor !== undefined);
    expect([run.props.color, run.props.backgroundColor]).toEqual([BLACK, YELLOW]);
  });
});

describe("a zone", () => {
  it("ends on a blank line, as a paragraph break would end it", () => {
    expect(linesOf(draw("row")).at(-1)).toBe(" ");
  });
});

