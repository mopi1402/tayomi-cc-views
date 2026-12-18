// The decorator carrier, driven exactly the way the live hook meets it: whole messages through transform/slice,
// streamed flushes through handleMessageDisplay. The scenarios are the acceptance list of
// .tayomi/tickets/cc-views-04.md, and the expectations the retired table POC could never satisfy (engage on intent,
// name the template, name the type, keep the fallback native).

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { transform, slice, type DisplayHost } from "../pipeline.js";
import { handleMessageDisplay } from "../hook/runner.js";
import {
  cutStreamingDecorated,
  decoratedZones,
  renderDecorated,
  FOLD_SEP,
  type Decorated,
} from "./decorator.js";
import { marked } from "marked";
import { setDeferred } from "../platform/fleet.js";
import { VIEW_EXT } from "../template/load.js";
import { bundledViewsDir } from "../platform/view-dirs.js";
import { ANSI_RE, INERT_STAR, renderTags, tagMark, inertListOpeners } from "../style.js";
import { COLUMN_MARK, hasControlMark } from "../data/marks.js";
import {
  DIAGRAM,
  EACH,
  END,
  FIELD_CONTENT,
  FIELD_ROWS,
  FIELDS,
  HEAD,
  MAX_COLUMNS,
  MIDDLE_FIELDS,
  MIN_COLUMNS,
  SPLIT_VIEW,
  ASIDE_VIEW,
  TEXT,
  TONE,
} from "../data/language.js";
import { DECORATOR_HINT, DIAGRAM_INFO, LEGACY_DECORATOR_HINT, SCRATCH_DIR } from "../data/markup.js";
import { diagramCachePath } from "../diagram/node.js";
import { maxBoxWidth } from "../platform/tty-width.js";

const ESC = "\x1b";
const RESET = `${ESC}[0m`;
const CYAN = `${ESC}[1;36m`;
const BOLD = `${ESC}[1m`;
// The tone-slot sequences, spelled here like every other one: the assertions must be able to disagree with the palette,
// or they only prove style.ts agrees with itself.
const YELLOW = `${ESC}[1;33m`;
const RED = `${ESC}[1;31m`;
const GREEN = `${ESC}[1;32m`;
const GOLD = `${ESC}[38;5;220m`;
const YELLOW_CHIP = `${ESC}[1;30;43m`;
const CYAN_CHIP = `${ESC}[1;30;46m`;
/** A WEIGHT, the one kind of tag with no colour for a chip to derive from. */
const WEIGHT = `${ESC}[1m`;

// The token as a MODEL writes it, spelled independently of the production constant on purpose: inputs built here,
// assertions on DECORATOR_HINT, so a drift in either spelling is caught instead of shared.
const decorator = (view: string, type?: string): string =>
  type === undefined ? `[view:${view}]: #` : `[view:${view}, type:${type}]: #`;
// The same token carrying whatever attributes a test needs, comma-separated. The SEPARATOR is spelled by the caller
// wherever it is what the test is about.
const dressed = (view: string, ...attrs: string[]): string =>
  `[view:${view}${attrs.map((a) => `, ${a}`).join("")}]: #`;
/** The 2.x spelling, still read. */
const legacy = (view: string, ...attrs: string[]): string =>
  `@{view:${view}${attrs.map((a) => `, ${a}`).join("")}}`;

// The fence, spelled here rather than imported: a test sharing the production spelling of what it forbids on screen
// cannot catch a drift in it.
const FENCE = "```";

// The payload furniture, written once.
const EMPTY_HEADER = "| | |";
const DELIM = "| --- | --- |";
const KV_ROW = "| k | v |";

/** A pipe row of `n` cells, each filled by its index, so a table of any width is one call. */
const pipeRow = (n: number, fill: (i: number) => string): string =>
  `|${Array.from({ length: n }, (_, i) => ` ${fill(i)} |`).join("")}`;
/** Header, delimiter and one data row, at the width asked for. */
const wideTable = (n: number): string[] => [
  pipeRow(n, (i) => `h${i + 1}`),
  pipeRow(n, () => "---"),
  pipeRow(n, (i) => String(i + 1)),
];
// One column PAST the ceiling, derived from it: raising the ceiling moves this fixture with it instead of leaving a
// literal behind that no longer names anything too wide.
const TOO_WIDE = wideTable(MAX_COLUMNS + 1);

// The fixture names, written once: every write() below must agree with every decorator() call in the tests.
const ITEM = "item";
const ALERT = "alert";
const LOUD = "loud";
const SHADE = "shade";
const STALE = "stale";
// The views that spend the TONE SLOT: `toned` takes whatever class a carrier names, `defaulted` declares its own with
// @tone. Both exist ONCE, in one copy, which is the property the whole slot exists for.
const TONED = "toned";
const DEFAULTED = "defaulted";
// A view spending the CHIP side of the slot.
const CHIPPED = "chipped";
// The separator item.view renders between its two columns; the cap assertions find the label column's end by it.
const SEP = " > ";
// KV_ROW as item.view shows it.
const KV_SHOWN = `k${SEP}v`;
const lines = (...rows: string[]): string => [...rows, ""].join("\n");
const decorated = (deco: string, ...rows: string[]): string =>
  lines(deco, EMPTY_HEADER, DELIM, ...rows);

// Every fixture view is the same loop around one body line.
const rowsView = (line: string, attrs = ""): string =>
  lines(`${FIELDS} rows label content`, `${EACH} rows${attrs}`, line, END);
const viewFile = (name: string, type?: string): string =>
  (type === undefined ? name : `${name}.${type}`) + VIEW_EXT;

// Two view dirs, so the type-shadowing tests have an order to observe.
const first = fs.mkdtempSync(path.join(os.tmpdir(), `${SCRATCH_DIR}-deco-a-`));
const second = fs.mkdtempSync(path.join(os.tmpdir(), `${SCRATCH_DIR}-deco-b-`));
const write = (dir: string, name: string, body: string): void =>
  fs.writeFileSync(path.join(dir, name), body);

write(second, viewFile(ITEM), rowsView("{{cyan}}${label}{{/}}" + SEP + "${content}", ' cap="1/3"'));
// A view declaring the WIDEST row: the two anchors with every middle name between them, which is what one file has to
// declare to draw two, three or four columns.
const WIDE = "wide";
const WIDE_FIELDS = [...MIDDLE_FIELDS, "content"];
write(
  second,
  viewFile(WIDE),
  lines(
    `${FIELDS} rows label ${WIDE_FIELDS.join(" ")}`,
    `${EACH} rows`,
    `${HEAD} ` + "${label}" + WIDE_FIELDS.map((f) => `${SEP}\${${f}}`).join(""),
    "{{cyan}}${label}{{/}}" + WIDE_FIELDS.map((f) => `${SEP}\${${f}}`).join(""),
    END
  )
);
// A STATIC view, reading no field at all: what a payload-less decorator summons.
const STATIC = "static";
write(second, viewFile(STATIC), "the box is the template\n");
write(second, viewFile(TONED), rowsView("{{tone}}${label}{{/}}" + SEP + "${content}"));
write(second, viewFile(DEFAULTED), `${TONE} gold\n` + rowsView("{{tone}}${label}{{/}}" + SEP + "${content}"));
write(second, viewFile(CHIPPED), rowsView("{{tone_bg}}${label}{{/}}" + SEP + "${content}"));
// A view reading the BLOCKQUOTE payload. Its @tone default is what an unmarked quote falls to, so every colour
// assertion below reads against a class no marker and no attribute named. It spends `flow` because it models ONE band,
// where the author's line breaks are spent as spaces; QUOTING below is the same payload read the other way.
const BANDED = "banded";
const WARNING_WORD = "⚠ WARNING";
const NOTE_WORD = "ⓘ NOTE";
write(
  second,
  viewFile(BANDED),
  lines(
    `${TONE} gold`,
    `${TEXT} kinds warning="${WARNING_WORD}" *="${NOTE_WORD}"`,
    "{{tone}}[${type:kinds}] ${flow}{{/}}"
  )
);
/** The same payload spent LINE FOR LINE, which is what `content` yields and what views/quote.view draws. */
const QUOTING = "quoting";
write(second, viewFile(QUOTING), "${content}\n");
// A typed FILE for the same view, on the earlier dir so it would win if it were ever reached: a marker names a kind,
// never a file, and this fixture is how that is observed.
write(first, viewFile(BANDED, "warning"), "TYPED FILE\n");
write(second, viewFile(ITEM, ALERT), rowsView("!! ${label} ${content}"));
write(first, viewFile(ITEM, LOUD), rowsView("A[${label}|${content}]"));
write(second, viewFile(ITEM, LOUD), rowsView("B[${label}|${content}]"));

// A SECTIONED view: it spends named fields and no `rows` at all, so everything it draws can only have come from the
// first cell of a two-column table naming them.
const NAMED = "named";
const HEADLINE = "headline";
const NOTES = "notes";
write(
  second,
  viewFile(NAMED),
  lines("${" + HEADLINE + "}", `${EACH} ${NOTES}`, "- ${.}", END)
);
// A view that CANNOT draw what a table hands it: `rows` arrives, it reads neither field, and render.ts refuses. What a
// zone of the host's strict view failing looks like.
const REFUSES = "refuses";
write(second, viewFile(REFUSES), lines(`${FIELDS} left right`, "${left}  ${right}"));
// A view whose render is BLANK when its one field is: what the strict hollow case drives.
const HOLLOW = "hollow";
write(second, viewFile(HOLLOW), "${said}\n");

const WIDTH = 60;
// The item.view fixture declares cap="1/3", so this is where a label cell stops.
const CAP = Math.floor(WIDTH / 3);
/** The word a row's tail is made of. */
const TAIL = "tail";
/** A tail claiming the whole row, so no room is left over for a capped label to take back. */
const WIDE_TAIL = `${TAIL} `.repeat(WIDTH).trim();

/**
 * The rows one folded label occupies, read from the separator down to the first line leaving the label column empty:
 * how many a value folds into is the arithmetic under test, so nothing here may count them.
 */
const labelRows = (plain: string): string[] => {
  const shown = plain.split("\n");
  const rows: string[] = [];
  for (let i = shown.findIndex((l) => l.includes(SEP)); shown[i]?.slice(0, CAP).trim() !== ""; i++) {
    rows.push(shown[i]);
  }
  return rows;
};

/**
 * Those rows' label column, whitespace out: what SURVIVED the fold. WHERE the boundaries land is the greedy fill's
 * business, pinned in wrap.test.ts.
 */
const labelText = (rows: string[]): string =>
  rows
    .map((r) => r.slice(0, CAP))
    .join("")
    .split(/\s+/)
    .join("");
const options = { viewsPath: [first, second], width: WIDTH };

const DECORATED = lines(decorator(ITEM), "| Item | Info |", DELIM, "| Decorator | one line above |");

// WHOSE decision it is stays at the hook edge, which asks the machine's register once per flush. What this carrier owes
// is to honour it per ZONE, so the state is set here directly and no register is involved.
describe("a zone a newer engine also draws", () => {
  afterEach(() => setDeferred(new Set()));

  it("leaves the decorator and its payload exactly as written", () => {
    setDeferred(new Set([ITEM]));
    // Not one character rewritten: the decorator line survives, which is what lets the newer engine consume the zone.
    expect(transform(DECORATED, undefined, true, undefined, options)).toBe(DECORATED);
  });

  it("draws, in that same message, the zone the decision does NOT name", () => {
    // The whole reason the decision is per zone: standing down for the MESSAGE took this second zone with it, and
    // nobody downstream had the view to draw it.
    const msg = DECORATED + lines("", decorator(STATIC), "");
    setDeferred(new Set([ITEM]));
    const out = transform(msg, undefined, true, undefined, options).replace(ANSI_RE, "");
    expect(out).toContain(decorator(ITEM));
    expect(out).toContain("the box is the template");
  });

  it("hands the zone over WHOLE across a stream, flushed line by line", () => {
    setDeferred(new Set([ITEM]));
    let shown = "";
    let from = 0;
    const at = [...DECORATED].flatMap((c, i) => (c === "\n" ? [i + 1] : []));
    for (const to of at) {
      const got = slice(DECORATED.slice(0, from), DECORATED.slice(from, to), undefined, to === DECORATED.length, undefined, options);
      shown += got ?? DECORATED.slice(from, to);
      from = to;
    }
    // Withheld while the zone's end is unknown, then released untouched: over the message, not per flush.
    expect(shown).toBe(DECORATED);
  });
});

describe("a payload-less decorator", () => {
  // The health-check ask: `[view:welcome]: #` alone, no table below. Payload-LESS is a blank line or the end of the
  // message, a zone being measured before it is parsed.
  it("summons a static view with no data, the line consumed", () => {
    const msg = lines("intro", decorator(STATIC), "", "after");
    const out = transform(msg, undefined, true, undefined, options);
    expect(out).toContain("the box is the template");
    expect(out).toContain("intro");
    expect(out).toContain("after");
    expect(out).not.toContain(DECORATOR_HINT);
  });

  it("summons one ending the message, with no line below at all", () => {
    const out = transform(lines("intro", decorator(STATIC)), undefined, true, undefined, options);
    expect(out).toContain("the box is the template");
    expect(out).not.toContain(DECORATOR_HINT);
  });

  it("summons one with prose glued below, and leaves that prose exactly where it was", () => {
    // Prose announces no payload shape, so it claims no line and there is nothing for a view spending nothing to be
    // handed. Both halves are asserted: a rule that drew the view while eating the sentence under it would be the
    // very defect this path was narrowed for.
    const out = transform(lines("intro", decorator(STATIC), "after"), undefined, true, undefined, options);
    expect(out).toContain("the box is the template");
    expect(out).toContain("after");
    expect(out).not.toContain(DECORATOR_HINT);
  });

  it("still summons NOTHING when the view spends slots it is handed nothing for", () => {
    // The other half, and the reason no arity table is needed here: prose below reaches the render as no data at all,
    // and a view reading fields refuses it. The decorator and the prose both stay on screen.
    const msg = lines("intro", decorator(ITEM), "after");
    expect(transform(msg, undefined, true, undefined, options)).toBe(msg);
  });

  it("falls back to the raw line when the view reads fields it does not get", () => {
    // item.view loops over rows: summoned bare it renders whitespace, and the hollow guard shows the line instead of a
    // blank. The blank line is what makes this the HOLLOW path rather than the unclaimed-payload one.
    const msg = lines("intro", decorator(ITEM), "", "after");
    expect(transform(msg, undefined, true, undefined, options)).toContain(decorator(ITEM));
  });
});

describe("a decorated payload", () => {
  it("renders through the named template, decorator line and furniture gone", () => {
    const out = transform(DECORATED, undefined, true, undefined, options);
    expect(out).toContain(CYAN);
    expect(out).toContain("Decorator");
    expect(out).toContain("> one line above");
    expect(out).not.toContain(DECORATOR_HINT);
    expect(out).not.toContain("|");
    expect(out).not.toContain("---");
  });

  it("keeps the message itself free of any colour marker", () => {
    // The split the carrier exists for: the transcript keeps plain markdown.
    expect(DECORATED).not.toContain("{{");
    expect(DECORATED).not.toContain(ESC);
  });

  it("renders between two paragraphs, prose untouched", () => {
    const out = transform(`before\n\n${DECORATED}\nafter\n`, undefined, true, undefined, options);
    expect(out).toContain("before");
    expect(out).toContain("after");
    expect(out).not.toContain("|");
  });

  it("honours a bold span the message authored, and adds none elsewhere", () => {
    const out = transform(decorated(decorator(ITEM), "| a | so **very** bold |"), undefined, true, undefined, options);
    expect(out).toContain(`${BOLD}very`);
    expect(out).not.toContain("*");
  });

  it("sends the star a bold pass left behind to the screen as the lookalike, never raw", () => {
    // The near-miss twice over: a single pair is EMPHASIS the engine does not honour, and a run never closed is not
    // bold at all. Both used to reach the host as literal stars, and the host pairs those across the drawn table's own
    // lines: one stray star slanted a column of labels and pulled every row that lost its pair.
    const out = transform(
      decorated(decorator(ITEM), "| a | des *simples* et un **jamais fermé |"),
      undefined,
      true,
      undefined,
      options
    );
    expect(out).not.toContain("*");
    expect(out.replace(ANSI_RE, "")).toContain(`${INERT_STAR}simples${INERT_STAR}`);
    expect(out.replace(ANSI_RE, "")).toContain(`${INERT_STAR}${INERT_STAR}jamais fermé`);
  });

  it("honours the `**` it derives, and nothing the cell wrote as markup itself", () => {
    // Both live in one string by the time the template sees them, so the order in cell() is the whole guarantee:
    // neutralise, then style.
    const written = `${tagMark("fail")}not${tagMark("/")}`;
    const out = transform(
      decorated(decorator(ITEM), `| a | **real** and ${written} |`),
      undefined,
      true,
      undefined,
      options
    );
    expect(out).toContain(`${BOLD}real`);
    expect(out.replace(ANSI_RE, "")).toContain(written);
    expect(out).not.toContain(RED); // the tag never opened its colour
    expect(hasControlMark(out)).toBe(false);
  });

  it("renders a cell holding an escaped pipe, pipe on screen", () => {
    const out = transform(decorated(decorator(ITEM), "| a\\|b | c |"), undefined, true, undefined, options);
    expect(out.replace(ANSI_RE, "")).toContain("a|b > c");
  });

  it("renders continuation rows one per line, label blank but aligned", () => {
    const msg = decorated(decorator(ITEM), "| key-name | one |", "| | two |");
    const shown = transform(msg, undefined, true, undefined, options).replace(ANSI_RE, "").split("\n");
    const one = shown.find((l) => l.endsWith("> one"));
    const two = shown.find((l) => l.endsWith("> two"));
    expect(one).toBeDefined();
    expect(two).toBeDefined();
    // The alignment must survive a label WIDER than one column: the blank cell pads to the label's width, not to a
    // single space.
    expect(one!.indexOf(">")).toBeGreaterThan("key-name".length);
    expect(two!.indexOf(">")).toBe(one!.indexOf(">"));
  });

  it("caps the label column at a third of the width, and FOLDS what does not fit", () => {
    const long = "an unreasonably long label that would eat the row";
    const msg = decorated(decorator(ITEM), `| ${long} | ${WIDE_TAIL} |`);
    const plain = transform(msg, undefined, true, undefined, options).replace(ANSI_RE, "");
    const rows = labelRows(plain);
    expect(rows.length).toBeGreaterThan(1);
    // Exactly the cap: a column clamped tighter would be a regression too. The separator is furniture and belongs to
    // the first row alone, so what pins the rows below is the label column they hold open.
    expect(rows[0].indexOf(SEP)).toBe(CAP);
    // The whole label, and never a character of it standing in for the rest.
    expect(labelText(rows)).toBe(long.split(" ").join(""));
    expect(plain).not.toContain("…");
    expect(rows[0]).toContain(TAIL);
  });

  it("gives a capped label the room its tail never takes", () => {
    const long = "a label longer than a third of the row";
    const plain = transform(decorated(decorator(ITEM), `| ${long} | ${TAIL} |`), undefined, true, undefined, options)
      .replace(ANSI_RE, "");
    expect(labelRows(plain)).toHaveLength(1);
    expect(plain).toContain(`${long}${SEP}${TAIL}`);
  });

  it("gives back no more than the room, so a tail that fills the row still folds the label", () => {
    const long = "a label longer than a third of the row";
    const tail = "t".repeat(WIDTH - CAP - SEP.length);
    const rows = labelRows(
      transform(decorated(decorator(ITEM), `| ${long} | ${tail} |`), undefined, true, undefined, options).replace(ANSI_RE, "")
    );
    expect(rows.length).toBeGreaterThan(1);
    expect(rows[0].indexOf(SEP)).toBe(CAP);
  });

  it("folds a capped bold label without leaking markup or leaving the style open", () => {
    const msg = decorated(decorator(ITEM), `| aaaaaaaaaaaaaaaaa**bold and more** | ${WIDE_TAIL} |`);
    const out = transform(msg, undefined, true, undefined, options);
    expect(out).not.toContain("{{");
    expect(out).not.toContain("*");
    const plain = out.replace(ANSI_RE, "");
    const rows = labelRows(plain);
    expect(rows.length).toBeGreaterThan(1);
    expect(rows[0].indexOf(SEP)).toBe(CAP);
    expect(labelText(rows)).toBe("aaaaaaaaaaaaaaaaaboldandmore");
    expect(rows[0]).toContain(TAIL);
    // The fold lands inside the bold span: its style must be CLOSED before the template's own separator, and the
    // LABEL's colour come back with it, or the rest of the row prints plain.
    const cell = out.split("\n").find((l) => l.includes(SEP));
    expect(cell!.indexOf(RESET)).toBeLessThan(cell!.indexOf(SEP));
    expect(cell).toContain(`${RESET}${CYAN}`);
  });

  it("hands a styled CELL its own colour back after a bold span, mid-label", () => {
    const out = transform(
      decorated(decorator(ITEM), "| so **very** bold | tail |"),
      undefined,
      true,
      undefined,
      options
    );
    expect(out).toContain(`${BOLD}very${RESET}${CYAN}`);
  });

  it("resumes the BOLD span after a code span nested in it, and the cell after both", () => {
    // Two frames nest in one cell: the inner resume owes the line its bold back, the outer the cell's colour, and
    // popping one entry would have handed the first of those the code colour instead.
    const out = transform(
      decorated(decorator(ITEM), "| so **very `fast` here** bold | tail |"),
      undefined,
      true,
      undefined,
      options
    );
    expect(out).toContain(`${RESET}${CYAN}${BOLD} here`);
    // The label is capped, so what follows the word is the fold and not the rest of the row.
    expect(out).toContain(`here${RESET}${CYAN}`);
  });
});

describe("a table wider than two columns", () => {
  const plainly = (...rows: string[]): string =>
    transform(lines(decorator(WIDE), ...rows), undefined, true, undefined, options).replace(
      ANSI_RE,
      ""
    );
  /** Header, delimiter and one data row of `n` cells, the payload as an author types it. */
  const table = (n: number): string[] => [
    pipeRow(n, () => ""),
    pipeRow(n, () => "---"),
    pipeRow(n, (i) => `c${i + 1}`),
  ];
  /** The cells of that row as they read once drawn, side by side. */
  const shown = (n: number): string =>
    Array.from({ length: n }, (_, i) => `c${i + 1}`).join(SEP);

  it("hands every arity from two to four to the template, in the order the row wrote them", () => {
    for (let n = MIN_COLUMNS; n <= MAX_COLUMNS; n++) {
      expect(plainly(...table(n))).toContain(shown(n));
    }
  });

  it("anchors the two ENDS, so a wider table renames no column a narrow template reads", () => {
    // The first cell is `label` and the last is `content` at every width: the fixture's own line is written against
    // those two names, and a three-column row still lands the LAST cell in the last slot rather than in a middle one.
    expect(plainly(...table(MIN_COLUMNS + 1))).toContain(`c1${SEP}c2${SEP}c3`);
    expect(plainly(...table(MIN_COLUMNS + 1))).not.toContain(`c1${SEP}c3`);
  });

  it("drops a column NO row carries, and the separator written just before it", () => {
    // The narrow table under the widest template: two of its four slots are hollow, so what is left is exactly the
    // two-column render, with no orphaned bar and no blank cell held open.
    expect(plainly(...table(MIN_COLUMNS))).toContain(`c1${SEP}c2\n`);
  });

  it("keeps the label's own colour closed when the column after it is hollow", () => {
    // The closer sits at the head of the dropped run, and it belongs to the column BEFORE: dropping it with the rest
    // would paint the whole line in the label's tone.
    const out = transform(
      lines(decorator(WIDE), ...table(MIN_COLUMNS)),
      undefined,
      true,
      undefined,
      options
    );
    expect(out).toContain(`${CYAN}c1${RESET}`);
  });

  it("hands the HEADER row to the template when it says something, and drops it when it does not", () => {
    // The header used to be read for its column count and thrown away, so `| Largeur | Verdict |` reached no screen.
    // Kept the moment one cell holds a word, absent when they are all blank.
    const head = "| Largeur | Verdict |";
    const row = "| 4 | tient |";
    const drawn = plainly(head, pipeRow(MIN_COLUMNS, () => "---"), row).split("\n");
    expect(drawn[0]).toBe(`Largeur${SEP}Verdict`);
    expect(drawn[1].trimEnd()).toBe(`4${" ".repeat("Largeur".length - 1)}${SEP}tient`);
    // And the blank header draws nothing at all, the list starting at its first row.
    const bare = plainly(pipeRow(MIN_COLUMNS, () => ""), pipeRow(MIN_COLUMNS, () => "---"), row);
    expect(bare.split("\n")[0]).toBe(`4${SEP}tient`);
  });

  it("refuses a RAGGED table whole, rather than guessing which column a cell lost", () => {
    const ragged = [...table(MIN_COLUMNS + 1), pipeRow(MIN_COLUMNS, (i) => `d${i + 1}`)];
    const msg = lines(decorator(WIDE), ...ragged);
    expect(transform(msg, undefined, true, undefined, options)).toBe(msg);
  });

  it("TAKES a row a cell long, rejoining the surplus into the last column", () => {
    // The opposite case of the one above, and the common one: an unescaped pipe in prose. Nothing is absent, so
    // rejoining loses no character, where refusing printed the whole block raw at a reader who wrote none of it.
    expect(plainly(...table(MIN_COLUMNS), "| c1 | avant | apres |")).toContain(
      `c1${SEP}avant | apres`
    );
  });

  it("rejoins EVERY surplus a row carries, and only ever into the last column", () => {
    expect(
      plainly(...table(MIN_COLUMNS + 1), "| c1 | c2 | un | deux | trois |")
    ).toContain(`c1${SEP}c2${SEP}un | deux | trois`);
  });

  it("refuses a delimiter of a different width than the header it sits under", () => {
    const msg = lines(
      decorator(WIDE),
      pipeRow(MIN_COLUMNS + 1, () => ""),
      pipeRow(MIN_COLUMNS, () => "---"),
      pipeRow(MIN_COLUMNS + 1, (i) => `c${i + 1}`)
    );
    expect(transform(msg, undefined, true, undefined, options)).toBe(msg);
  });
});

describe("a table wider than four columns", () => {
  const ARITY = MAX_COLUMNS + 2;
  const plainly = (...rows: string[]): string[] =>
    transform(lines(decorator(ITEM), ...rows), undefined, true, undefined, options)
      .replace(ANSI_RE, "")
      .split("\n")
      .map((l) => l.trimEnd());
  const head = pipeRow(ARITY, (i) => `h${i + 1}`);
  const delim = pipeRow(ARITY, () => "---");
  const row = pipeRow(ARITY, (i) => `c${i + 1}`);
  /** Cell `i` as its folded line reads, named by the header above it. */
  const folded = (i: number): string => `h${i + 1}${FOLD_SEP}c${i + 1}`;
  const drawn = (lines: string[]): string[] => lines.filter((l) => l.includes(SEP));

  it("folds each row into an entry, one line per cell past the label, named by its header", () => {
    const out = drawn(plainly(head, delim, row));
    expect(out[0]).toBe(`c1${SEP}${folded(1)}`);
    for (let i = 2; i < ARITY; i++) expect(out[i - 1]).toContain(folded(i));
    expect(out).toHaveLength(ARITY - 1);
  });

  /** The same table under a view declaring every column, at the width asked for. */
  const underWide = (width: number, ...rows: string[]): string[] =>
    transform(lines(decorator(WIDE), ...rows), undefined, true, undefined, { ...options, width })
      .replace(ANSI_RE, "")
      .split("\n")
      .map((l) => l.trimEnd());
  const sideBySide = Array.from({ length: ARITY }, (_, i) => `c${i + 1}`).join(SEP);

  it("draws it side by side when the view declares every column and the row fits", () => {
    expect(underWide(WIDTH, head, delim, row)).toContain(sideBySide);
  });

  it("folds it when the row does not fit, the view declaring every column all the same", () => {
    const long = pipeRow(ARITY, (i) => `c${i + 1} ${"mot ".repeat(WIDTH / ARITY)}`.trim());
    const out = underWide(WIDTH, head, delim, long);
    expect(out.join("\n")).toContain(`h2${FOLD_SEP}c2`);
    // The head keeps the label column alone, padded to the widest label.
    expect(out[0].startsWith("h1")).toBe(true);
    expect(out[0].endsWith(SEP.trimEnd())).toBe(true);
  });

  it("folds a table wider than any column the view declares, however much room there is", () => {
    const past = MIDDLE_FIELDS.length + MIN_COLUMNS + 1;
    const out = underWide(WIDTH, ...wideTable(past)).join("\n");
    expect(out).toContain(`h${past}${FOLD_SEP}${past}`);
  });

  it("starts folding one column past the ceiling, never at it", () => {
    expect(plainly(...wideTable(MAX_COLUMNS)).join("\n")).not.toContain(FOLD_SEP);
    expect(plainly(...wideTable(MAX_COLUMNS + 1)).join("\n")).toContain(`h2${FOLD_SEP}2`);
  });

  it("skips an empty cell rather than drawing a name with nothing beside it", () => {
    const holed = pipeRow(ARITY, (i) => (i === 2 ? "" : `c${i + 1}`));
    const out = plainly(head, delim, holed).join("\n");
    expect(out).not.toContain(`h3${FOLD_SEP}`);
    expect(out).toContain(folded(3));
  });

  it("draws the value alone under a blank header, there being no name to give it", () => {
    const out = plainly(pipeRow(ARITY, () => ""), delim, row).join("\n");
    expect(out).not.toContain(FOLD_SEP);
    expect(out).toContain(`c1${SEP}c2`);
  });

  it("still refuses a RAGGED wide table whole", () => {
    const msg = lines(decorator(ITEM), head, delim, pipeRow(ARITY - 1, (i) => `c${i + 1}`));
    expect(transform(msg, undefined, true, undefined, options)).toBe(msg);
  });

  it("still refuses a delimiter of a different width than its wide header", () => {
    const msg = lines(decorator(ITEM), head, pipeRow(ARITY - 1, () => "---"), row);
    expect(transform(msg, undefined, true, undefined, options)).toBe(msg);
  });
});

// What lets a load-bearing view move onto the decorator without one byte of its template changing: the same table that
// draws as rows ALSO reaches a sectioned template as the fields a fenced block would have written.
describe("a two-column table as named fields", () => {
  const draw = (...rows: string[]): string =>
    transform(
      lines(decorator(NAMED), EMPTY_HEADER, DELIM, ...rows),
      undefined,
      true,
      undefined,
      options
    ).replace(ANSI_RE, "");

  it("names a scalar from the first cell and fills it from the second", () => {
    expect(draw(`| ${HEADLINE} | it shipped |`)).toContain("it shipped");
  });

  it("builds a LIST from item cells, a continuation row appending to it", () => {
    const out = draw(`| ${HEADLINE} | it shipped |`, `| ${NOTES} | - one |`, "| | - two |");
    expect(out).toContain(inertListOpeners("- one"));
    expect(out).toContain(inertListOpeners("- two"));
  });

  it("still hands `rows` over untouched, which is what keeps every existing view drawing", () => {
    // The same payload through the view that loops over rows: the derived fields are written UNDER them, so this
    // renders exactly what it always rendered.
    const rows = ["| Status | green |"];
    const asRows = transform(
      lines(decorator(ITEM), EMPTY_HEADER, DELIM, ...rows),
      undefined,
      true,
      undefined,
      options
    );
    expect(asRows.replace(ANSI_RE, "")).toContain(`Status${SEP}green`);
  });

  it("reads NO other arity: a three-column table is rows and nothing else", () => {
    // Nothing derived, so the sectioned view is handed a payload it reads no field of, and the whole zone comes back
    // as the author wrote it.
    const msg = lines(
      decorator(NAMED),
      pipeRow(MIN_COLUMNS + 1, () => ""),
      pipeRow(MIN_COLUMNS + 1, () => "---"),
      `| ${HEADLINE} | mid | it shipped |`
    );
    expect(transform(msg, undefined, true, undefined, options)).toBe(msg);
  });

  it("takes a value carrying an unescaped pipe, the surplus rejoining its own field", () => {
    // A sentence with a bar in it is ordinary prose, and refusing it would print the whole zone raw for a character no
    // author thinks to escape.
    expect(draw(`| ${HEADLINE} | shipped | at last |`)).toContain("shipped | at last");
  });
});

describe("the host, on a decorated zone", () => {
  const FAILED = "the view did not render";
  const strict = (view: string): DisplayHost => ({ strict: { view, failedLine: FAILED } });

  it("injects into it, for state the model never wrote", () => {
    const INJECTED = "injected_deco";
    write(second, viewFile(INJECTED), "${said} / ${elapsed}\n");
    const out = transform(
      decorated(decorator(INJECTED), "| said | x |"),
      { inject: () => ({ elapsed: "3s" }) },
      true,
      undefined,
      options
    );
    expect(out.replace(ANSI_RE, "")).toContain("x / 3s");
  });

  it("hands it the PARSED zone, in the grammar a fenced block hands over", () => {
    const seen: Record<string, unknown>[] = [];
    const host: DisplayHost = {
      inject: (_view, data) => {
        seen.push(data);
        return undefined;
      },
    };
    transform(
      decorated(decorator(NAMED), `| ${HEADLINE} | it shipped |`, `| ${NOTES} | - one |`),
      host,
      true,
      undefined,
      options
    );
    expect(seen).toHaveLength(1);
    expect(seen[0][HEADLINE]).toBe("it shipped");
    expect(seen[0][NOTES]).toEqual(["one"]);
  });

  it("shows the strict view's own line instead of the raw zone, decorator included", () => {
    const out = transform(
      decorated(decorator(REFUSES), KV_ROW),
      strict(REFUSES),
      true,
      undefined,
      options
    );
    expect(out.replace(ANSI_RE, "")).toContain(FAILED);
    expect(out).not.toContain(DECORATOR_HINT);
    expect(out).not.toContain("|");
  });

  it("shows it for a REFUSED payload too, and says so in the outcome", () => {
    const seen: (boolean | string | null)[] = [];
    const host: DisplayHost = {
      ...strict(REFUSES),
      onRendered: (ok, error) => seen.push(ok, error),
    };
    // A ragged table: one header cell where two is the floor, so the shape announces itself and refuses.
    const msg = lines(decorator(REFUSES), "| ragged |", "| --- |", "| x |");
    const out = transform(msg, host, true, undefined, options);
    expect(out.replace(ANSI_RE, "")).toContain(FAILED);
    expect(out).not.toContain(DECORATOR_HINT);
    expect(out).not.toContain("|");
    expect(seen[0]).toBe(false);
    expect(String(seen[1])).toContain("refused");
  });

  it("shows it where the render comes back HOLLOW, every field blank", () => {
    const seen: (boolean | string | null)[] = [];
    const host: DisplayHost = {
      ...strict(HOLLOW),
      onRendered: (ok, error) => seen.push(ok, error),
    };
    const out = transform(
      decorated(decorator(HOLLOW), "| said |  |"),
      host,
      true,
      undefined,
      options
    );
    expect(out.replace(ANSI_RE, "")).toContain(FAILED);
    expect(out).not.toContain("|");
    expect(seen[0]).toBe(false);
    expect(String(seen[1])).toContain("hollow");
  });

  it("hands inject the bytes the author typed, no mark and no tag of the render in them", () => {
    const seen: Record<string, unknown>[] = [];
    // A brace is what the render's neutralising guards, and a bold span is what it STYLES: the host reads data, not a
    // screen, so it must see neither the guard mark nor the emphasis rewritten into engine markup.
    const braced = "a **bold** {brace} the render styles, never the host";
    transform(
      decorated(decorator(NAMED), `| ${HEADLINE} | ${braced} |`),
      {
        inject: (_view, data) => {
          seen.push(data);
          return undefined;
        },
      },
      true,
      undefined,
      options
    );
    expect(seen[0][HEADLINE]).toBe(braced);
    expect(hasControlMark(String(seen[0][HEADLINE]))).toBe(false);
  });

  it("claims only the lines its shape owns on a refusal, and what the run swallowed still draws", () => {
    const seen: (boolean | string | null)[] = [];
    const host: DisplayHost = {
      ...strict(REFUSES),
      onRendered: (ok, error) => seen.push(ok, error),
    };
    // A quote run holds every non-blank line, so it swallows the neighbouring zone and the prose: both must survive
    // the strict replacement, or the failedLine deletes content that was never the zone's.
    const msg = lines(decorator(REFUSES), "> a quote", decorator(STATIC), "tail prose");
    const out = transform(msg, host, true, undefined, options);
    expect(out.replace(ANSI_RE, "")).toContain(FAILED);
    expect(out.replace(ANSI_RE, "")).toContain("the box is the template");
    expect(out).toContain("tail prose");
    expect(out).not.toContain("> a quote");
    expect(seen[0]).toBe(false);
  });

  it("hands inject a COPY: an edit the host makes redraws nothing", () => {
    const msg = decorated(decorator(NAMED), `| ${HEADLINE} | it shipped |`);
    const untouched = transform(msg, undefined, true, undefined, options);
    const tamper: DisplayHost = {
      inject: (_view, data) => {
        (data[FIELD_ROWS] as Record<string, string>[])[0][FIELD_CONTENT] = "TAMPERED";
        return undefined;
      },
    };
    expect(transform(msg, tamper, true, undefined, options)).toBe(untouched);
  });

  it("leaves every OTHER view failing open to its raw zone", () => {
    const msg = decorated(decorator(REFUSES), KV_ROW);
    expect(transform(msg, strict("someone_else"), true, undefined, options)).toBe(msg);
  });

  it("keeps the prose around a strict zone exactly where it was", () => {
    const out = transform(
      lines("intro", ...decorated(decorator(REFUSES), KV_ROW).split("\n"), "after"),
      strict(REFUSES),
      true,
      undefined,
      options
    );
    expect(out).toContain("intro");
    expect(out).toContain("after");
  });
});

describe("the type", () => {

  it("picks the typed form, and the same payload renders differently under two types", () => {
    const plain = transform(decorated(decorator(ITEM), KV_ROW), undefined, true, undefined, options);
    const alert = transform(decorated(decorator(ITEM, ALERT), KV_ROW), undefined, true, undefined, options);
    expect(alert.replace(ANSI_RE, "")).toContain("!! k v");
    expect(alert).not.toBe(plain);
  });

  it("resolves the typed file through the ordered path, first hit wins", () => {
    const out = transform(decorated(decorator(ITEM, LOUD), KV_ROW), undefined, true, undefined, options);
    expect(out).toContain("A[k|v]");
    expect(out).not.toContain("B[");
  });

  it("lets an earlier dir's default beat a later dir's typed form: path order outranks specificity", () => {
    write(first, viewFile(SHADE), rowsView("D[${label}|${content}]"));
    const type = "warning";
    write(second, viewFile(SHADE, type), rowsView("T[${label}|${content}]"));
    const out = transform(decorated(decorator(SHADE, type), KV_ROW), undefined, true, undefined, options);
    expect(out).toContain("D[k|v]");
    expect(out).not.toContain("T[");
  });

  it("falls back to the default form on a type the template does not know", () => {
    const out = transform(decorated(decorator(ITEM, "sarcastic"), KV_ROW), undefined, true, undefined, options);
    expect(out).toContain(CYAN);
    expect(out.replace(ANSI_RE, "")).toContain(KV_SHOWN);
  });
});

// The promise of the tone slot, and the reason it exists: ONE template file renders in any colour a carrier names, so a
// second colour never costs a second copy of a view.
describe("the tone", () => {
  const render = (deco: string): string =>
    transform(decorated(deco, KV_ROW), undefined, true, undefined, options);

  it("dresses one template in the class the decorator sticks on, text untouched", () => {
    const neutral = render(decorator(TONED));
    const warned = render(dressed(TONED, "tone:warn"));
    expect(warned).toContain(YELLOW);
    expect(neutral).toContain(CYAN);
    expect(neutral).not.toContain(YELLOW);
    // The SAME template, and the same screen but for its colours: what a typed copy of the file was the only way to get
    // before the slot existed.
    expect(warned.replace(ANSI_RE, "")).toBe(neutral.replace(ANSI_RE, ""));
  });

  it("colours from the KIND alone, with no typed file anywhere on the path", () => {
    expect(render(decorator(TONED, "warning"))).toContain(YELLOW);
    expect(render(decorator(TONED, "error"))).toContain(RED);
    expect(render(decorator(TONED, "success"))).toContain(GREEN);
  });

  it("lets the tone outrank the kind: the look is the more explicit word", () => {
    const out = render(dressed(TONED, "type:success", "tone:fail"));
    expect(out).toContain(RED);
    expect(out).not.toContain(GREEN);
  });

  it("holds the template's @tone default, and lets a carrier outrank it", () => {
    expect(render(decorator(DEFAULTED))).toContain(GOLD);
    const warned = render(dressed(DEFAULTED, "tone:warn"));
    expect(warned).toContain(YELLOW);
    expect(warned).not.toContain(GOLD);
  });

  it("falls through a class the palette does not know, down to the neutral", () => {
    const out = render(dressed(TONED, "tone:chartreuse"));
    expect(out).toContain(CYAN);
    expect(out.replace(ANSI_RE, "")).toContain(KV_SHOWN);
  });

  it("spends the chip side, and falls back to the NEUTRAL for a class without one", () => {
    expect(render(dressed(CHIPPED, "tone:warn"))).toContain(YELLOW_CHIP);
    expect(render(dressed(CHIPPED, "tone:info"))).toContain(CYAN_CHIP);
    // A chip derives from every COLOUR, so the fallback is reached by a name carrying no pixels: `b` is a weight, and
    // there is nothing about it to measure an ink against. The template asked for a SURFACE, so it gets the pill and
    // not the weight, which drew a chip's edges around no chip.
    expect(render(dressed(CHIPPED, "tone:b"))).toContain(renderTags(tagMark("chip_bg")));
    expect(render(dressed(CHIPPED, "tone:b"))).not.toContain(WEIGHT);
  });

  it("engages with no comma at all, the separator a model actually writes", () => {
    const out = transform(
      decorated(`[view:${TONED} tone:warn]: #`, KV_ROW),
      undefined,
      true,
      undefined,
      options
    );
    expect(out).toContain(YELLOW);
    expect(out).not.toContain(DECORATOR_HINT);
  });
});

// The SECOND payload shape. A quote is what a banner is written as, because it is the shape that survives both
// degradations: still a visible block in a raw transcript, and a native alert box where the marker is understood.
describe("a decorated blockquote", () => {
  // The marker as a MODEL writes it, spelled independently of the production constant: a test sharing the spelling of
  // what it drives cannot catch a drift in it.
  const marker = (kind: string): string => `[!${kind}]`;
  /** A quote zone under a decorator, closed by the blank line the rule requires. */
  const band = (deco: string, ...body: string[]): string =>
    lines(deco, ...body.map((l) => `> ${l}`), "");
  const render = (deco: string, ...body: string[]): string =>
    transform(band(deco, ...body), undefined, true, undefined, options);
  const plain = (deco: string, ...body: string[]): string =>
    render(deco, ...body).replace(ANSI_RE, "");

  it("reaches the template as content, the marker as the kind, the line consumed", () => {
    const out = render(decorator(BANDED), marker("WARNING"), "two flaky suites");
    expect(out).toContain(YELLOW); // the KIND painted it, and no attribute said so
    expect(out.replace(ANSI_RE, "")).toContain(`[${WARNING_WORD}] two flaky suites`);
    expect(out).not.toContain(DECORATOR_HINT);
    expect(out).not.toContain(">");
  });

  it("spends the body's line breaks as ONE space in `flow`, a band being one band", () => {
    const out = plain(decorator(BANDED), marker("WARNING"), "one", "two", "three");
    expect(out).toContain("one two three");
    expect(out.trim().split("\n")).toHaveLength(1);
  });

  it("hands the SAME body to `content` line for line, which is what a quote draws", () => {
    const out = plain(decorator(QUOTING), "one", "two", "three");
    expect(out.trim().split("\n")).toEqual(["one", "two", "three"]);
  });

  it("KEEPS a blank line the author wrote between two paragraphs", () => {
    const out = plain(decorator(QUOTING), "one", "", "two");
    expect(out.trim().split("\n")).toEqual(["one", "", "two"]);
  });

  it("drops the blank lines at either END, which are spacing and not a paragraph", () => {
    const out = plain(decorator(QUOTING), "", "one", "");
    expect(out.trim().split("\n")).toEqual(["one"]);
  });

  it("spends a paragraph break as NOTHING in `flow`, never as a doubled space", () => {
    const out = plain(decorator(BANDED), marker("WARNING"), "one", "", "two");
    expect(out).toContain("one two");
  });

  it("takes the reserved entry and the template's own tone with NO marker", () => {
    const out = render(decorator(BANDED), "just a sentence");
    expect(out).toContain(GOLD);
    expect(out).not.toContain(YELLOW);
    expect(out.replace(ANSI_RE, "")).toContain(`[${NOTE_WORD}] just a sentence`);
  });

  it("gets its own colour back after a bold span, rather than losing it there", () => {
    const out = render(decorator(BANDED), "so **very** bold, and the rest");
    // The band opens GOLD and the emphasis the message authored interrupts it. Closing that span on a reset left every
    // character after it plain, and the view has no idea where a `**` will land.
    expect(out).toContain(`${BOLD}very${RESET}${GOLD}`);
    expect(hasControlMark(out)).toBe(false);
  });

  it("echoes a kind the table never heard of, and keeps the template's tone", () => {
    const out = render(decorator(BANDED), marker("DEPLOY"), "shipped");
    expect(out.replace(ANSI_RE, "")).toContain("[DEPLOY] shipped");
    expect(out).toContain(GOLD);
  });

  it("lets tone: dress an unknown kind, the look being the more explicit word", () => {
    const out = render(dressed(BANDED, "tone:success"), marker("DEPLOY"), "shipped");
    expect(out).toContain(GREEN);
    expect(out.replace(ANSI_RE, "")).toContain("[DEPLOY]");
  });

  it("lets the MARKER beat a type: attribute, and load no typed file for either", () => {
    // The precedence is not a branch anywhere: the carrier leaves dressing.type unset when the payload named a kind.
    // The typed file on the earlier dir proves the second half: a marker names a kind, never a file.
    const out = render(decorator(BANDED, "error"), marker("WARNING"), "body");
    expect(out).toContain(YELLOW);
    expect(out).not.toContain(RED);
    expect(out).not.toContain("TYPED FILE");
  });

  it("still lets a type: attribute through when the quote names no kind at all", () => {
    // Nothing about the second payload shape retires the attribute: with no marker it behaves exactly as it does over a
    // table, typed file included.
    const out = render(decorator(BANDED, "warning"), "body");
    expect(out).toContain("TYPED FILE");
  });
});

// The seam this engine holds: message text becoming a scope value. A quote's body is message text in exactly the way a
// cell is, and it gets the same treatment because it runs through the same function.
describe("a blockquote body, neutralised", () => {
  const render = (...body: string[]): string =>
    transform(
      lines(decorator(BANDED), ...body.map((l) => `> ${l}`), ""),
      undefined,
      true,
      undefined,
      options
    );

  it("prints a tag the message wrote as TEXT, opening no colour and closing none", () => {
    const written = `${tagMark("fail")}not${tagMark("/")}`;
    const out = render(`a band ${written} can claim`);
    expect(out.replace(ANSI_RE, "")).toContain(written);
    expect(out).not.toContain(RED); // the tag never opened its colour
    expect(out).toContain(GOLD); // and the band kept the one it meant to hold
    expect(hasControlMark(out)).toBe(false);
  });

  it("honours a bold span the message authored, exactly as a table cell does", () => {
    const out = render("so **very** bold");
    expect(out).toContain(`${BOLD}very`);
    expect(out).not.toContain("*");
  });
});

// Every matcher here is built so a malformed line falls through to the BODY. A near-miss that VANISHED would be
// indistinguishable from a matcher that swallows, which is why each of the four has its own case.
describe("a marker that is not one", () => {
  const opening = (near: string): string =>
    transform(
      lines(decorator(BANDED), `> ${near}`, "> and the rest", ""),
      undefined,
      true,
      undefined,
      options
    ).replace(ANSI_RE, "");

  const NEAR_MISSES = ["[!📦 VERSION]", "[! WARNING]", "[!warning]", "[!TWO WORDS]"];

  it.each(NEAR_MISSES)("prints %s inside the band as content, not as a kind", (near) => {
    const out = opening(near);
    expect(out).toContain(near);
    expect(out).toContain(`[${NOTE_WORD}] ${near} and the rest`);
  });
});

describe("what the carrier must NOT touch", () => {
  it("leaves an undecorated table byte-identical, whatever its rows or columns", () => {
    for (const table of [
      lines("| left | right |", DELIM, "| value | **bold** |"),
      lines(...TOO_WIDE),
      lines("| l | r |", DELIM, "| 1 | 2 |", "| 3 | 4 |"),
    ]) {
      expect(transform(table, undefined, true, undefined, options)).toBe(table);
    }
  });

  it("never engages on @{Name='x'}, the PowerShell shape the token guards against", () => {
    expect(slice("", "@{Name='x'} and @{$ref} stay text\n", undefined, true, undefined, options)).toBeNull();
  });

  it("treats an unknown attribute as text, not as the token", () => {
    const msg = lines("[view:item, junk:x]: #", EMPTY_HEADER, DELIM, KV_ROW);
    expect(transform(msg, undefined, true, undefined, options)).toBe(msg);
  });

  it("treats a link that only looks like the token as text", () => {
    for (const deco of ["[view:item]", "[view:item]: #top", "[view:item](#)", "[view:item]:#"]) {
      const msg = decorated(deco, KV_ROW);
      expect(transform(msg, undefined, true, undefined, options)).toBe(msg);
    }
  });
});

describe("the spelling", () => {
  const draw = (msg: string): string => transform(msg, undefined, true, undefined, options);

  it("is a line markdown prints as nothing, so a raw screen shows the payload alone", () => {
    const tokens = marked.lexer(decorated(dressed("item", "tone:warn"), KV_ROW));
    expect(tokens.map((t) => t.type)).toEqual(["table"]);
  });

  it("still reads the 2.x spelling, drawn exactly as the taught one", () => {
    const out = draw(decorated(legacy("item", "tone:warn"), KV_ROW));
    expect(out).toBe(draw(decorated(dressed("item", "tone:warn"), KV_ROW)));
    expect(out).not.toContain(LEGACY_DECORATOR_HINT);
  });

  it("draws a decorator glued under prose, where markdown would have shown it", () => {
    const out = draw(lines("prose", decorator("item"), EMPTY_HEADER, DELIM, KV_ROW));
    expect(out.replace(ANSI_RE, "")).toContain(KV_SHOWN);
    expect(out).not.toContain(DECORATOR_HINT);
  });
});

describe("fail-open, decorator line included", () => {
  const raw = (msg: string): string => transform(msg, undefined, true, undefined, options);

  it("shows the raw zone on an unknown template name", () => {
    const msg = decorated(decorator("nosuch"), KV_ROW);
    expect(raw(msg)).toBe(msg);
  });

  it("shows the raw zone when the template exists but reads none of the rows", () => {
    // A template reading `left` and `right` where a table hands it `rows`: nothing it draws can come from the payload.
    // Caught on the NAMES, in render.ts, because a template with furniture would print regardless.
    write(second, viewFile(STALE), lines(`${FIELDS} left right`, "${left}  ${right}"));
    const msg = decorated(decorator(STALE), KV_ROW);
    expect(raw(msg)).toBe(msg);
  });

  it("shows the raw zone when every field it DOES read arrived blank", () => {
    // The last reading, and the only one the output can answer: the names line up, the data arrived, and the screen
    // still gets nothing. A blank line where content stood is the same lie as an empty skeleton.
    const BLANKS = "blanks";
    write(second, viewFile(BLANKS), rowsView("${label}${content}"));
    const msg = decorated(decorator(BLANKS), "| | |");
    expect(raw(msg)).toBe(msg);
  });

  it("shows the raw zone on a malformed payload", () => {
    for (const msg of [
      lines(decorator(ITEM), pipeRow(1, () => "x"), pipeRow(1, () => "---"), pipeRow(1, () => "y")), // one column
      lines(decorator(ITEM), EMPTY_HEADER, DELIM), // no data row
      lines(decorator(ITEM), "no table at all"), // a payload no parser here claims
    ]) {
      expect(raw(msg)).toBe(msg);
    }
  });

  it("shows the raw zone when prose sits on the line directly under a quote", () => {
    // A zone is the run of non-blank lines under the decorator, so the paragraph joins the quote, no parser claims the
    // mixture, and every line the author wrote stays on screen.
    const msg = lines(decorator(BANDED), "> [!WARNING]", "> a band", "glued prose");
    expect(raw(msg)).toBe(msg);
  });

  it("shows it for a quote glued to a TABLE below it, the other way round too", () => {
    const msg = lines(decorator(BANDED), "> a band", EMPTY_HEADER, DELIM, KV_ROW);
    expect(raw(msg)).toBe(msg);
  });
});

// Pinned as a test rather than as code, and it passes on day one: that IS the point. The next person reaching for the
// wrapper here has to delete an assertion that says why.
describe("a band wider than the render", () => {
  it("comes out on one line, unwrapped and untruncated, measured by nothing", () => {
    // A body line outside a box never reaches wrapLine (called from box.ts and aside.ts alone), so the TERMINAL breaks
    // a long band: the chip stays open across the break and the closing cap lands on the last row.
    const long = "mot ".repeat(WIDTH).trim();
    const out = transform(
      lines(decorator(BANDED), `> [!WARNING]`, `> ${long}`, ""),
      undefined,
      true,
      undefined,
      options
    ).replace(ANSI_RE, "");
    expect(out.trim().split("\n")).toHaveLength(1);
    expect(out).toContain(long);
    expect(out).not.toContain("…");
    expect(out.trim().length).toBeGreaterThan(WIDTH);
  });
});

describe("a decorator inside a code fence", () => {
  // Documentation about this package is made of working examples, and running one is what the fence used to be unable
  // to prevent: nothing here has an escape of its own.
  const raw = (msg: string): string => transform(msg, undefined, true, undefined, options);

  it("renders nothing, and the fence survives byte for byte", () => {
    const msg = lines("shown below:", FENCE, decorator(ITEM), EMPTY_HEADER, DELIM, KV_ROW, FENCE);
    expect(raw(msg)).toBe(msg);
  });

  it("renders nothing for a payload-less one either, which would summon a view", () => {
    const msg = lines(FENCE, decorator(STATIC), FENCE);
    expect(raw(msg)).toBe(msg);
    expect(raw(msg)).not.toContain("the box is the template");
  });

  it("still renders the one OUTSIDE, in the same message", () => {
    const msg = lines(FENCE, decorator(STATIC), FENCE, "", decorator(STATIC), "");
    const out = raw(msg);
    expect(out).toContain("the box is the template");
    // The quoted one is still there, whole, and only it.
    expect(out.split(DECORATOR_HINT)).toHaveLength(2);
  });

  it("anchors no withholding while a fenced example streams", () => {
    // The cut reads the same fences the render does, or a quoted example at the tail of a message blanks everything
    // under it until the fence closes. Null is that reading said whole: nothing anchored, nothing withheld, the host
    // draws its own delta. Any DEFINED answer here would be a cut.
    const before = lines("intro", FENCE, decorator(ITEM), "");
    expect(slice("", before, undefined, false, undefined, options)).toBeNull();
  });
});

describe("streaming", () => {
  // The hook edge below consults the MACHINE's engine register, and cuts both ways: a real engine installed here would
  // stand this test down and make a green run mean nothing, and its own claim would land in that register from source,
  // declaring these fixture names to every engine on the machine. Pointed at an empty one of its own.
  const peerHome = fs.mkdtempSync(path.join(os.tmpdir(), `${SCRATCH_DIR}-deco-peers-`));
  beforeEach(() => vi.stubEnv("TMPDIR", peerHome));
  afterEach(() => vi.unstubAllEnvs());

  it("withholds the zone until its end is known, on an in-order stream", () => {
    const chunks = ["intro", decorator(ITEM), EMPTY_HEADER, DELIM, "| k | **v** |", "after"].map(
      (l) => `${l}\n`
    );
    let prev = "";
    let screen = "";
    chunks.forEach((delta, i) => {
      const display = slice(prev, delta, undefined, i === chunks.length - 1, undefined, options);
      prev += delta;
      screen += display === null ? delta : display;
    });
    expect(screen).toContain("intro");
    expect(screen).toContain("after");
    expect(screen).toContain(`${BOLD}v`);
    expect(screen).not.toContain("|");
    expect(screen).not.toContain(DECORATOR_HINT);
  });

  it("withholds through handleMessageDisplay, out-of-order flushes included", async () => {
    const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), `${SCRATCH_DIR}-deco-state-`));
    const opts = { ...options, stateDir };
    const id = `deco-stream-${process.pid}`;
    const payload = (index: number, delta: string, final = false): Record<string, unknown> => ({
      message_id: id,
      index,
      delta,
      final,
    });
    const outs: string[] = [];
    const shown = (envelope: string | null): string =>
      envelope === null
        ? ""
        : (JSON.parse(envelope) as { hookSpecificOutput: { displayContent: string } })
            .hookSpecificOutput.displayContent;

    outs.push(shown(await handleMessageDisplay(payload(0, lines("intro", decorator(ITEM), EMPTY_HEADER)), undefined, opts)));
    // The flush carrying the table's body lands LATE, while the final is waiting.
    setTimeout(() => {
      void handleMessageDisplay(payload(1, lines(DELIM, KV_ROW)), undefined, opts);
    }, 30);
    outs.push(shown(await handleMessageDisplay(payload(2, lines("after"), true), undefined, opts)));

    for (const out of outs) {
      expect(out).not.toContain(DECORATOR_HINT);
      expect(out).not.toContain("---");
    }
    const screen = outs.join("");
    expect(screen).toContain("intro");
    expect(screen.replace(ANSI_RE, "")).toContain(KV_SHOWN);
    expect(screen).toContain("after");
  });

  it("holds back a decorator line whose payload has not even started", () => {
    expect(cutStreamingDecorated(lines("prose", decorator(ITEM)))).toBe(lines("prose"));
    expect(cutStreamingDecorated(lines(decorator(ITEM), EMPTY_HEADER))).toBe("");
  });

  it("holds NOTHING back on a view it cannot RESOLVE: not its zone, so the run streams as prose", () => {
    const streaming = lines("prose", decorator(ITEM), "| a | b |");
    expect(cutStreamingDecorated(streaming, () => false)).toBe(streaming);
    // The same text under a predicate that says yes: the withholding this file always did.
    expect(cutStreamingDecorated(streaming, () => true)).toBe(lines("prose"));
  });

  it("holds a QUOTE zone back until its blank line arrives, not until a pipe does", () => {
    // The cut reads the run through the same table the render does. Reading a quote's run as a table's would call the
    // zone closed on its first line, and a delta already shown cannot be retracted: the caps would be drawn twice.
    expect(cutStreamingDecorated(lines(decorator(BANDED), "> [!WARNING]", "> half a b"))).toBe("");
    expect(cutStreamingDecorated(lines("prose", decorator(BANDED), "> a band"))).toBe(
      lines("prose")
    );
  });

  it("lets the quote through once the blank line closes the zone", () => {
    const closed = lines(decorator(BANDED), "> a band", "", "after");
    expect(cutStreamingDecorated(closed)).toBe(closed);
  });

  it("streams a band whole, and never twice, on an in-order stream", () => {
    const chunks = ["intro", decorator(BANDED), "> [!WARNING]", "> two flaky suites", "", "after"].map(
      (l) => `${l}\n`
    );
    let prev = "";
    let screen = "";
    chunks.forEach((delta, i) => {
      const display = slice(prev, delta, undefined, i === chunks.length - 1, undefined, options);
      prev += delta;
      screen += display === null ? delta : display;
    });
    const plain = screen.replace(ANSI_RE, "");
    expect(plain).toContain("intro");
    expect(plain).toContain("after");
    expect(plain).toContain(`[${WARNING_WORD}] two flaky suites`);
    expect(screen).not.toContain(DECORATOR_HINT);
    expect(plain).not.toContain(">");
    // Once. A zone revealed before its end is known is a zone the next flush draws again.
    expect(plain.split(WARNING_WORD)).toHaveLength(2);
  });
});

// The third payload shape: a ```mermaid fence under the decorator, its body reaching the engine RAW and coming back a
// drawing. The cache is seeded under the exact key the engine derives, so no test here spawns the renderer; what is
// pinned is the carrier's claim (which lines belong to the zone) and the ONE-FORM rule both ways round.
describe("a decorated fence", () => {
  // Spelled, not composed: inputs built here, production constants asserted against, so a drift in either is caught.
  const MERMAID_OPEN = "```mermaid";
  const GRAPH = "graph";
  const SOURCE_ROWS = ["flowchart TD", "    A --> B"];
  const SOURCE = SOURCE_ROWS.join("\n");
  /** Holds a tag on purpose: valid diagram output, and exactly what neutralising must keep as TEXT. */
  const DRAWN = "A{{hexagon}}──B";
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), `${SCRATCH_DIR}-deco-diagram-`));
  const drawOpts = { ...options, stateDir };
  const seed = (source: string): void => {
    const file = diagramCachePath(source, maxBoxWidth(drawOpts), stateDir);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, DRAWN);
  };
  write(second, viewFile(GRAPH), `${DIAGRAM}\n${TONE} dim\n` + "{{tone}}${content}{{/}}");
  const raw = (msg: string): string => transform(msg, undefined, true, undefined, drawOpts);

  it("draws the fence's body, decorator line and fence both consumed", () => {
    seed(SOURCE);
    const out = raw(lines(decorator(GRAPH), MERMAID_OPEN, ...SOURCE_ROWS, FENCE, "after"));
    const plain = out.replace(ANSI_RE, "");
    expect(plain).toContain(DRAWN);
    expect(plain).toContain("after");
    expect(out).not.toContain(DECORATOR_HINT);
    expect(plain).not.toContain(MERMAID_OPEN);
  });

  it("hands the body over UNTRIMMED and line for line: indentation is the source's own syntax", () => {
    // The seed only answers under the exact bytes the carrier read, so a hit IS the assertion.
    const INDENTED = ["  keep", "\tthese", "lines"];
    seed(INDENTED.join("\n"));
    const out = raw(lines(decorator(GRAPH), MERMAID_OPEN, ...INDENTED, FENCE, ""));
    expect(out.replace(ANSI_RE, "")).toContain(DRAWN);
  });

  it("shows the raw zone under a view that is no diagram: a table view takes a table, nothing else", () => {
    const msg = lines(decorator(ITEM), MERMAID_OPEN, ...SOURCE_ROWS, FENCE);
    expect(raw(msg)).toBe(msg);
  });

  it("shows the raw zone the other way round: a diagram takes its fence, never a table or a quote", () => {
    for (const msg of [
      decorated(decorator(GRAPH), KV_ROW),
      lines(decorator(GRAPH), "> not a diagram"),
    ]) {
      expect(raw(msg)).toBe(msg);
    }
  });

  it("claims nothing over a fence whose info string is another word", () => {
    // No shape anchors, so the decorator summons the view bare, the diagram refuses (no fence arrived), and the
    // whole zone stays on screen as written: a ```js block is being SHOWN, not drawn.
    const msg = lines(decorator(GRAPH), "```js", "let x = 1", FENCE);
    expect(raw(msg)).toBe(msg);
  });

  it("shows the raw zone on a fence that never closes, and on one with nothing in it", () => {
    for (const msg of [
      lines(decorator(GRAPH), MERMAID_OPEN, ...SOURCE_ROWS),
      lines(decorator(GRAPH), MERMAID_OPEN, FENCE),
    ]) {
      expect(raw(msg)).toBe(msg);
    }
  });

  it("withholds a streaming zone until the closing fence is PAST, pipes and blanks deciding nothing", () => {
    // A diagram body may hold blank lines and pipe-opening rows; only its own closing fence ends the zone.
    expect(cutStreamingDecorated(lines(decorator(GRAPH), MERMAID_OPEN, ...SOURCE_ROWS))).toBe("");
    expect(cutStreamingDecorated(lines("prose", decorator(GRAPH), MERMAID_OPEN, "| a |", ""))).toBe(
      lines("prose")
    );
    const closed = lines(decorator(GRAPH), MERMAID_OPEN, ...SOURCE_ROWS, FENCE, "after");
    expect(cutStreamingDecorated(closed)).toBe(closed);
  });
});

describe("why a zone fell open", () => {
  // Fail-open is the RUNTIME rule and it does not move: nothing may erase what the model sent. What was missing is the
  // record of WHY, kept for the strict view alone, so no caller could ever name the reason a zone showed raw. Recording
  // it for every zone is what lets an authoring-time check speak where the screen must stay quiet.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `${SCRATCH_DIR}-deco-why-`));
  const QUOTED = "quoted";
  const ROWED = "rowed";
  write(dir, viewFile(QUOTED), lines("${content}"));
  write(dir, viewFile(ROWED), rowsView("${label} ${content}"));
  const pass = (text: string): Decorated => renderDecorated(text, [dir], { width: WIDTH });

  it("names the view and the engine's own words, the zone still showing exactly as written", () => {
    const text = decorated(decorator(QUOTED), KV_ROW);
    const { out, refusals } = pass(text);
    expect(out).toBe(text);
    expect(refusals).toMatchObject([{ view: QUOTED }]);
    expect(refusals[0].reason).toContain(QUOTED);
  });

  it("records nothing for a zone that drew", () => {
    expect(pass(decorated(decorator(ROWED), KV_ROW)).refusals).toEqual([]);
  });

  it("records a payload that announced a shape and would not parse", () => {
    // No delimiter row, so the table refuses before any template is loaded: a near-miss, and its own reason.
    const { refusals } = pass(lines(decorator(ROWED), EMPTY_HEADER, KV_ROW));
    expect(refusals).toMatchObject([{ view: ROWED }]);
  });

  it("records one entry per zone, so a message with several is fully answered", () => {
    const text = [decorated(decorator(QUOTED), KV_ROW), decorated(decorator(QUOTED), KV_ROW)].join(
      "\n"
    );
    expect(pass(text).refusals.map((r) => r.view)).toEqual([QUOTED, QUOTED]);
  });
});

describe("why a zone fell open, the two sites no check can reach", () => {
  // `check` loads the template before it renders, so neither of these can arrive through it. They are recorded all the
  // same: the field claims EVERY zone that did not draw, and a site left out would make it quietly untrue.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `${SCRATCH_DIR}-deco-sites-`));
  const HOLLOW = "hollow";
  write(dir, viewFile(HOLLOW), rowsView("${label}"));
  const pass = (text: string): Decorated => renderDecorated(text, [dir], { width: WIDTH });

  it("records a view no template on the search path answers for", () => {
    const { refusals } = pass(decorated(decorator("nowhere-at-all"), KV_ROW));
    expect(refusals).toMatchObject([{ view: "nowhere-at-all" }]);
  });

  it("records a render that came out hollow, every field having arrived blank", () => {
    // Both guards of render.ts pass (fields arrived, one was read) and the ink is still nothing.
    const { out, refusals } = pass(decorated(decorator(HOLLOW), "|  | v |"));
    expect(refusals).toMatchObject([{ view: HOLLOW }]);
    expect(out).toContain(decorator(HOLLOW)); // fail-open, unchanged
  });
});

describe("a split", () => {
  /** The package's own views behind the fixtures: `split` itself, and the views a bare side takes. */
  const splitOptions = { viewsPath: [first, second, bundledViewsDir()], width: 80 };
  const SPLIT = decorator(SPLIT_VIEW);
  const LEFT = "> left words";
  const STATIC_TEXT = "the box is the template";
  const COLUMN = "│";
  const shown = (msg: string): string => transform(msg, undefined, true, undefined, splitOptions).replace(ANSI_RE, "");
  /** A quote first, ONE blank line, then a static zone: the two sides at their plainest. */
  const pair = (...between: string[]): string =>
    lines(SPLIT, decorator(QUOTING), LEFT, ...between, decorator(STATIC));

  it("draws two decorated zones on the same rows, a column apart", () => {
    const row = shown(pair("")).split("\n")[0];
    expect(row).toContain("left words");
    expect(row).toContain(COLUMN);
    expect(row).toContain(STATIC_TEXT);
  });

  it("gives a bare fence and a bare quote the views their shapes name", () => {
    const out = shown(lines(SPLIT, FENCE + "mermaid", "flowchart TD", "    A[alpha] --> B[beta]", FENCE, LEFT));
    expect(out).not.toContain(FENCE);
    expect(out.split("\n").find((r) => r.includes("alpha"))).toContain(COLUMN);
    expect(out).toContain("left words");
  });

  describe("asks its host once per reading of a side, however many widths lay the side out", () => {
    const MERMAID = [FENCE + "mermaid", "flowchart TD", "    A[alpha] --> B[beta]", FENCE];
    /** The views the host was asked about, one entry per call. */
    const injections = (msg: string, picture: boolean): string[] => {
      const asked: string[] = [];
      const host: DisplayHost = {
        inject: (view) => {
          asked.push(view);
          return undefined;
        },
      };
      transform(msg, host, true, undefined, { ...splitOptions, picture });
      return asked;
    };
    const side = decorated(decorator(NAMED), `| ${HEADLINE} | it shipped |`);

    it("beside another side, in a terminal", () => {
      expect(injections(lines(SPLIT, decorator(QUOTING), LEFT, "", side), false)).toEqual([QUOTING, NAMED]);
    });

    it("stacked under a diagram, in a picture", () => {
      expect(injections(lines(SPLIT, ...MERMAID, side), true)).toEqual([NAMED]);
    });
  });

  describe("in a picture", () => {
    const MERMAID = [FENCE + "mermaid", "flowchart TD", "    A[alpha] --> B[beta]", FENCE];
    const pictureOptions = { ...splitOptions, picture: true };

    it("refuses a stacked layout whole, never rescanning its sides as zones of their own", () => {
      const hollowSide = decorated(decorator(HOLLOW), "| said |  |");
      const msg = lines(SPLIT, ...MERMAID, hollowSide);
      const { out, refusals } = renderDecorated(msg, splitOptions.viewsPath, pictureOptions);
      expect(refusals.map((r) => r.view)).toEqual([SPLIT_VIEW]);
      expect(out).toBe(msg);
    });

    it("keeps a fence under a view that takes none as a terminal keeps it: raw, its decorator shown", () => {
      const msg = lines(decorator(NAMED), ...MERMAID);
      const picture = renderDecorated(msg, splitOptions.viewsPath, pictureOptions);
      const terminal = renderDecorated(msg, splitOptions.viewsPath, splitOptions);
      expect(terminal.out).toContain(decorator(NAMED));
      expect(picture.out).toBe(terminal.out);
      expect(picture.refusals).toEqual(terminal.refusals);
    });
  });

  describe("for a host laying its zones out", () => {
    const MERMAID = [FENCE + "mermaid", "flowchart TD", "    A[alpha] --> B[beta]", FENCE];
    const TOKEN = "laid";
    const SHIPPED = "it shipped";

    const laidOut = (picture: boolean) => {
      const laid: string[] = [];
      const lay = (zone: string): string => (laid.push(zone), TOKEN);
      const side = decorated(decorator(NAMED), `| ${HEADLINE} | ${SHIPPED} |`);
      const { out } = renderDecorated(lines(SPLIT, ...MERMAID, side), splitOptions.viewsPath, { ...splitOptions, lay, picture });
      return { out, laid };
    };

    it("parts the two columns for a host laying a picture's surface out, which has no grid to align them on", () => {
      expect(laidOut(true).laid[0]).toContain(COLUMN_MARK);
      expect(laidOut(false).laid[0]).not.toContain(COLUMN_MARK);
    });

    it.each([true, false])("lays a split out whole, the diagram drawn beside its side (picture: %s)", (picture) => {
      const { out, laid } = laidOut(picture);
      expect(out).not.toContain(MERMAID.join("\n"));
      expect(laid).toHaveLength(1);
      expect(laid[0]).toContain(SHIPPED);
    });

    it("hands a diagram of its own drawn, with its fence beside it for a surface that draws one itself", () => {
      const written: (string | undefined)[] = [];
      const lay = (_zone: string, fence?: string): string => (written.push(fence), TOKEN);
      const msg = lines(decorator(DIAGRAM_INFO), ...MERMAID);
      const drawnFor = (picture: boolean) => renderDecorated(msg, splitOptions.viewsPath, { ...splitOptions, lay, picture }).out.trim();
      expect([drawnFor(true), drawnFor(false)]).toEqual([TOKEN, TOKEN]);
      expect(written).toEqual([MERMAID.join("\n"), undefined]);
    });
  });

  it("is REFUSED short of its second side: its line shows raw and the side draws on its own", () => {
    const out = shown(lines(SPLIT, decorator(STATIC), "", "prose, no side"));
    expect(out).toContain(SPLIT);
    expect(out).toContain(STATIC_TEXT);
    expect(out).not.toContain(COLUMN);
  });

  it("lets ONE blank line part its sides, never two", () => {
    expect(shown(pair(""))).not.toContain(SPLIT);
    expect(shown(pair("", ""))).toContain(SPLIT);
  });

  it("never takes a split as a side, so one cannot nest in another", () => {
    const out = shown(lines(SPLIT, SPLIT, decorator(STATIC), decorator(STATIC)));
    expect(out.split("\n")[0]).toBe(SPLIT);
  });

  it("shows the WHOLE zone raw when a side fails to draw, never one side drawn and one raw", () => {
    const msg = lines(SPLIT, decorator(REFUSES), EMPTY_HEADER, DELIM, KV_ROW, decorator(STATIC));
    expect(transform(msg, undefined, true, undefined, splitOptions)).toBe(msg);
  });

  it("reaches a reader as the two zones it lays out, never as a zone of its own", () => {
    expect(decoratedZones(pair("")).map((zone) => zone.view)).toEqual([QUOTING, STATIC]);
  });

  it("is withheld from ITS line while the second side may still grow, and released once a line closes it", () => {
    const streaming = lines("prose", SPLIT, decorator(QUOTING), LEFT, "", decorator(STATIC));
    expect(cutStreamingDecorated(streaming)).toBe(lines("prose"));
    const closed = lines("prose", SPLIT, decorator(QUOTING), LEFT, "", decorator(STATIC), "", "after");
    expect(cutStreamingDecorated(closed)).toBe(closed);
  });
});

describe("an aside", () => {
  const asideOptions = { viewsPath: [first, second, bundledViewsDir()], width: 80 };
  const ASIDE = decorator(ASIDE_VIEW);
  /** A static zone of a fixed height, so what is measured is the flow and never a diagram's own layout. */
  const PILLAR = "pillar";
  const PILLAR_ROW = "▌pillar▐";
  const PILLAR_ROWS = 6;
  write(second, viewFile(PILLAR), lines(...new Array<string>(PILLAR_ROWS).fill(PILLAR_ROW)));
  const COLUMN = "│";
  const shown = (msg: string): string => transform(msg, undefined, true, undefined, asideOptions).replace(ANSI_RE, "");
  const rowOf = (out: string, text: string): string | undefined => out.split("\n").find((r) => r.includes(text));
  /** Paragraphs one row each, a blank between them: under PILLAR_ROWS, three fit and the fourth does not. */
  const paragraphs = (...words: string[]): string[] => words.flatMap((w, n) => (n ? ["", w] : [w]));

  it("flows the prose written after its zone into the column beside it", () => {
    const out = shown(lines(ASIDE, decorator(PILLAR), "", "beside words"));
    expect(out).not.toContain(ASIDE);
    expect(rowOf(out, "beside words")).toContain(PILLAR_ROW);
    expect(rowOf(out, "beside words")).toContain(COLUMN);
  });

  it("flows a decorated zone too, drawn by its own view", () => {
    const out = shown(lines(ASIDE, decorator(PILLAR), "", decorator(QUOTING), "> quoted words"));
    expect(out).not.toContain(decorator(QUOTING));
    expect(rowOf(out, "quoted words")).toContain(PILLAR_ROW);
  });

  it("leaves the first unit that does not fit where it was written, and everything after it", () => {
    const out = shown(lines(ASIDE, decorator(PILLAR), "", ...paragraphs("one", "two", "three", "four", "five")));
    expect(rowOf(out, "three")).toContain(PILLAR_ROW);
    expect(rowOf(out, "four")).toBe("four");
    expect(rowOf(out, "five")).toBe("five");
  });

  it("ends the flow at a table, which is the host's to draw", () => {
    const out = shown(lines(ASIDE, decorator(PILLAR), "", "words", "", "| a | b |", "| --- | --- |"));
    expect(rowOf(out, "words")).toContain(PILLAR_ROW);
    expect(rowOf(out, "| a | b |")).toBe("| a | b |");
  });

  it("draws its zone ALONE when the first unit does not fit, never a column holding nothing", () => {
    const long = "word ".repeat(200).trim();
    const out = shown(lines(ASIDE, decorator(PILLAR), "", long));
    expect(rowOf(out, PILLAR_ROW)).toBe(PILLAR_ROW);
    expect(out).toContain(long);
  });

  it("is REFUSED with no zone under it, its line shown raw", () => {
    expect(shown(lines(ASIDE, "", "prose"))).toContain(ASIDE);
  });

  it("never takes a layout as its zone", () => {
    const out = shown(lines(ASIDE, decorator(SPLIT_VIEW), decorator(PILLAR), decorator(PILLAR)));
    expect(out.split("\n")[0]).toBe(ASIDE);
  });

  it("reaches a reader as its zone and the zones written after it, never as a zone of its own", () => {
    const msg = lines(ASIDE, decorator(PILLAR), "", decorator(QUOTING), "> quoted words");
    expect(decoratedZones(msg).map((zone) => zone.view)).toEqual([PILLAR, QUOTING]);
  });

  it("is withheld while its column can still take what arrives, and released once a unit does not fit", () => {
    const cut = (text: string): string => cutStreamingDecorated(text, undefined, asideOptions.viewsPath, asideOptions);
    expect(cut(lines("prose", ASIDE, decorator(PILLAR), "", "one"))).toBe(lines("prose"));
    const closed = lines("prose", ASIDE, decorator(PILLAR), "", ...paragraphs("one", "two", "three", "four"));
    expect(cut(closed)).toBe(closed);
  });
});
