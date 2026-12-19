// The native layer's edge: a Claude Code mod's `ui.render` hook on AssistantMessage, drawing each zone of a reply with
// the surface's own elements while it streams, the terminal's as its rows. A Claude Code without mods keeps the
// MessageDisplay hook's own rows.

import { ZONE_MARK, ZONE_SPLIT, zoneToken } from "../data/marks.js";
import { DIAGRAM_INFO, FENCE, VIEWS_DIR } from "../data/markup.js";
import type { DisplayHost } from "../host.js";
import { engaged, transform } from "../pipeline.js";
import { install, join } from "../platform/platform.js";
import { sandboxPlatform, type SandboxFs } from "../platform/sandbox.js";
import { extendTags } from "../style.js";
import { zoneOf, type Ui } from "./zone.js";

/** A host's part in a zone. No `onRendered`: a surface draws a reply again at will, so "once per message" names nothing. */
export type NativeHost = Pick<DisplayHost, "inject" | "strict">;

/** Where a search path may start: the session's project, and the plugin the mod ships in. */
export interface ViewRoots {
  project: string;
  plugin: string;
}

/** What a host passes: its search path, its own views first, the tags its views spend, and its part in a zone. */
export interface NativeConfig {
  /**
   * Left out, the project's own views, then the ones the mod's plugin ships. A function is handed both roots, for a
   * path under the plugin, which no host knows before its mod runs.
   */
  views?: string[] | ((roots: ViewRoots) => string[]);
  tags?: Record<string, string>;
  host?: NativeHost;
}

// The slice of the mod API this edge touches, typed here: `claude-code` is the host's package, never this one's.
interface RenderEvent {
  props: { text: string };
  requestId: string;
  surface: string;
  viewport?: { columns: number };
}
interface MessageEvent {
  surface: string;
  data: unknown;
}
/** A turn of the main loop, or of a subagent's when `agentId` names one. */
interface TurnEvent {
  agentId?: string;
}
/** What a streaming event hands on: its pieces, then its result. */
type Stream = AsyncGenerator<unknown, unknown, undefined>;
interface Mod {
  fs: {
    list: SandboxFs["list"];
    read(file: string): Promise<string>;
    read(file: string, options: { as: typeof BYTES }): Promise<{ base64: string }>;
  };
  ui: {
    resolve(e: RenderEvent): Omit<Ui, "h"> & { Client?: unknown; Markdown?: unknown };
    invalidate(event: "ui.render"): void;
    blit(args: { requestId: string; key: string; source: { png: string } }): Promise<{ deny?: string }>;
  };
  clock: { after(ms: number, fn: () => unknown): unknown };
  env: { set(name: "CC_VIEWS_MOD", value: string): Promise<unknown> };
  session: { id(): Promise<string>; root(): Promise<string> };
  plugin: { root: string };
}
interface Events {
  "ui.render": RenderEvent;
  "ui.message": MessageEvent;
  "turn.start": TurnEvent;
  "turn.complete": TurnEvent;
  /** One request to the model inside a turn. */
  "turn.step": TurnEvent;
}
export type Hook<E> = ($: Mod, e: E, next: (e: E) => unknown) => unknown;
export type On = <K extends keyof Events>(event: K, matcher: object, hook: Hook<Events[K]>) => void;

/** The element factory a mod's runtime sets as a global. */
declare const h: Ui["h"];

const TERMINAL = "terminal";
/** Every hook, whatever it was raised for. */
const ANY = {};
const BYTES = "bytes";
/** The file a host ships beside its hooks module, built from `./native/measure.ts`. */
export const MEASURE_MODULE = "./cc-views-measure.js";
const MEASURE_KEY = "cc-views-width";
/** A viewport no surface measured. */
const COLUMNS = 80;
/** Until a reply is measured: a row of 98 Desktop cells holds 81 of the reply's text at its medium size (2026-11-04). */
const MONO_PER_CELL = 0.82;
/** Until a reply is measured, what lies around its zones: the message's indent, a native frame's borders. */
const CHROME = 4;
const IMAGE_KEY = "cc-views-image";
/** Long enough for the Image to be mounted, which a swap of it needs. */
const PROBE_DELAY_MS = 500;
/** A swap refused because the terminal draws the Image's alt, in the engine's words: it gives no code for it. */
const DRAWS_ALT = /\balt\b/i;
/** A split with one capture alternates the message's text and a zone's index. */
const ALTERNATION = 2;

const projectThenPlugin = ({ project, plugin }: ViewRoots): string[] => [project, plugin].map((root) => join(root, VIEWS_DIR));

export function nativeViews(on: On, { views, tags, host }: NativeConfig): void {
  if (tags !== undefined) extendTags(tags);
  // Its two members alone, whatever else the object carries: the pipeline reports to any `onRendered` it is handed.
  const part: NativeHost | undefined = host && { inject: (...zone) => host.inject?.(...zone), strict: host.strict };
  // A reply first seen while the main loop runs is still streaming until its step ends; any other is whole.
  const seen = new Set<string>();
  const streaming = new Set<string>();
  let turning = false;
  let ready: Promise<string[]> | undefined;
  // Per surface, the cells a reply's text holds: it follows the surface's text size, which no viewport carries.
  const measured = new Map<string, number>();
  // Whether the terminal draws pictures: no flag says so, so one mounted Image is swapped and the answer kept.
  let pictures: boolean | undefined;
  let probing = false;
  // Every event and variable name is a literal at its call: the engine reads them off the source and refuses a variable.
  // Each turn names its session again: a /clear starts another, and no `session.start` comes with it.
  on("turn.start", ANY, async ($, e, next) => {
    if (e.agentId === undefined) {
      turning = true;
      await $.env.set("CC_VIEWS_MOD", await $.session.id());
    }
    return next(e);
  });
  on("turn.complete", ANY, ($, e, next) => {
    if (e.agentId === undefined) {
      turning = false;
      streaming.clear();
      $.ui.invalidate("ui.render");
    }
    return next(e);
  });
  // A step's text is whole once its stream ends, ahead of the turn's own end, which waits on every Stop hook.
  on("turn.step", ANY, async function* ($, e, next) {
    try {
      return yield* next(e) as Stream;
    } finally {
      if (e.agentId === undefined && streaming.size > 0) {
        streaming.clear();
        $.ui.invalidate("ui.render");
      }
    }
  });
  on("ui.message", { element: MEASURE_KEY }, ($, e, next) => {
    const cells = e.data;
    if (typeof cells === "number" && Number.isInteger(cells) && cells > 0 && measured.get(e.surface) !== cells) {
      measured.set(e.surface, cells);
      $.ui.invalidate("ui.render");
    }
    return next(e);
  });
  on("ui.render", { component: "AssistantMessage" }, async ($, e, next) => {
    const terminal = e.surface === TERMINAL;
    // A zone's mark typed in a reply is no token of this render: it would draw a zone twice, or name one never laid.
    const source = e.props.text.replaceAll(ZONE_MARK, "");
    if (!seen.has(e.requestId)) {
      seen.add(e.requestId);
      if (turning) streaming.add(e.requestId);
    }
    const final = !streaming.has(e.requestId);
    if (!engaged(source)) return next(e);
    try {
      // Called through `$` at every use: a mod may not hand a noun of `$` around as a value.
      const fs: SandboxFs = {
        list: (dir) => $.fs.list(dir),
        read: (file) => $.fs.read(file),
        bytes: async (file) => (await $.fs.read(file, { as: BYTES })).base64,
      };
      ready ??= (async () => {
        const path = Array.isArray(views) ? views : (views ?? projectThenPlugin)({ project: await $.session.root(), plugin: $.plugin.root });
        install(await sandboxPlatform(fs, path));
        return path;
      })();
      const viewsPath = await ready;
      const zones: { drawn: string; written?: string }[] = [];
      const columns = e.viewport?.columns ?? COLUMNS;
      const width = measured.get(e.surface) ?? Math.floor(terminal ? columns : columns * MONO_PER_CELL) - CHROME;
      const lay = (drawn: string, written?: string): string => zoneToken(zones.push({ drawn, written }) - 1);
      const elements = $.ui.resolve(e);
      const images = terminal && elements.Image !== undefined && pictures !== false;
      const out = transform(source, part, final, undefined, { viewsPath, width, lay, picture: !terminal, images });
      const mounted: { key: string; png: string }[] = [];
      const imageKey = (png: string): string => {
        const key = `${IMAGE_KEY}-${mounted.length}`;
        mounted.push({ key, png });
        return key;
      };
      const ui = { h, ...elements, glyphs: terminal, imageKey };
      // A tree shows the surface's own drawing once off a terminal (Desktop, measured 2026-12-18): it goes to the prose
      // holding the first diagrams, left as their fences; any other prose is the surface's markdown leaf.
      const once = !terminal && elements.Markdown !== undefined;
      const pieces: ({ zone: string } | { prose: string; native: boolean })[] = [];
      let prose = "";
      let native = false;
      let parted = false;
      const flush = (): void => {
        if (prose.trim() !== "") pieces.push({ prose, native });
        parted ||= native;
        prose = "";
        native = false;
      };
      out.split(ZONE_SPLIT).forEach((part, i) => {
        if (i % ALTERNATION === 0) return void (prose += part);
        const { drawn, written } = zones[Number(part)];
        if (written !== undefined && !(once && parted)) {
          prose += written;
          native = true;
          return;
        }
        flush();
        pieces.push({ zone: drawn });
      });
      flush();
      const proses = pieces.filter((piece) => "prose" in piece);
      // A diagram written bare is the surface's to draw as well: no other leaf draws a fence.
      const fenced = (piece: (typeof proses)[number]): boolean => "prose" in piece && piece.prose.includes(FENCE + DIAGRAM_INFO);
      // A view left as written is one this mod does not hold: beneath, another mod may.
      const undrawn = (piece: (typeof proses)[number]): boolean => "prose" in piece && engaged(piece.prose);
      const own = proses.find((piece) => piece.native) ?? proses.find(fenced) ?? proses.find(undrawn) ?? proses[0];
      const parts = await Promise.all(
        pieces.map((piece) => {
          if ("zone" in piece) return zoneOf(piece.zone, ui);
          if (once && piece !== own) return h(elements.Markdown, { text: piece.prose.trim() });
          return next({ ...e, props: { ...e.props, text: piece.prose } });
        })
      );
      const [first] = mounted;
      if (first !== undefined && pictures === undefined && !probing) {
        probing = true;
        const { requestId } = e;
        $.clock.after(PROBE_DELAY_MS, async () => {
          const { deny } = await $.ui.blit({ requestId, key: first.key, source: { png: first.png } });
          probing = false;
          if (deny === undefined) pictures = true;
          else if (DRAWS_ALT.test(deny)) {
            pictures = false;
            $.ui.invalidate("ui.render");
          }
        });
      }
      // Out of the flow, so it adds no row; its path is a literal for the same reason as the event names.
      if (ui.Client !== undefined) {
        const client = h(ui.Client, { key: MEASURE_KEY, module: "./cc-views-measure.js", width: "100%", height: 0 });
        parts.push(h(ui.Box, { position: "absolute", width: "100%", height: 0 }, client));
      }
      return h(ui.Box, { flexDirection: "column", gap: 1 }, ...parts.filter((part) => part !== undefined));
    } catch {
      return next(e);
    }
  });
}
