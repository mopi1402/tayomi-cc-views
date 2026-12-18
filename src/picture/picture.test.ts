import { describe, it, expect } from "vitest";
import { GROUND, LIGHT_INK, readSgr } from "./ink.js";
import { CLASS, ON_LIGHT, PICTURE_URI, SVG_SOURCE_MAX, drawingRows, figureSvg, drawnFor, laysPicture, leavesTerminal, picture } from "./picture.js";
import type { DrawOptions, RenderOptions } from "../options.js";
import { R, ansi256 } from "../style.js";
import { NL } from "../data/markup.js";
import { FIGURE_MARK, FIGURE_RE, figureAt, figureOf } from "../data/marks.js";
import { CAP_LEFT, CAP_RIGHT, FRAME_BL, FRAME_BR, FRAME_H, FRAME_TL, FRAME_TR, FRAME_V, GUTTER_BAR } from "../data/glyphs.js";
import { ESC, EXT_BG, INDEX_SEL } from "../data/sgr.js";

/** Menlo at 14 px advances 0.602 em a column, so the bands 480 to 740 px by 20 hold these many columns. */
const BAND_COLUMNS = [56, 59, 61, 64, 66, 68, 71, 73, 75, 78, 80, 83, 85, 87];
/** One image in the one cell of a table whose header is empty, set apart by a blank line on each side. */
const IMAGE_RE = /^\n\| +\|\n\| -+ \|\n\| !\[([^\]|]*)\]\(data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)\) \|\n$/;

const svgOf = (markdown: string): string => {
  const m = IMAGE_RE.exec(markdown);
  if (m === null) throw new Error(`not a markdown image: ${markdown.slice(0, 80)}`);
  return Buffer.from(m[2], "base64").toString("utf8");
};

/** A line only the narrowest band draws, so the bands differ and each lays its own rows. */
const NARROWEST_ONLY = "narrowest";
const drawn = (ansi: string): string =>
  svgOf(picture((columns) => (columns === BAND_COLUMNS[0] ? `${ansi}${NL}${NARROWEST_ONLY}` : ansi), "tldr"));
/** A view every band draws the same. */
const still = (ansi: string): string => svgOf(picture(() => ansi, "tldr"));

/** A view of `rowsAt(columns)` identical rows, so a band's line count follows its column count. */
const drawnRows = (rowsAt: (columns: number) => number): string =>
  svgOf(picture((columns) => Array<string>(rowsAt(columns)).fill("row").join(NL), "tldr"));

/** Index 79 of the xterm cube: levels 1, 4 and 3 of 0, 95, 135, 175, 215, 255. */
const CUBE_79 = 79;
const CUBE_79_CSS = "#5fd7af";

/** The font every band starts from. */
const FONT_PX = 14;
/** The spacing the grilling settled: a text line never spreads past this, nor tightens under the other. */
const LH_MAX = 1.7;
const LH_MIN = 1.2;
/** How tight a block of fill may go, nothing parting its rows. */
const LH_MIN_FILLED = 1.05;
/** The 720 px band's columns, the widest a 735 px column lights: the band whose natural height fixes the image's. */
const REFERENCE_COLUMNS = 85;
const REFERENCE_BAND = BAND_COLUMNS.indexOf(REFERENCE_COLUMNS);
const WIDEST_BAND = BAND_COLUMNS.length - 1;
/** Desktop's code column, the width an image no band changes is drawn at. */
const COLUMN_PX = 735;
/** A row's spacing when nothing stretches or tightens it. */
const LH_NATURAL = 1.45;
/** Sub-pixel slack, since every number in the image is rounded. */
const EPSILON_PX = 0.1;
const UPPER_HALF = "▀";
/** The rows a test view draws at the reference's column count and wider. */
const ROOMY = 10;
/** Rows few enough that a band with room for ROOMY spreads them to the cap. */
const FEW = 2;
/** Two columns in the terminal (an emoji in emoji presentation), and one (a letterlike symbol). */
const WIDE = "\u2705";
const NARROW = "\u2139";

interface Band {
  height: number;
  font: number;
  ground: string;
  rows: { text: string; lh: number }[];
}

/** Every band of an image, its viewBox height and its body. */
const BAND_RE = new RegExp(`<svg class="${CLASS.band} ${CLASS.band}\\d+"[^>]*viewBox="0 0 [\\d.]+ ([\\d.]+)"[^>]*>(.*?)</svg>`, "g");
const ROW_RE = new RegExp(`<div class="${CLASS.line}"(?: style="line-height:([\\d.]+)")?>(.*?)</div>`, "g");

/** Each band as the page lays it out: its room, its font, its ground's style, and every row's own line height. */
const bandsOf = (svg: string): Band[] =>
  [...svg.matchAll(BAND_RE)].map(([, h, body]) => {
    const [ground = "", font, lh] = /font:([\d.]+)px\/([\d.]+) [^"]*/.exec(body) ?? [];
    const rows = [...body.matchAll(ROW_RE)].map(
      ([, own, text]) => ({ text: text.replace(/<[^>]*>/g, ""), lh: Number(own ?? lh) })
    );
    return { height: Number(h), font: Number(font), ground, rows };
  });

/** What a band's rows take, in the band's own pixels. */
const filled = (b: Band): number => b.font * b.rows.reduce((n, r) => n + r.lh, 0);
const lhOf = (b: Band, text: string): number | undefined => b.rows.find((r) => r.text === text)?.lh;

describe("picture", () => {
  it("is one image in a table cell, the one container Desktop lets reach the code column, its alt the name given", () => {
    const out = picture(() => "x", "tldr");
    expect(IMAGE_RE.exec(out)?.[1]).toBe("tldr");
  });

  it("draws the view once per band, at the band's column count", () => {
    const asked: number[] = [];
    picture((columns) => {
      asked.push(columns);
      return "x";
    }, "tldr");
    expect([...asked].sort((a, b) => a - b)).toEqual(BAND_COLUMNS);
  });

  it("keeps a message's markup as text, never as markup of its own", () => {
    const svg = svgOf(picture(() => "<script>alert(1)</script> & <b>", "tldr"));
    expect(svg).not.toContain("<script>");
    expect(svg).not.toContain("<b>");
    expect(svg).toContain("&lt;script&gt;alert(1)&lt;/script&gt; &amp; &lt;b&gt;");
  });

  it("stays one image whatever the alt text holds", () => {
    const out = picture(() => "x", "a](b) [c | d");
    expect(IMAGE_RE.test(out)).toBe(true);
  });

  it("carries the render of every band that keeps its font, drawn at that band's columns", () => {
    const bands = bandsOf(svgOf(picture((columns) => `drawn at ${columns}`, "tldr")));
    expect(bands[REFERENCE_BAND].font).toBe(FONT_PX);
    bands.forEach((b, i) => {
      if (b.font === FONT_PX) expect(b.rows[0].text).toBe(`drawn at ${BAND_COLUMNS[i]}`);
    });
  });

  it("lays every band on no ground of its own, so the page shows through, with an ink of its own", () => {
    const grounds = [...drawn("x").matchAll(/<foreignObject[^>]*><div [^>]*style="([^"]*)"/g)].map((m) => m[1]);
    expect(grounds).toHaveLength(BAND_COLUMNS.length);
    for (const style of grounds) {
      expect(style).not.toContain("background");
      expect(style).toMatch(/color:#[0-9a-f]{6}/);
      expect(style).toContain("height:100%");
    }
  });

  it("drops the blank lines a render ends on, which would only sink its last row", () => {
    for (const b of bandsOf(still(`a${NL}b${NL}${NL}`))) expect(b.rows).toHaveLength(2);
  });

  it("keeps a blank line as a row of its own", () => {
    expect(drawn("a\n\nb")).not.toContain(`<div class="${CLASS.line}"></div>`);
  });
});

describe("a view no band changes", () => {
  /** The outer image's viewBox, as the page sizes it. */
  const viewBoxOf = (svg: string): number[] => (/^<svg [^>]*viewBox="([^"]*)"/.exec(svg)?.[1] ?? "").split(" ").map(Number);

  it("is one drawing at the code column's width, which the page scales as it scales any image", () => {
    const svg = still(`a${NL}b`);
    expect(bandsOf(svg)).toHaveLength(1);
    expect(svg).not.toContain("min-width");
    expect(viewBoxOf(svg)[2]).toBe(COLUMN_PX);
  });

  it("is exactly as tall as its rows at their natural spacing, nothing spread to fill a ratio", () => {
    const svg = still(`a${NL}${NL}b`);
    const [band] = bandsOf(svg);
    expect(band.rows.map((r) => r.lh)).toEqual([LH_NATURAL, LH_NATURAL, LH_NATURAL]);
    expect(Math.abs(filled(band) - band.height)).toBeLessThan(EPSILON_PX);
    expect(viewBoxOf(svg)[3]).toBe(band.height);
  });
});

describe("drawnFor", () => {
  /** A host width far from every band, so a draw that obeyed it would show. */
  const HOST_WIDTH = 200;

  it("hands the terminal its own render, drawn once with the options as given", () => {
    const asked: (RenderOptions | undefined)[] = [];
    const options: RenderOptions = { width: HOST_WIDTH };
    const out = drawnFor(options, "tldr", (o) => {
      asked.push(o);
      return "drawn";
    });
    expect(out).toBe("drawn");
    expect(asked).toEqual([options]);
  });

  it("draws an image where one is asked, every band at its own columns and never the host's", () => {
    const widths: number[] = [];
    const out = drawnFor({ width: HOST_WIDTH, picture: true }, "tldr", (o) => {
      if (typeof o?.width === "number") widths.push(o.width);
      return "x";
    });
    expect(IMAGE_RE.exec(out)?.[1]).toBe("tldr");
    expect(out).toContain(PICTURE_URI);
    expect([...new Set(widths)].sort((a, b) => a - b)).toEqual(BAND_COLUMNS);
  });

  describe("for a host laying its zones out", () => {
    const TOKEN = "laid";
    const layOf = (laid: string[]) => (zone: string): string => (laid.push(zone), TOKEN);

    it("hands it the render drawn once, at the host's width, as for the surface it lays out, and carries what it returns", () => {
      const asked = (picture: boolean) => {
        const laid: string[] = [];
        const options: (DrawOptions | undefined)[] = [];
        const out = drawnFor({ width: HOST_WIDTH, lay: layOf(laid), picture }, "tldr", (o) => (options.push(o), "drawn"));
        expect([out, laid]).toEqual([TOKEN, ["drawn"]]);
        return options.map((o) => [o?.inPicture, o?.width]);
      };
      expect([asked(true), asked(false)]).toEqual([[[true, HOST_WIDTH]], [[false, HOST_WIDTH]]]);
    });

    it("marks a view's image for a picture always, and for a terminal's host only where it shows images itself", () => {
      const marked = (options: RenderOptions): boolean | undefined => {
        let seen: DrawOptions | undefined;
        drawnFor({ ...options, lay: layOf([]) }, "tldr", (o) => ((seen = o), "drawn"));
        return seen?.withFigures;
      };
      expect([{ picture: true }, { images: true }, {}].map(marked)).toEqual([true, true, false]);
    });

    it("outranks a picture, which would carry the zone twice", () => {
      expect(drawnFor({ picture: true, lay: layOf([]) }, "tldr", () => "drawn")).toBe(TOKEN);
    });
  });
});

describe("a drawing as a figure", () => {
  const LABEL = "spec";
  const DRAWING = ["▕▔▔▔▔▔▔▏", `▕ ${LABEL} ▏`, "▕▁▁▁▁▁▁▏", `   ${FRAME_V}`];
  const WIDTH = 8;
  const rows = drawingRows(DRAWING);
  const [figure] = [...rows[0].matchAll(FIGURE_RE)].map(figureAt);

  it("is its own rectangle of blank cells, the first row carrying one image as wide and as tall", () => {
    expect(rows.map((row) => row.replace(FIGURE_RE, ""))).toEqual(new Array(DRAWING.length).fill(" ".repeat(WIDTH)));
    expect([figure.cols, figure.rows]).toEqual([WIDTH, DRAWING.length]);
    expect(rows.slice(1).join("")).not.toContain(FIGURE_MARK);
  });

  it("carries the drawing as one vector image, its words kept", () => {
    expect(figure.uri.startsWith(PICTURE_URI)).toBe(true);
    expect(atob(figure.uri.slice(PICTURE_URI.length))).toContain(LABEL);
  });

  describe("handed the same drawing painted for a light page", () => {
    const [DARK, LIGHT] = [214, 79];
    const paint = (n: number): string[] => DRAWING.map((row) => `${ansi256(n)}${row}${R}`);
    const twinSvg = (rows: string[]): string => {
      const [twin] = [...rows[0].matchAll(FIGURE_RE)].map(figureAt);
      return atob(twin.uri.slice(PICTURE_URI.length));
    };
    const inkOf = (n: number): string => String(readSgr({}, ansi256(n)).fg);

    // An image is handed no theme: it asks the side of the page it is shown on itself.
    it("holds both, and shows the light one where the page is light, in a dark ink of its own", () => {
      const svg = twinSvg(drawingRows(paint(DARK), paint(LIGHT)));
      expect(svg).toContain(inkOf(DARK));
      expect(svg).toContain(inkOf(LIGHT));
      expect(svg).toContain(`${ON_LIGHT}{.${CLASS.band}0{display:none}.${CLASS.band}1{display:inline}}`);
      expect(svg).toContain(`color:${LIGHT_INK}`);
    });

    it("stays the dark one alone, on the ground its inks are set for, past what a surface takes of an image", () => {
      const cols = "x".repeat(WIDTH);
      const tall = (n: number, rows: number): string[] => new Array<string>(rows).fill(`${ansi256(n)}${cols}${R}`);
      const weight = (rows: number): number => drawingRows(tall(DARK, rows))[0].length;
      // Past half the ceiling and short of it: one side fits, two do not.
      const SHARE = 2 / 3;
      const rows = Math.floor((SVG_SOURCE_MAX * SHARE) / (weight(2) - weight(1)));
      const heavy = (n: number): string[] => tall(n, rows);
      const svg = twinSvg(drawingRows(heavy(DARK), heavy(LIGHT)));
      expect(svg).not.toContain(inkOf(LIGHT));
      expect(svg).toContain(`${ON_LIGHT}{:root{background:${GROUND}}}`);
      expect(figureSvg({ cols: WIDTH, rows: 1, uri: PICTURE_URI + btoa(svg) }).length).toBeLessThanOrEqual(SVG_SOURCE_MAX);
    });
  });

  it("stays the rows it came as where nothing was drawn", () => {
    expect(drawingRows([])).toEqual([]);
  });
});

describe("laysPicture", () => {
  it("holds where a host lays a picture's surface out, and for neither alone", () => {
    const lay = (): string => "";
    expect([{ lay, picture: true }, { lay }, { picture: true }, undefined].map(laysPicture)).toEqual([true, false, false, false]);
  });
});

describe("leavesTerminal", () => {
  it("holds for a picture, laid out by a host or not, and for nothing else: a host laying a terminal out keeps it", () => {
    const lay = (zone: string): string => zone;
    expect([undefined, {}, { picture: false }, { picture: true }, { lay }, { lay, picture: true }].map(leavesTerminal)).toEqual([
      false,
      false,
      false,
      true,
      false,
      true,
    ]);
  });
});

describe("picture spacing", () => {
  it("fills the reference band to its height exactly", () => {
    const b = bandsOf(drawn("a\n\nb\nc"))[REFERENCE_BAND];
    expect(Math.abs(filled(b) - b.height)).toBeLessThan(EPSILON_PX);
  });

  it("never overflows a band it can hold", () => {
    for (const b of bandsOf(drawn("a\n\nb\nc"))) expect(filled(b)).toBeLessThanOrEqual(b.height + EPSILON_PX);
  });

  it("spreads blank lines before it spreads a text line", () => {
    // Three blank rows for two of text: room enough to absorb what the widest band has to spare.
    const bands = bandsOf(drawn("a\n\n\n\nb"));
    const wide = bands[WIDEST_BAND];
    expect(lhOf(wide, "a")).toBe(lhOf(bands[REFERENCE_BAND], "a"));
    expect(lhOf(wide, " ")).toBeGreaterThan(lhOf(wide, "a") ?? Infinity);
    expect(Math.abs(filled(wide) - wide.height)).toBeLessThan(EPSILON_PX);
  });

  it("spreads text lines up to the cap, then leaves the rest around the drawing", () => {
    // Fewer lines past the reference's column count, as a paragraph wraps less in a wider band.
    const bands = bandsOf(drawnRows((columns) => (columns > BAND_COLUMNS[REFERENCE_BAND] ? FEW : ROOMY)));
    const wide = bands[WIDEST_BAND];
    expect(lhOf(wide, "row")).toBeGreaterThan(lhOf(bands[REFERENCE_BAND], "row") ?? Infinity);
    expect(lhOf(wide, "row")).toBe(LH_MAX);
    expect(filled(wide)).toBeLessThan(wide.height);
  });

  it("centres the drawing down its band and keeps it on the left edge", () => {
    for (const b of bandsOf(drawn("a\nb\nc"))) {
      expect(b.ground).not.toContain("align-items");
      expect(b.ground).toContain("justify-content:safe center");
    }
  });

  it("tightens a narrow band's lines before touching its font", () => {
    // One line more under the reference's column count: the band just under it holds it in nearly the reference's room.
    const bands = bandsOf(drawnRows((columns) => (columns < BAND_COLUMNS[REFERENCE_BAND] ? ROOMY + 1 : ROOMY)));
    const narrow = bands[REFERENCE_BAND - 1];
    expect(narrow.font).toBe(bands[REFERENCE_BAND].font);
    expect(lhOf(narrow, "row")).toBeLessThan(lhOf(bands[REFERENCE_BAND], "row") ?? 0);
    expect(lhOf(narrow, "row")).toBeGreaterThanOrEqual(LH_MIN);
  });

  it("shrinks the font when the tightest lines cannot hold a band, and draws again at the columns it buys", () => {
    const bands = bandsOf(drawnRows((columns) => (columns <= BAND_COLUMNS[0] ? 2 * ROOMY : ROOMY)));
    expect(bands[0].font).toBeLessThan(bands[REFERENCE_BAND].font);
    expect(bands[0].rows).toHaveLength(ROOMY);
    expect(filled(bands[0])).toBeLessThanOrEqual(bands[0].height + EPSILON_PX);
  });

  it("keeps a row of half blocks at one line height, so a pixel drawing stays joined", () => {
    for (const b of bandsOf(drawn(`${UPPER_HALF}${UPPER_HALF}\ntext`))) {
      expect(lhOf(b, `${UPPER_HALF}${UPPER_HALF}`)).toBe(1);
      expect(lhOf(b, "text")).toBeGreaterThan(1);
    }
  });

  it("spaces a gutter bar's row as text, the bar being no half block", () => {
    const [bar, text] = bandsOf(drawn(`${GUTTER_BAR} a\ntext`))[WIDEST_BAND].rows;
    expect(bar.lh).toBe(text.lh);
  });
});

describe("picture furniture", () => {
  /** The strokes a band lays over its rows, each with its class and its inline style. */
  const strokesOf = (svg: string, band = REFERENCE_BAND): { cls: string; style: string }[] =>
    [...[...svg.matchAll(BAND_RE)][band][2].matchAll(/<i class="(\w+)" style="([^"]*)"><\/i>/g)].map(
      ([, cls, style]) => ({ cls, style })
    );
  const column = (style: string): string | undefined => /left:([\d.]+)ch/.exec(style)?.[1];

  it("draws a frame's vertical bar as one stroke down every row it runs through", () => {
    const svg = drawn(`${FRAME_V}a${FRAME_V}\n${FRAME_V}b${FRAME_V}\n${FRAME_V}c${FRAME_V}`);
    expect(svg).not.toContain(FRAME_V);
    const strokes = strokesOf(svg);
    expect(strokes).toHaveLength(2);
    expect(strokes.map((s) => column(s.style))).toEqual(["0", "2"]);
  });

  it("breaks a bar where a row lacks it", () => {
    expect(strokesOf(drawn(`${FRAME_V}a\nb\n${FRAME_V}c`))).toHaveLength(2);
  });

  it("draws a gutter bar as a stroke of its own kind", () => {
    const svg = drawn(`${GUTTER_BAR} a\n${GUTTER_BAR} b`);
    expect(svg).not.toContain(GUTTER_BAR);
    const strokes = strokesOf(svg);
    expect(strokes).toHaveLength(1);
    expect(strokes[0].cls).not.toBe(strokesOf(drawn(FRAME_V))[0].cls);
  });

  it("paints a stroke in the ink of the run it was written in", () => {
    const [stroke] = strokesOf(drawn(`${ansi256(CUBE_79)}${FRAME_V}${R}`));
    expect(stroke.style).toContain(`color:${CUBE_79_CSS}`);
  });

  it("finds a bar's column past a glyph two columns wide", () => {
    expect(column(strokesOf(drawn(`${WIDE}${FRAME_V}`))[0].style)).toBe("2");
  });

  it("sets a glyph outside ASCII in a cell as wide as the engine measured it", () => {
    const svg = drawn(`${WIDE} ${NARROW}`);
    expect(svg).toMatch(new RegExp(`width:2ch[^>]*>${WIDE}<`));
    expect(svg).toMatch(new RegExp(`width:1ch[^>]*>${NARROW}<`));
  });

  it("draws a run of dashes as one stroke its own length", () => {
    const svg = drawn(`a${FRAME_H.repeat(3)}b`);
    expect(svg).not.toContain(FRAME_H);
    expect(svg).toContain("width:3ch");
  });

  it("draws the corners and the Powerline caps, never their glyphs", () => {
    const svg = drawn(`${FRAME_TL}${FRAME_TR}${FRAME_BL}${FRAME_BR} ${CAP_LEFT}x${CAP_RIGHT}`);
    for (const glyph of [FRAME_TL, FRAME_TR, FRAME_BL, FRAME_BR, CAP_LEFT, CAP_RIGHT]) expect(svg).not.toContain(glyph);
  });
});

describe("picture figures", () => {
  const URI = "data:image/png;base64,AAAA";
  const FIGURE = { cols: 2, rows: 2, uri: URI };
  /** A two-by-two figure one column in, on cells the engine left blank for it. */
  const ART = [`x${figureOf(FIGURE)}  y`, "   z"].join(NL);
  const FIGURE_RE = new RegExp(
    `<i class="${CLASS.figure} ${CLASS.figure}\\d+" style="left:([\\d.]+)ch;top:([\\d.]+)em;width:([\\d.]+)ch;height:([\\d.]+)em"></i>`,
    "g"
  );
  const figuresOf = (svg: string): { left: number; top: number; width: number; height: number }[][] =>
    [...svg.matchAll(BAND_RE)].map(([, , body]) =>
      [...body.matchAll(FIGURE_RE)].map(
        ([, left, top, width, height]) => ({ left: Number(left), top: Number(top), width: Number(width), height: Number(height) })
      )
    );

  it("lays the image over its cells, at its column and down every row it spans", () => {
    const svg = drawn(ART);
    const band = bandsOf(svg)[REFERENCE_BAND];
    expect(figuresOf(svg)[REFERENCE_BAND]).toEqual([
      { left: 1, top: 0, width: FIGURE.cols, height: band.rows[0].lh + band.rows[1].lh },
    ]);
  });

  it("carries the image once, however many bands lay it", () => {
    const svg = drawn(ART);
    expect(svg.split(URI)).toHaveLength(2);
    expect(figuresOf(svg).every((band) => band.length === 1)).toBe(true);
  });

  it("keeps the blank rows a figure lies over, even the ones a render ends on", () => {
    const alone = [`${figureOf(FIGURE)}  `, "  ", ""].join(NL);
    const band = bandsOf(drawn(alone))[REFERENCE_BAND];
    expect(band.rows).toHaveLength(FIGURE.rows);
    expect(figuresOf(drawn(alone))[REFERENCE_BAND][0].height).toBe(band.rows[0].lh + band.rows[1].lh);
  });

  it("prints nothing of the figure itself, its cells left blank", () => {
    const svg = drawn(ART);
    expect(svg).not.toContain(FIGURE_MARK);
    expect(bandsOf(svg)[REFERENCE_BAND].rows.map((r) => r.text)).toEqual(["x  y", "   z"]);
  });
});

describe("picture fills", () => {
  const ground = (n: number): string => `${ESC}[${EXT_BG};${INDEX_SEL};${n}m`;
  const FILL_RE = new RegExp(
    `<i class="${CLASS.fill}" style="left:([\\d.]+)ch;top:([\\d.]+)em;width:([\\d.]+)ch;height:([\\d.]+)em;background:([^;"]+)(?:;border-radius:([\\d.]+)em)?"></i>`,
    "g"
  );
  const fillsOf = (svg: string, band = REFERENCE_BAND) =>
    [...[...svg.matchAll(BAND_RE)][band][2].matchAll(FILL_RE)].map(([, left, top, width, height, ink, radius]) => ({
      left: Number(left),
      top: Number(top),
      width: Number(width),
      height: Number(height),
      ink,
      radius: radius === undefined ? undefined : Number(radius),
    }));
  /** A band as banner.view draws it: a cap, the word, and a message hanging past it on the rows the word leaves empty. */
  const LABEL = "WORD |";
  const HANG = " ".repeat(LABEL.length + 1);
  const BANNER = [
    `${ansi256(CUBE_79)}${CAP_LEFT}${R}${ground(CUBE_79)}${LABEL} first row${R}`,
    `${HANG}${ground(CUBE_79)} second ro${R}`,
  ].join(NL);

  it("lays a fill as one shape behind its rows, never as a ground on a run", () => {
    const svg = drawn(`${ground(CUBE_79)}ab${R}${NL}${ground(CUBE_79)}cd${R}`);
    const band = bandsOf(svg)[REFERENCE_BAND];
    expect(svg).not.toMatch(new RegExp(`<div class="${CLASS.line}"[^>]*>(?:(?!</div>)[^])*background`));
    expect(fillsOf(svg)).toEqual([
      { left: 0, top: 0, width: 2, height: band.rows[0].lh + band.rows[1].lh, ink: CUBE_79_CSS, radius: undefined },
    ]);
  });

  it("rounds a fill a cap closes into one block, the hole under its word filled", () => {
    const svg = drawn(BANNER);
    const band = bandsOf(svg)[REFERENCE_BAND];
    const width = LABEL.length + " first row".length + 1;
    expect(fillsOf(svg)).toEqual([
      { left: 0, top: 0, width, height: band.rows[0].lh + band.rows[1].lh, ink: CUBE_79_CSS, radius: band.rows[0].lh / 2 },
    ]);
  });

  it("draws a one-row band a cap closes as a stadium, round at both ends", () => {
    const svg = drawn(`${ansi256(CUBE_79)}${CAP_LEFT}${R}${ground(CUBE_79)}${LABEL}${R}`);
    const [fill] = fillsOf(svg);
    expect(fill.radius).toBe(fill.height / 2);
  });

  it("tightens a block of fill past a text line's floor before it touches the font", () => {
    // One row more under the reference's column count, past what a text line's floor holds.
    const rows = (n: number): string => Array<string>(n).fill(`${ground(CUBE_79)}row${R}`).join(NL);
    const tight = Math.ceil((ROOMY * LH_NATURAL) / LH_MIN);
    const bands = bandsOf(svgOf(picture((columns) => rows(columns < BAND_COLUMNS[REFERENCE_BAND] ? tight : ROOMY), "tldr")));
    const narrow = bands[REFERENCE_BAND - 1];
    expect(narrow.font).toBe(FONT_PX);
    expect(lhOf(narrow, "row")).toBeLessThan(LH_MIN);
    expect(lhOf(narrow, "row")).toBeGreaterThanOrEqual(LH_MIN_FILLED);
  });

  it("never lets a band overflow, past the font's floor included", () => {
    // As many rows at every column count a narrow band reaches, its smallest font included.
    const bands = bandsOf(drawnRows((columns) => (columns < BAND_COLUMNS[REFERENCE_BAND] ? ROOMY * ROOMY : ROOMY)));
    expect(filled(bands[0])).toBeLessThanOrEqual(bands[0].height + EPSILON_PX);
  });
});

describe("picture ink", () => {
  it("leaves no escape in the image", () => {
    expect(drawn(`${ansi256(CUBE_79)}ok${R}`)).not.toContain(ESC);
  });

  it("lies on the ground its inks are set for where the page is light, the bands differing or not", () => {
    const grounded = `${ON_LIGHT}{:root{background:${GROUND}}}`;
    expect(drawn("ok")).toContain(grounded);
    expect(still("ok")).toContain(grounded);
  });
});
