// Where a template comes from: an ORDERED search path, first hit wins.
//
// The order IS the override contract, so it is asserted rather than assumed. A project that names a view the engine
// also ships must win, or an adopter can never redress a standard view; and a TYPE must never outrank the path, or the
// same reasoning breaks one level down.

import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { VIEW_EXT } from "../data/markup.js";
import { declaredViews, listViews, loadTemplate, resolvesView, viewFile, viewImage } from "./load.js";

const NAME = "probe";
const TYPE = "warning";
const dirs: string[] = [];
const mkdir = (): string => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cc-views-load-"));
  dirs.push(dir);
  return dir;
};
afterAll(() => dirs.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

const write = (dir: string, file: string, body: string): void =>
  fs.writeFileSync(path.join(dir, file), body);

describe("loadTemplate", () => {
  it("reads a view and hands back its parsed template", () => {
    const dir = mkdir();
    write(dir, NAME + VIEW_EXT, "the body");
    expect(loadTemplate(NAME, dir).body).toEqual(["the body"]);
  });

  it("accepts a single dir as well as a list, so a caller need not wrap one", () => {
    const dir = mkdir();
    write(dir, NAME + VIEW_EXT, "one");
    expect(loadTemplate(NAME, dir).body).toEqual(loadTemplate(NAME, [dir]).body);
  });

  it("takes the FIRST dir that has it: an earlier dir shadows a later one", () => {
    const early = mkdir();
    const late = mkdir();
    write(early, NAME + VIEW_EXT, "early");
    write(late, NAME + VIEW_EXT, "late");
    expect(loadTemplate(NAME, [early, late]).body).toEqual(["early"]);
  });

  it("walks past a dir that does not have it", () => {
    const empty = mkdir();
    const has = mkdir();
    write(has, NAME + VIEW_EXT, "found");
    expect(loadTemplate(NAME, [empty, has]).body).toEqual(["found"]);
  });

  it("refuses an empty search path with an error naming the view", () => {
    expect(() => loadTemplate(NAME, [])).toThrow(NAME);
  });

  it("throws with a real path when the view resolves nowhere, never silently", () => {
    const dir = mkdir();
    expect(() => loadTemplate("absent", [dir])).toThrow(dir);
  });
});

describe("resolvesView", () => {
  // The question a zone asks BEFORE it opens, so it must answer exactly where loadTemplate would find a file.
  it("says yes wherever loadTemplate would read, LAST dir included", () => {
    const early = mkdir();
    const late = mkdir();
    write(late, NAME + VIEW_EXT, "late");
    expect(resolvesView(NAME, [early, late])).toBe(true);
    expect(resolvesView(NAME, late)).toBe(true);
  });

  it("says no for a view no dir holds: not this engine's zone", () => {
    expect(resolvesView("absent", [mkdir()])).toBe(false);
  });

  it("counts a view existing ONLY in its typed form, when that type is asked", () => {
    const dir = mkdir();
    write(dir, `${NAME}.${TYPE}${VIEW_EXT}`, "typed");
    expect(resolvesView(NAME, [dir], TYPE)).toBe(true);
    expect(resolvesView(NAME, [dir])).toBe(false);
  });
});

describe("a typed view", () => {
  it("beats the plain form inside ONE dir", () => {
    const dir = mkdir();
    write(dir, NAME + VIEW_EXT, "plain");
    write(dir, `${NAME}.${TYPE}${VIEW_EXT}`, "typed");
    expect(loadTemplate(NAME, dir, TYPE).body).toEqual(["typed"]);
  });

  it("falls back to the plain form when no typed file exists", () => {
    const dir = mkdir();
    write(dir, NAME + VIEW_EXT, "plain");
    expect(loadTemplate(NAME, dir, "no_such_type").body).toEqual(["plain"]);
  });

  it("does NOT outrank path order: an earlier plain form beats a later typed one", () => {
    const early = mkdir();
    const late = mkdir();
    write(early, NAME + VIEW_EXT, "early plain");
    write(late, `${NAME}.${TYPE}${VIEW_EXT}`, "late typed");
    expect(loadTemplate(NAME, [early, late], TYPE).body).toEqual(["early plain"]);
  });

  it("is still found in the LAST dir, which is read without an existence check", () => {
    const dir = mkdir();
    write(dir, `${NAME}.${TYPE}${VIEW_EXT}`, "typed");
    expect(loadTemplate(NAME, [dir], TYPE).body).toEqual(["typed"]);
  });
});

describe("listing a directory", () => {
  it("names every view it holds, by name and sorted, and nothing else in it", () => {
    const dir = mkdir();
    write(dir, "beta" + VIEW_EXT, "b");
    write(dir, "alpha" + VIEW_EXT, "a");
    write(dir, "README.md", "not a view");
    expect(listViews(dir)).toEqual(["alpha", "beta"]);
  });

  it("yields nothing for a directory that does not exist, the way the resolution treats one", () => {
    // A search path routinely names a dir nobody created, the project's own views/ under a host that has none. A throw
    // here would take down a catalogue that is only trying to say what resolves.
    expect(listViews(path.join(mkdir(), "absent"))).toEqual([]);
  });

  it("spells the file a name is read from, which is this module's job alone", () => {
    const dir = mkdir();
    write(dir, NAME + VIEW_EXT, "the body");
    expect(viewFile(dir, NAME)).toBe(path.join(dir, NAME + VIEW_EXT));
    expect(fs.existsSync(viewFile(dir, NAME))).toBe(true);
  });
});

describe("declaredViews", () => {
  const SHADOWED = NAME;
  const FURTHER = "further";

  it("declares each name ONCE across the path, however many dirs resolve it", () => {
    // What the election register carries: an ordered path resolves one name once, so one claim states it once.
    const near = mkdir();
    const far = mkdir();
    write(near, SHADOWED + VIEW_EXT, "@text\n");
    write(far, SHADOWED + VIEW_EXT, "@text\n");
    write(far, FURTHER + VIEW_EXT, "@text\n");
    expect(declaredViews([near, far])).toEqual([SHADOWED, FURTHER]);
  });
});

describe("viewImage", () => {
  /** Spelled as an author names the file, never through the module's constant. */
  const IMAGE = `${NAME}.png`;
  const PNG = Buffer.from("not really a png");
  const URI = `data:image/png;base64,${PNG.toString("base64")}`;

  it("hands back the image beside the view a name resolves to, as a data URI", () => {
    const dir = mkdir();
    write(dir, NAME + VIEW_EXT, "art");
    fs.writeFileSync(path.join(dir, IMAGE), PNG);
    expect(viewImage(NAME, [dir])).toBe(URI);
  });

  it("has none when the view that resolves has none, whatever a shadowed dir holds", () => {
    // The dir that owns the view owns its look, whole: a redrawn view never wears the image of the one it replaced.
    const near = mkdir();
    const far = mkdir();
    write(near, NAME + VIEW_EXT, "mine");
    write(far, NAME + VIEW_EXT, "art");
    fs.writeFileSync(path.join(far, IMAGE), PNG);
    expect(viewImage(NAME, [near, far])).toBeUndefined();
  });

  it("has none for a name no dir resolves", () => {
    const dir = mkdir();
    fs.writeFileSync(path.join(dir, IMAGE), PNG);
    expect(viewImage(NAME, [dir])).toBeUndefined();
  });
});
