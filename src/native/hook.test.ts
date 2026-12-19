// The mod's edge, driven as Claude Code drives it: a `ui.render` per flush of a reply, an `$` lending the views, and a
// global `h` recording the tree handed back. What it owes: the terminal and a reply with no view left to the surface,
// every other reply drawn as markdown and native zones, a zone still streaming held back until its turn completes.

import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import fs from "node:fs/promises";
import path from "node:path";
import { nativeViews, MEASURE_MODULE, type Hook, type NativeConfig, type On, type ViewRoots } from "./hook.js";
import type { DisplayHost } from "../host.js";
import { install } from "../platform/platform.js";
import { nodePlatform } from "../platform/node.js";
import { bundledViewsDir } from "../platform/view-dirs.js";
import { isTag, renderTags, tagMark } from "../style.js";
import { BLOCK_INFO, DECORATOR_CLOSE, DECORATOR_HINT, FENCE, MOD_ENV, NL, VIEWS_DIR } from "../data/markup.js";
import { CAP_LEFT } from "../data/glyphs.js";
import { zoneToken } from "../data/marks.js";
import { ESC } from "../data/sgr.js";

interface El {
  type: string;
  props: Record<string, unknown>;
  children: (El | string)[];
}

const BOX = "Box";
/** What `next` answers: the surface's own drawing of the text it was handed. */
const ENGINE = "engine";
const SVG = "Svg";
const IMAGE = "Image";
const CLIENT = "Client";
const MARKDOWN = "Markdown";
/** A surface's table with its markdown leaf. */
const WITH_MARKDOWN = { Box: BOX, Text: "Text", Svg: SVG, Markdown: MARKDOWN };
const engine = (text: string): El => ({ type: ENGINE, props: { text }, children: [] });
const VIEWS = [bundledViewsDir()];
const DESKTOP = "desktop";
const TERMINAL = "terminal";
const WIDE = 200;
const NARROW = 40;

type Mod = Parameters<Hook<unknown>>[0];
/** The `$.fs` a mod is handed. */
type ModFs = Mod["fs"];
type Render = Hook<{ props: { text: string }; requestId: string; surface: string; viewport?: { columns: number } }>;
type Message = Hook<{ surface: string; data: unknown }>;
type Turn = Hook<{ agentId?: string }>;
/** A step's stream as the engine hands it on: its chunks, then its result. */
type Stream = AsyncGenerator<string, string, undefined>;
const CHUNKS = ["a first piece", "a second"];
const RESULT = "the step's result";
const CUT = "the stream was cut";
const SUBAGENT = "a1";
const SESSION = "s1";
/** A project keeping no view of its own. */
const PROJECT = "/a/project";
/** A plugin shipping the bundled views as its own. */
const PLUGIN = path.dirname(bundledViewsDir());
/** A paragraph written after an aside's zone, which flows in the column beside it. */
const BESIDE = "Beside.";

const diskFs: ModFs = {
  list: async (dir) => (await fs.readdir(dir, { withFileTypes: true })).map((e) => ({ name: e.name, kind: e.isFile() ? "file" : "dir" })),
  read: (async (file: string, options?: { as: string }) =>
    options === undefined ? fs.readFile(file, "utf8") : { base64: await fs.readFile(file, "base64") }) as ModFs["read"],
};

const decorator = (view: string): string => `${DECORATOR_HINT}${view}${DECORATOR_CLOSE}`;
const BANNER_TEXT = "two suites flaky, publication blocked until the cause is found";
const banner = [decorator("banner"), "> [!WARNING]", `> ${BANNER_TEXT}`];
const REPLY = ["Before.", "", ...banner, "", "After."].join(NL);
/** A reply whose zone is its last line: a stream withholds it, since the zone may still grow. */
const ENDING = ["Before.", "", ...banner].join(NL);

/** The hooks a host's mod registers, with the events and matchers they registered on. */
function registered(config: NativeConfig = { views: VIEWS }, files: ModFs = diskFs, elements: object = { Box: BOX, Text: "Text", Svg: SVG, Client: CLIENT }) {
  const hooks: { event: string; matcher: object; hook: unknown }[] = [];
  const on: On = (event, matcher, hook) => void hooks.push({ event, matcher, hook });
  nativeViews(on, config);
  const hookOn = <H>(event: string): H => hooks.find((entry) => entry.event === event)?.hook as H;
  let redraws = 0;
  const env = new Map<string, string>();
  const timers: (() => unknown)[] = [];
  const swaps: { requestId: string; key: string }[] = [];
  let swap: { deny?: string } = {};
  const $ = {
    fs: files,
    ui: {
      resolve: () => elements,
      invalidate: () => void redraws++,
      blit: async ({ requestId, key }: { requestId: string; key: string }) => (swaps.push({ requestId, key }), swap),
    },
    clock: { after: (_ms: number, fn: () => unknown) => void timers.push(fn) },
    env: { set: async (name: string, value: string) => void env.set(name, value) },
    session: { id: async () => SESSION, root: async () => PROJECT },
    plugin: { root: PLUGIN },
  } as Mod;
  const render = (text: string, requestId = "r1", surface = DESKTOP, columns = WIDE) =>
    hookOn<Render>("ui.render")($, { props: { text }, requestId, surface, viewport: { columns } }, (ev) => engine(ev.props.text)) as Promise<El>;
  const post = (data: unknown, surface = DESKTOP) => hookOn<Message>("ui.message")($, { surface, data }, () => ({}));
  const turn = (event: "turn.start" | "turn.complete", agentId?: string) => hookOn<Turn>(event)($, { agentId }, () => ({}));
  /** One request to the model, drained as the engine drains it: what came through, and how it ended. */
  const step = async (agentId?: string, cut = false) => {
    const beneath = async function* (): Stream {
      yield* CHUNKS;
      if (cut) throw new Error(CUT);
      return RESULT;
    };
    const stream = hookOn<Hook<{ agentId?: string }>>("turn.step")($, { agentId }, beneath) as Stream;
    const chunks: string[] = [];
    try {
      for (;;) {
        const piece = await stream.next();
        if (piece.done === true) return { chunks, result: piece.value };
        chunks.push(piece.value);
      }
    } catch (e) {
      return { chunks, result: (e as Error).message };
    }
  };
  /** Runs what the mod set on the clock, as the time it waits for passing would; `answer` is what a swap is told. */
  const elapse = async (answer: { deny?: string } = {}) => {
    swap = answer;
    for (const fn of timers.splice(0)) await fn();
  };
  return { hooks, render, post, turn, step, env, elapse, swaps, redraws: () => redraws };
}

const all = (el: El): El[] => [el, ...el.children.flatMap((c) => (typeof c === "string" ? [] : all(c)))];
const textOf = (el: El | string): string =>
  typeof el === "string" ? el.replaceAll(" ", " ") : el.children.map(textOf).join("");
/** What a tree draws in the flow, in order: the measure stands out of it. */
const kinds = (el: El | string): string[] =>
  typeof el === "string"
    ? [el]
    : el.children.flatMap((c) => (typeof c === "string" ? [c] : all(c).some((e) => e.type === CLIENT) ? [] : [c.type]));
const monoLines = (el: El): number => all(el).filter((e) => e.props.mono === true).length;

beforeAll(() => {
  Object.assign(globalThis, { h: (type: string, props: Record<string, unknown> | null, ...children: unknown[]) => ({ type, props: props ?? {}, children }) });
});
afterAll(() => {
  delete (globalThis as { h?: unknown }).h;
});
afterEach(() => install(nodePlatform));

describe("the native views hook", () => {
  it("draws the assistant's reply, and hears its turns and the measure it draws there, nothing else", async () => {
    const { hooks, render } = registered();
    const [client] = all(await render(REPLY)).filter((e) => e.type === CLIENT);
    expect(hooks.map(({ event, matcher }) => [event, matcher])).toEqual([
      ["turn.start", {}],
      ["turn.complete", {}],
      ["turn.step", {}],
      ["ui.message", { element: client.props.key }],
      ["ui.render", { component: "AssistantMessage" }],
    ]);
  });

  it("names its session to the MessageDisplay hook at each turn of the main loop, never a subagent's", async () => {
    const { turn, env } = registered();
    await turn("turn.start", SUBAGENT);
    expect([...env]).toEqual([]);
    await turn("turn.start");
    expect([...env]).toEqual([[MOD_ENV, SESSION]]);
  });

  it("draws a terminal's zones as the rows the engine drew, its glyphs kept, and the prose as the surface's own", async () => {
    const tree = (await registered().render(REPLY, "r1", TERMINAL)) as El;
    expect(kinds(tree)).toEqual([ENGINE, BOX, ENGINE]);
    expect(all(tree).some((e) => e.props.borderStyle !== undefined)).toBe(false);
    expect(textOf(tree.children[1] as El)).toContain(CAP_LEFT);
  });

  it("holds back a zone that may still grow while its turn runs, and redraws it whole once the turn completes", async () => {
    const { render, turn, redraws } = registered();
    await turn("turn.start");
    expect(kinds((await render(ENDING, "t1", TERMINAL)) as El)).toEqual([ENGINE]);
    await turn("turn.complete");
    expect(redraws()).toBe(1);
    expect(kinds((await render(ENDING, "t1", TERMINAL)) as El)).toEqual([ENGINE, BOX]);
  });

  it("passes a step's stream on as it came, piece for piece, with its result", async () => {
    expect(await registered().step()).toEqual({ chunks: CHUNKS, result: RESULT });
  });

  it("redraws a held zone whole as soon as its step ends, ahead of the turn's own end", async () => {
    const { render, turn, step, redraws } = registered();
    await turn("turn.start");
    expect(kinds((await render(ENDING, "t1", TERMINAL)) as El)).toEqual([ENGINE]);
    await step();
    expect(redraws()).toBe(1);
    expect(kinds((await render(ENDING, "t1", TERMINAL)) as El)).toEqual([ENGINE, BOX]);
  });

  it("holds the next step's reply in its turn, and asks no redraw of a step that held nothing", async () => {
    const { render, turn, step, redraws } = registered();
    await turn("turn.start");
    await step();
    expect(redraws()).toBe(0);
    expect(kinds((await render(ENDING, "t2", TERMINAL)) as El)).toEqual([ENGINE]);
  });

  it("keeps a zone held through a subagent's step", async () => {
    const { render, turn, step, redraws } = registered();
    await turn("turn.start");
    await render(ENDING, "t1", TERMINAL);
    await step(SUBAGENT);
    expect(redraws()).toBe(0);
    expect(kinds((await render(ENDING, "t1", TERMINAL)) as El)).toEqual([ENGINE]);
  });

  it("releases a held zone when its step's stream is cut, and lets the failure through", async () => {
    const { render, turn, step } = registered();
    await turn("turn.start");
    await render(ENDING, "t1", TERMINAL);
    expect(await step(undefined, true)).toEqual({ chunks: CHUNKS, result: CUT });
    expect(kinds((await render(ENDING, "t1", TERMINAL)) as El)).toEqual([ENGINE, BOX]);
  });

  it("draws a reply whole that it first saw outside a turn, as a resumed session shows its history", async () => {
    const { render, turn } = registered();
    await render(ENDING, "old", TERMINAL);
    await turn("turn.start");
    expect(kinds((await render(ENDING, "old", TERMINAL)) as El)).toEqual([ENGINE, BOX]);
  });

  it("leaves a subagent's turns out of what streams in the main loop", async () => {
    const { render, turn } = registered();
    await turn("turn.start", SUBAGENT);
    expect(kinds((await render(ENDING, "s1", TERMINAL)) as El)).toEqual([ENGINE, BOX]);
  });

  it("draws a terminal's diagram as a zone, with the renderer the mod bundles", async () => {
    const diagram = [`${FENCE}mermaid`, "flowchart TD", "  A[source] --> B", FENCE];
    const tree = (await registered().render(["Before.", "", decorator("mermaid"), ...diagram, "", "After."].join(NL), "m1", TERMINAL)) as El;
    expect(kinds(tree)).toEqual([ENGINE, BOX, ENGINE]);
    expect(textOf(tree.children[1] as El)).toContain("source");
  });

  it("draws a terminal's aside as one zone, what flows beside it included, and hands the surface no escape sequence", async () => {
    const diagram = [`${FENCE}mermaid`, "flowchart TD", "  A[source] --> B", FENCE];
    const tree = (await registered().render(["Before.", "", decorator("aside"), ...diagram, "", BESIDE].join(NL), "a1", TERMINAL)) as El;
    expect(kinds(tree)).toEqual([ENGINE, BOX]);
    expect(textOf(tree.children[1] as El)).toContain("source");
    expect(textOf(tree.children[1] as El)).toContain(BESIDE);
    expect(all(tree).filter((e) => e.type === ENGINE).some((e) => String(e.props.text).includes(ESC))).toBe(false);
  });

  it("leaves a reply with no view to the surface", async () => {
    expect(await registered().render("plain prose")).toEqual(engine("plain prose"));
  });

  it("hands the prose to the surface's own drawing and draws each zone with its elements, in the order written", async () => {
    const tree = (await registered().render(REPLY)) as El;
    expect(kinds(tree)).toEqual([ENGINE, BOX, ENGINE]);
    const [before, zone, after] = tree.children as El[];
    expect([textOf(before.props.text as string).trim(), textOf(after.props.text as string).trim()]).toEqual(["Before.", "After."]);
    expect(textOf(zone).replace(/\s+/g, " ")).toContain("publication blocked");
  });


  it("asks the surface's own drawing once off a terminal, and draws the prose after it as the surface's markdown", async () => {
    const tree = (await registered(undefined, undefined, WITH_MARKDOWN).render(REPLY)) as El;
    expect(kinds(tree)).toEqual([ENGINE, BOX, MARKDOWN]);
    expect((tree.children[2] as El).props.text).toBe("After.");
  });

  it("asks a terminal's own drawing for every prose, whatever its table holds", async () => {
    const tree = (await registered(undefined, undefined, WITH_MARKDOWN).render(REPLY, undefined, TERMINAL)) as El;
    expect(kinds(tree)).toEqual([ENGINE, BOX, ENGINE]);
  });

  describe("where a tree shows the surface's own drawing once", () => {
    const fenced = (flow: string): string[] => [decorator("mermaid"), `${FENCE}mermaid`, flow, "  A --> B", FENCE];
    const FIRST = fenced("flowchart TD");
    const SECOND = fenced("flowchart LR");
    const fenceOf = (zone: string[]): string => zone.slice(1).join(NL);
    const proseOf = (el: El | string): string => String((el as El).props.text);

    it("leaves the first diagram to the surface with the prose around it, and draws the next one itself", async () => {
      const reply = ["Before.", "", ...FIRST, "", ...banner, "", ...SECOND, "", "After."].join(NL);
      const tree = (await registered(undefined, undefined, WITH_MARKDOWN).render(reply)) as El;
      expect(kinds(tree)).toEqual([ENGINE, BOX, BOX, MARKDOWN]);
      expect(proseOf(tree.children[0])).toContain(fenceOf(FIRST));
      expect(proseOf(tree.children[0])).toContain("Before.");
      expect(proseOf(tree.children[3])).toBe("After.");
    });

    it("keeps that one drawing for the prose holding the diagram, wherever it stands in the reply", async () => {
      const reply = ["Before.", "", ...banner, "", "Between.", "", ...FIRST].join(NL);
      const tree = (await registered(undefined, undefined, WITH_MARKDOWN).render(reply)) as El;
      expect(kinds(tree)).toEqual([MARKDOWN, BOX, ENGINE]);
      expect(proseOf(tree.children[2])).toContain(fenceOf(FIRST));
    });

    it("keeps it for a diagram written bare too, which no other leaf draws", async () => {
      const bare = FIRST.slice(1);
      const reply = ["Before.", "", ...banner, "", "Between.", "", ...bare].join(NL);
      const tree = (await registered(undefined, undefined, WITH_MARKDOWN).render(reply)) as El;
      expect(kinds(tree)).toEqual([MARKDOWN, BOX, ENGINE]);
      expect(proseOf(tree.children[2])).toContain(bare.join(NL));
    });

    it("keeps it for the prose holding a view it could not draw, which a mod beneath may hold", async () => {
      const ELSEWHERE = [decorator("held-by-another-mod"), "| a | b |", "| --- | --- |", "| x | y |"];
      const reply = ["Before.", "", ...banner, "", ...ELSEWHERE].join(NL);
      const tree = (await registered(undefined, undefined, WITH_MARKDOWN).render(reply)) as El;
      expect(kinds(tree)).toEqual([MARKDOWN, BOX, ENGINE]);
      expect(proseOf(tree.children[2])).toContain(ELSEWHERE.join(NL));
    });

    it("leaves two diagrams no zone parts to the surface together", async () => {
      const reply = [...FIRST, "", "Between.", "", ...SECOND].join(NL);
      const tree = (await registered(undefined, undefined, WITH_MARKDOWN).render(reply)) as El;
      expect(kinds(tree)).toEqual([ENGINE]);
      expect(proseOf(tree.children[0])).toContain(fenceOf(SECOND));
    });
  });

  it("takes a zone's token typed in the reply for the text it is: no zone is drawn twice, none is lost", async () => {
    const [known, unknown] = [zoneToken(0), zoneToken(REPLY.length)];
    const tree = (await registered().render(`${known} ${unknown} ${REPLY}`)) as El;
    expect(kinds(tree)).toEqual([ENGINE, BOX, ENGINE]);
  });

  it("draws a split's diagram itself off a terminal, beside its other side", async () => {
    const split = [decorator("split"), `${FENCE}mermaid`, "flowchart TD", "  A --> B", FENCE, `${FENCE}markdown`, "## Shown", FENCE];
    const tree = (await registered().render(["Before.", "", ...split, "", "After."].join(NL))) as El;
    expect(kinds(tree)).toEqual([ENGINE, BOX, ENGINE]);
    expect(all(tree).filter((el) => el.type === ENGINE).some((el) => String(el.props.text).includes(FENCE))).toBe(false);
    expect(textOf(tree.children[1]).replace(/\s+/g, " ")).toContain("Shown");
  });

  it("draws a zone narrower for a narrower viewport", async () => {
    const { render } = registered();
    const rows = async (columns: number): Promise<number> =>
      monoLines(((await render(REPLY, `at-${columns}`, DESKTOP, columns)) as El).children[1] as El);
    expect(await rows(NARROW)).toBeGreaterThan(await rows(WIDE));
  });

  it("measures the reply's width with the module a host ships, out of the flow, where the surface has a Client", async () => {
    const measures = async (elements?: object): Promise<El[]> =>
      all(await registered(undefined, undefined, elements).render(REPLY)).filter((e) => e.type === CLIENT);
    const tree = await registered().render(REPLY);
    const [client] = all(tree).filter((e) => e.type === CLIENT);
    expect(client.props.module).toBe(MEASURE_MODULE);
    expect(all(tree).find((e) => e.children.includes(client))?.props.position).toBe("absolute");
    expect(await measures({ Box: BOX, Text: "Text" })).toEqual([]);
  });

  it("draws at the width the reply measured, which follows the surface's text size, and redraws once per width", async () => {
    const { render, post, redraws } = registered();
    const rows = async (id: string): Promise<number> => monoLines(((await render(REPLY, id)) as El).children[1] as El);
    const wide = await rows("before");
    await post(NARROW);
    await post(NARROW);
    expect(redraws()).toBe(1);
    expect(await rows("after")).toBeGreaterThan(wide);
  });

  it("keeps its width when a post is no width at all", async () => {
    const { post, redraws } = registered();
    for (const data of [0, -NARROW, NARROW + 0.5, String(NARROW), null]) await post(data);
    expect(redraws()).toBe(0);
  });

  it("hands a diagram to the surface as its fence, which the surface draws itself", async () => {
    const diagram = [`${FENCE}mermaid`, "flowchart TD", "  A --> B", FENCE];
    const tree = (await registered().render(["Before.", "", decorator("mermaid"), ...diagram, "", "After."].join(NL))) as El;
    expect(kinds(tree)).toEqual([ENGINE]);
    expect(String((tree.children[0] as El).props.text)).toContain(diagram.join(NL));
  });

  it("draws a view's image where the engine keeps it, and leaves it out where the width is too short", async () => {
    const { render } = registered();
    const welcome = [`${FENCE}${BLOCK_INFO}welcome`, "title: Welcome!", "message: wired", FENCE, ""].join(NL);
    const svgs = async (columns: number): Promise<number> =>
      all((await render(welcome, `welcome-${columns}`, DESKTOP, columns)) as El).filter((e) => e.type === SVG).length;
    expect([await svgs(WIDE), await svgs(NARROW)]).toEqual([1, 0]);
  });

  describe("drawing a view's image on a terminal", () => {
    const welcome = [`${FENCE}${BLOCK_INFO}welcome`, "title: Welcome!", "message: wired", FENCE, ""].join(NL);
    const PICTURING = { Box: BOX, Text: "Text", Image: IMAGE };
    const images = (tree: El): El[] => all(tree).filter((e) => e.type === IMAGE);
    /** What a terminal answers a swap where it draws an Image's alt, in the engine's own words. */
    const DRAWS_ALT = "the Image draws its alt there: no placeholder images";
    const NOT_MOUNTED = "nothing of this plugin's is mounted there";

    it("is one Image where the surface has one, and the rows the engine drew where it has none", async () => {
      const withImage = registered(undefined, undefined, PICTURING);
      expect(images((await withImage.render(welcome, "w1", TERMINAL)) as El)).toHaveLength(1);
      expect(images((await registered(undefined, undefined, { Box: BOX, Text: "Text" }).render(welcome, "w2", TERMINAL)) as El)).toEqual([]);
    });

    it("asks the terminal once whether it draws pictures, by a swap of the Image it mounted", async () => {
      const { render, elapse, swaps } = registered(undefined, undefined, PICTURING);
      const [image] = images((await render(welcome, "w1", TERMINAL)) as El);
      await render(welcome, "w1", TERMINAL);
      await elapse();
      expect(swaps).toEqual([{ requestId: "w1", key: image.props.key }]);
    });

    it("goes back to the engine's rows, redrawn, once the terminal says it draws the alt", async () => {
      const { render, elapse, redraws } = registered(undefined, undefined, PICTURING);
      await render(welcome, "w1", TERMINAL);
      await elapse({ deny: DRAWS_ALT });
      expect(redraws()).toBe(1);
      expect(images((await render(welcome, "w1", TERMINAL)) as El)).toEqual([]);
    });

    it("keeps the picture when a swap is refused for any other cause, and asks again", async () => {
      const { render, elapse, swaps, redraws } = registered(undefined, undefined, PICTURING);
      await render(welcome, "w1", TERMINAL);
      await elapse({ deny: NOT_MOUNTED });
      expect(images((await render(welcome, "w1", TERMINAL)) as El)).toHaveLength(1);
      await elapse();
      expect([swaps.length, redraws()]).toEqual([2, 0]);
    });
  });

  it("leaves the reply to the surface when the views cannot be read", async () => {
    const broken: ModFs = { ...diskFs, read: (() => Promise.reject(new Error("EACCES"))) as unknown as ModFs["read"] };
    expect(await registered({ views: VIEWS }, broken).render(REPLY)).toEqual(engine(REPLY));
  });

  describe("with a host's part in its zones", () => {
    const fenced = (...body: string[]): string => [`${FENCE}${BLOCK_INFO}banner`, ...body, FENCE, ""].join(NL);
    const FAILED = "the band did not render";
    /** A body that is no data: the view fails, as it would on a payload the model wrote wrong. */
    const UNREADABLE = fenced("not the data format");

    it("lends a zone the scope the host injects, handed the view and the data its carrier read", async () => {
      const WRITTEN = "written by the model";
      /** The kind the band names itself by, which the model left unsaid. */
      const KIND = "warning";
      const seen: unknown[] = [];
      const host: DisplayHost = { inject: (view, data) => (seen.push([view, data.content]), { type: KIND }) };
      const band = async (config: NativeConfig): Promise<string> => textOf(await registered(config).render(fenced(`content: ${WRITTEN}`)));
      expect(await band({ views: VIEWS })).not.toContain(KIND.toUpperCase());
      expect(await band({ views: VIEWS, host })).toContain(KIND.toUpperCase());
      expect(seen).toEqual([["banner", WRITTEN]]);
    });

    it("draws the host's line as the zone when its strict view fails, never the raw block", async () => {
      const host: DisplayHost = { strict: { view: "banner", failedLine: FAILED } };
      const tree = await registered({ views: VIEWS, host }).render(["Before.", "", UNREADABLE].join(NL), "r1", TERMINAL);
      expect(kinds(tree)).toEqual([ENGINE, BOX]);
      expect(textOf(tree.children[1])).toContain(FAILED);
    });

    it("leaves any other failing view to the surface, raw", async () => {
      const host: DisplayHost = { strict: { view: "box", failedLine: FAILED } };
      const tree = await registered({ views: VIEWS, host }).render(UNREADABLE, "r1", TERMINAL);
      expect(kinds(tree)).toEqual([ENGINE]);
      expect(String((tree.children[0] as El).props.text)).toContain(UNREADABLE.trim());
    });

    it("reports no outcome, since a surface draws a reply again at will", async () => {
      let reports = 0;
      const host: DisplayHost = { strict: { view: "banner", failedLine: FAILED }, onRendered: () => void reports++ };
      const { render } = registered({ views: VIEWS, host });
      await render(UNREADABLE);
      await render(fenced("content: drawn"), "r2");
      expect(reports).toBe(0);
    });
  });

  it("reads the project's views, then the ones its plugin ships, where the host names no search path", async () => {
    const listed: string[] = [];
    const files: ModFs = { ...diskFs, list: (dir) => (listed.push(dir), diskFs.list(dir)) };
    const tree = await registered({}, files).render(REPLY);
    expect(listed).toEqual([path.join(PROJECT, VIEWS_DIR), path.join(PLUGIN, VIEWS_DIR)]);
    expect(textOf(tree)).toContain(BANNER_TEXT);
  });

  it("hands a host's search path both roots, for the views it keeps under its plugin", async () => {
    const listed: string[] = [];
    const files: ModFs = { ...diskFs, list: (dir) => (listed.push(dir), diskFs.list(dir)) };
    const underPlugin = ({ plugin }: ViewRoots): string[] => [path.join(plugin, VIEWS_DIR)];
    const tree = await registered({ views: underPlugin }, files).render(REPLY);
    expect(listed).toEqual([path.join(PLUGIN, VIEWS_DIR)]);
    expect(textOf(tree)).toContain(BANNER_TEXT);
  });

  it("lends the palette the tags the host's views spend", () => {
    const TAG = "host_accent";
    nativeViews(() => undefined, { views: VIEWS, tags: { [TAG]: renderTags(tagMark("b")) } });
    expect(isTag(TAG)).toBe(true);
  });
});
