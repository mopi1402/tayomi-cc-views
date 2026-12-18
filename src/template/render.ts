// One view, rendered: the composition of the three halves that must not know each other (where the template lives, how
// the block's data parses, how a line draws).

import { inertForHost } from "../host-markdown.js";
import { WRAP_MARKS } from "../data/marks.js";
import { holdsCells, wrapLine } from "../layout/wrap.js";
import { dropInert, fillTone, inert, inertListOpeners, markCode, renderTags, toneClass } from "../style.js";
import { nameField, type Scope } from "../scope.js";
import {
  FIELD_CONTENT,
  FIELD_FLOW,
  FIELD_TONE,
  FIELD_TYPE,
  PAYLOAD_FENCE,
  PAYLOAD_MARKDOWN,
  SPLIT_VIEW,
  ASIDE_VIEW,
} from "../data/language.js";
import { DIAGRAM_INFO, FENCE, MARKDOWN_INFO, NL } from "../data/markup.js";
import { figureRows, renderBody } from "./directives.js";
import { loadTemplate } from "./load.js";
import { platform } from "../platform/platform.js";
import { drawingRows, laysPicture } from "../picture/picture.js";
import { DARK_BACKGROUND, LIGHT_BACKGROUND, type Background } from "../diagram/draw.js";
import { drawMarkdown } from "../markdown.js";
import { inertData, namedFields, readData } from "./view-data.js";
import type { DrawOptions, RenderOptions } from "../options.js";

/** What a CARRIER learned about one zone, beyond the view's name and its data. Both OPTIONAL, both fail open. */
export interface Dressing {
  /**
   * The KIND of content: semantic, and the word the model re-reads in the transcript. Selects a typed template FILE
   * when one exists, reaches the template as the `type` field, and fills the tone slot when the palette knows the name.
   */
  type?: string;
  /** The tone CLASS: a palette tag name, no file, no semantics. Outranks the kind. */
  tone?: string;
  /**
   * The SHAPE the payload arrived in (PAYLOAD_TABLE, PAYLOAD_QUOTE, PAYLOAD_FENCE). Set by the decorator carrier
   * alone, and absent for a static summon, a fenced view: block or a caller's own data: the shape check above only
   * ever judges what a decorator actually parsed.
   */
  payload?: string;
}

/**
 * A render and what it RECORDED: every top-level field the body actually asked the scope for. A RETURN value and not a
 * parameter, deliberately: a scope arriving with its own `__read` would count among the fields that ARRIVED and could
 * flip the third refusal below.
 */
export interface Traced {
  out: string;
  read: Set<string>;
}

/**
 * The box one side of a split is drawn in: a width already RESOLVED by the caller, never clamped to the floor a terminal
 * gets, and the height a diagram tightens toward.
 */
export interface Column {
  width: number;
  height?: number;
}

/** One view drawn inside a column of a split: what renderView does, in a box the caller has already measured. */
export function renderColumn(
  name: string,
  data: Scope | string,
  dir: string | string[],
  injected: Scope | undefined,
  options: DrawOptions | undefined,
  dressing: Dressing | undefined,
  column: Column
): string {
  return traceView(name, data, dir, injected, options, dressing, column).out;
}

/** The render, discarding what it recorded. What the runtime spends, and what every host has always called. */
export function renderView(
  name: string,
  data: Scope | string,
  dir: string | string[] = platform().viewsDir(),
  injected?: Scope,
  options?: RenderOptions,
  dressing?: Dressing
): string {
  return traceView(name, data, dir, injected, options, dressing).out;
}

export function traceView(
  name: string,
  data: Scope | string,
  dir: string | string[] = platform().viewsDir(),
  injected?: Scope,
  options?: DrawOptions,
  dressing?: Dressing,
  column?: Column
): Traced {
  // Its zones are composed by the carrier that read them (decorator.ts): reached here, a layout was handed a payload.
  if (name === SPLIT_VIEW || name === ASIDE_VIEW) throw new Error(`view ${name}: lays out the zones under its decorator, never a payload`);
  const { tables, objectLists, body, labelWidth, tone, spendsSlots, diagram, markdown, payload } =
    loadTemplate(name, dir, dressing?.type);
  // Resolved here rather than at the render below, because a DIAGRAM body is drawn to a width and that happens on the
  // way in. The layers under this one still receive it as a value and never probe for it.
  const limit = column?.width ?? platform().width(options);
  // The FORM refuses before any field is read: a payload shape arrived (only a decorator says which), and it must be
  // the ONE this template accepts. Deciding on field names instead was the leak: a table whose first cell spelt
  // `content` fed a view that only ever promised to take a quote. A template expecting NO shape polices none: it
  // reads nothing, a typed FILE may be pure furniture over any payload, and the raw-over-hollow rulings below are
  // what already govern it.
  if (dressing?.payload !== undefined && payload !== null && dressing.payload !== payload) {
    throw new Error(`view ${name}: a ${dressing.payload} payload, and this view takes ${payload}`);
  }
  // A diagram is fed by its fence ALONE, so string data (the fenced view: block's flat format) refuses too: a source
  // read as key-value pairs is debris here and raw text everywhere else, while the decorator's fence stays a diagram
  // that draws itself on any forge.
  if (diagram && dressing?.payload !== PAYLOAD_FENCE) {
    throw new Error(`view ${name}: a diagram arrives under its own ${FENCE}${DIAGRAM_INFO} fence`);
  }
  if (markdown && dressing?.payload !== PAYLOAD_MARKDOWN) {
    throw new Error(`view ${name}: markdown arrives under its own ${FENCE}${MARKDOWN_INFO} fence`);
  }
  // Either pre-parsed data (callers, tests) or the raw block text (the hook). Parsed here so the view's @fields
  // directive drives the split, and neutralised here because raw block text came from the MESSAGE. A caller handing
  // pre-parsed data owns its own provenance.
  // Rows read a SECOND way, HERE where the template is known: splitting a list is @fields' business, no carrier's.
  // PRE-PARSED data alone: a fenced block's `rows` were split by @fields already, and deriving would move its render.
  let scope: Scope;
  if (typeof data === "string") {
    const read = readData(data, objectLists);
    if (read.stray.length) throw new Error(`view ${name}: no field claims the line "${read.stray[0]}"`);
    scope = inertData(read.data) as Scope;
  } else {
    scope = namedFields(data, objectLists) as Scope;
  }
  // The same body with the author's breaks spent as spaces, for a view that draws ONE band. Derived HERE so every way
  // in yields it (a decorator's quote and a fenced block alike), and never over a diagram, whose lines are its syntax.
  if (!diagram && !markdown && typeof scope[FIELD_CONTENT] === "string" && scope[FIELD_FLOW] === undefined) {
    // A paragraph break DROPS rather than doubling the space: one band is one paragraph however the author spaced it.
    const flow = scope[FIELD_CONTENT].split(NL).filter((l) => l !== "");
    scope = { ...scope, [FIELD_FLOW]: flow.join(" ") };
  }
  let onLight: Scope | undefined;
  if (diagram) {
    // The source arrived RAW (the carrier styles nothing bound for a renderer), and the DRAWING is what gets
    // neutralised: `A{{hexagon}}` is valid diagram source, so the glyphs coming back must reach the template as text
    // a MESSAGE wrote. A renderer absent or refusing THROWS, and the caller's fail-open turns that into the fence
    // shown as written. Spread, never assigned in place: `scope` may still BE the caller's own object.
    const renderDiagram = platform().diagram;
    if (renderDiagram === undefined) throw new Error(`view ${name}: no diagram renderer on this platform`);
    const source = String(scope[FIELD_CONTENT] ?? "");
    const drawnFor = (side?: Background): string =>
      inert(renderDiagram(source, limit, options?.stateDir, undefined, undefined, column?.height, column !== undefined, side));
    // A page that may be on either side is handed both drawings, and shows the one for its own.
    const sides = laysPicture(options);
    scope = { ...scope, [FIELD_CONTENT]: drawnFor(sides ? DARK_BACKGROUND : undefined) };
    if (sides) onLight = { [FIELD_CONTENT]: drawnFor(LIGHT_BACKGROUND) };
  }
  if (markdown) {
    // Raw like the diagram's, and drawn to the same width: the drawing neutralises the message text before it styles.
    scope = { ...scope, [FIELD_CONTENT]: drawMarkdown(String(scope[FIELD_CONTENT] ?? ""), limit) };
  }
  // "Raw over hollow", first two readings (.tayomi/specs/fix/carrier-guards.md). Whether DATA arrived, never whether
  // the template printed: a view drawing literal furniture always puts ink on screen. A template spending no slot is
  // STATIC and renders on empty data, which keeps `[view:welcome]: #` a health check. The carrier's KIND counts as data,
  // because it becomes a field below and a template may spend it alone.
  if (Object.keys(scope).length === 0 && dressing?.type == null) {
    if (typeof data === "string" && data.trim() !== "") {
      throw new Error(`view ${name}: no fields parsed`);
    }
    if (spendsSlots) throw new Error(`view ${name}: nothing to fill its slots`);
  }
  // WHAT ARRIVED, snapshotted before the engine's own bookkeeping joins it below. Injected fields count here and not in
  // the check ABOVE, where the question is whether the author wrote anything.
  const got = Object.keys(injected == null ? scope : { ...scope, ...injected });
  // Merged AFTER the hollow check, so state the model never wrote can never make an otherwise empty block look parsed.
  const full: Scope = injected == null ? scope : { ...scope, ...injected };
  full.__labelWidth = labelWidth;
  // As an ordinary FIELD, so a template can print it or drive its border from it (@frame type warning=fail), the one
  // thing the tone slot cannot do. It OVERRIDES a field of the same name: a block cannot be of two kinds.
  if (dressing?.type != null) full[FIELD_TYPE] = dressing.type;
  const read = new Set<string>();
  full.__read = read;
  let out: string[];
  try {
    const bodyOf = (fields: Scope): string[] =>
      renderBody(body, fields, tables, objectLists, {
        limit,
        viewsPath: dir,
        drawing: [],
        inPicture: options?.inPicture === true,
        figures: options?.withFigures === true,
      });
    out = bodyOf(full);
    // A template declaring no container passes no wrapper, so the fold happens here or nowhere. A stacked cell has to
    // be dealt or its rows print side by side, and a line holding COLUMNS has to be folded even when nothing stacked:
    // its overflow is the tail, which is measured by nothing and therefore bounded by nothing. Left to the terminal,
    // that tail comes back at column ZERO, under the label column and past the bar. Only a line carrying neither still
    // flows at the terminal's own hand, having no column for it to land in the wrong one.
    out = out.flatMap((l) => (holdsCells(l) ? wrapLine(l, limit) : [l]));
    // A view shipping an image IS that image on a picture, as it is beside an @aside.
    if (options?.withFigures === true) out = figureRows(name, dir, out);
    // A diagram is rows that must touch, which a surface laying text out in lines never grants: one image instead.
    const rowsOf = (rows: string[]): string[] => rows.join(NL).split(NL);
    if (onLight !== undefined) out = drawingRows(rowsOf(out), rowsOf(bodyOf({ ...full, ...onLight })));
  } finally {
    // Both are the ENGINE's and `full` may BE the caller's own object, so neither is left on it: a second render of the
    // same data would count `__read` among the fields that ARRIVED, and a stale width hands the next view its
    // predecessor's label column.
    delete full.__read;
    delete full.__labelWidth;
  }
  // Third reading: data ARRIVED and the template read none of it. Decided on what the render actually ASKED the scope
  // for, which is why it runs down here with the output already built and about to be thrown away.
  if (spendsSlots && got.length && !got.some((key) => read.has(key))) {
    throw new Error(`view ${name}: reads none of the fields it was given`);
  }
  // MOST EXPLICIT FIRST: the carrier's own tone, the block's `tone` field (the fenced form's only way in, carrying no
  // attributes), the kind under either name, then what the template declared with @tone. Named nowhere the palette
  // knows, the slot keeps its neutral.
  const cls = toneClass(
    dressing?.tone,
    nameField(full, FIELD_TONE),
    nameField(full, FIELD_TYPE),
    tone
  );
  // These marks exist for the layers above and must never reach a terminal. Inert goes LAST, after renderTags, so what
  // it protected is text by then.
  const drawn = renderTags(fillTone(markCode(out.join("\n")), cls));
  const bare = WRAP_MARKS.reduce((s, m) => s.split(m).join(""), dropInert(drawn));
  // What the host's markdown would restyle goes last of all, on the drawing alone: the prose around it is the host's.
  return { out: inertForHost(inertListOpeners(bare)), read };
}
