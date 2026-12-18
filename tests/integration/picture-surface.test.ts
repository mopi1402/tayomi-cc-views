// A message drawn for Claude Desktop, through the pipeline, both carriers and picture.ts: a PATH, hence tests/.

import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "../../src/pipeline.js";
import { CLASS } from "../../src/picture/picture.js";
import { BLOCK_HINT, FENCE, NL } from "../../src/data/markup.js";
import { ESC } from "../../src/data/sgr.js";

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const BUNDLED = path.join(REPO, "views");
/** A host width far from every band, so a render that obeyed it would show. */
const HOST_WIDTH = 200;
const render = (msg: string, picture = true): string =>
  transform(msg, undefined, true, undefined, { viewsPath: [BUNDLED], width: HOST_WIDTH, picture });

/** The table row carrying one image, the line a picture leaves on. */
const IMAGE_RE = /^\| !\[[^\]]*\]\(data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)\) \|$/;
const images = (out: string): string[] => out.split(NL).filter((l) => IMAGE_RE.test(l));
const BAND_RE = new RegExp(`<svg class="${CLASS.band} ${CLASS.band}\\d+"[^>]*>(.*?)</svg>`, "g");
const DASHES_RE = new RegExp(`class="${CLASS.dashes}" style="width:(\\d+)ch"`, "g");
/** Each band's text as the page shows it, tags dropped and entities read back. */
const bandsOf = (image: string): string[] =>
  [...Buffer.from(IMAGE_RE.exec(image)![1], "base64").toString().matchAll(BAND_RE)].map(
    ([, body]) => body.replace(/<\/div>/g, NL).replace(/<[^>]*>/g, "").replace(/&amp;/g, "&")
  );

/** Spelled the way a model writes it, never through a production constant. */
const box = ["@{view:box}", "| TL;DR | |", "| --- | --- |", "| SAID | the fix is in |"];
const mermaid = ["```mermaid", "flowchart TD", "    A[source] --> B[render]", "```"];
const markdown = ["```markdown", "## What it shows", "- the message leaves **raw**", "```"];
/** Five columns wider than every band and narrower than the host: entries in an image, columns at the host's width. */
const wide = [
  "@{view:columns}",
  "| Alpha | Bravo | Charlie | Delta | Echo |",
  "| --- | --- | --- | --- | --- |",
  "| the first value here | the second value here | the third value here | the fourth value here | the fifth one |",
];
const ENTRY = "Bravo: the second value here";
/** The art welcome.view sets aside, and the glyph its pixels are drawn with in a terminal. */
const MASCOT = "tayo";
const HALF_BLOCK = "▀";

describe("a message drawn as pictures", () => {
  it("sends a decorated view as one image and the prose around it as written", () => {
    const out = render(["before", "", ...box, "", "after"].join(NL));
    expect(images(out)).toHaveLength(1);
    expect(out).toContain("before");
    expect(out).toContain("after");
    expect(out).not.toContain(ESC);
  });

  it("sends a fenced view block as one image", () => {
    const out = render([`${BLOCK_HINT}banner`, "content: a band", FENCE].join(NL));
    expect(images(out)).toHaveLength(1);
    expect(out).not.toContain(ESC);
  });

  it("lays a zone out at the bands' widths, never at the host's", () => {
    expect(render(wide.join(NL), false)).not.toContain(ENTRY);
    for (const band of bandsOf(images(render(wide.join(NL)))[0])) expect(band).toContain(ENTRY);
  });

  it("spans a short box across every band's whole width, never its content's", () => {
    const longest = (band: string): number =>
      Math.max(...[...band.matchAll(DASHES_RE)].map(([, n]) => Number(n)));
    const raw = Buffer.from(IMAGE_RE.exec(images(render(box.join(NL)))[0])![1], "base64").toString();
    const bands = [...raw.matchAll(BAND_RE)].map(([, body]) => longest(body));
    expect(bands[bands.length - 1]).toBeGreaterThan(bands[0]);
  });

  it("leaves a diagram as the fence markdown draws itself, without its decorator", () => {
    const out = render(["@{view:mermaid}", ...mermaid].join(NL));
    expect(images(out)).toHaveLength(0);
    expect(out.trim()).toBe(mermaid.join(NL));
  });

  it("stacks a split holding a diagram: the fence as written, the other side an image", () => {
    const out = render(["@{view:split}", ...mermaid, ...markdown].join(NL));
    expect(out).toContain(mermaid.join(NL));
    expect(images(out)).toHaveLength(1);
    expect(out.indexOf(mermaid[0])).toBeLessThan(out.search(/^\| !\[/m));
  });

  it("sends a split of two views as one image", () => {
    const out = render(["@{view:split}", ...markdown, "", ...box].join(NL));
    expect(images(out)).toHaveLength(1);
  });

  it("stacks an aside: its zone apart, the text after it left as written", () => {
    const out = render(["@{view:aside}", ...mermaid, "", "A paragraph beside it."].join(NL));
    expect(out).toContain(mermaid.join(NL));
    expect(out).toContain("A paragraph beside it.");
    expect(images(out)).toHaveLength(0);
  });

  it("shows the image a view ships beside itself in place of its art, the welcome's mascot first", () => {
    const welcome = [`${BLOCK_HINT}welcome`, FENCE].join(NL);
    const svg = Buffer.from(IMAGE_RE.exec(images(render(welcome))[0])![1], "base64").toString();
    const png = fs.readFileSync(path.join(BUNDLED, MASCOT + ".png")).toString("base64");
    expect(svg).toContain(png);
    expect(svg).not.toContain(HALF_BLOCK);
    expect(render(welcome, false)).toContain(HALF_BLOCK);
  });

  it("draws for a terminal when nobody asked for pictures", () => {
    expect(images(render(box.join(NL), false))).toHaveLength(0);
  });
});
