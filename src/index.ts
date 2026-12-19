// The public surface of @tayomi/cc-views.
//
// The engine renders view blocks a model writes inline into coloured terminal output, behind Claude Code's
// MessageDisplay hook. Everything host-specific reaches a render through ONE seam, the DisplayHost a caller hands to
// slice()/transform().
//
// What is exported here and nothing else is the API: a consumer that needs more than this file offers is a design
// conversation, not a deep import.

import { install } from "./platform/platform.js";
import { nodePlatform } from "./platform/node.js";

// A library caller runs under Node: the disk, the terminal and the host's config reach the core through this adapter.
install(nodePlatform);

// The pipeline: one message in, the text to show on screen out.
export { transform, slice, type DisplayHost } from "./pipeline.js";

// What a host configures: names and sources, all defaulted.
export type { RenderOptions } from "./options.js";

// One view rendered by name, for a host that draws outside the hook flow. Dressing is what a carrier learned about the
// zone, so such a host can dress a view exactly like the decorator does.
export { renderView, type Dressing } from "./template/render.js";
export { loadTemplate, VIEWS_PATH_ENV } from "./template/load.js";
export { viewsDir, bundledViewsDir, defaultViewsPath } from "./platform/view-dirs.js";

// The block-data format. Exported because a host may have a second reader of the SAME format (a gate judging the block
// the engine draws): both must share this parser.
export { parseData, type ObjectLists } from "./template/view-data.js";

// The view zones of a message, both carriers, name and data per zone: what that gate JUDGES with, without drawing a
// thing. No template is loaded, so a list arrives unsplit (`@fields` belongs to the template).
export { viewZones, type ViewZone } from "./carrier/zones.js";

// The scope a template resolves against, for a host that injects fields, and the lookup tables a template declares
// (@map, @text) under the one name they share.
export { stringify, type Scope, type Table, type Tables } from "./scope.js";

// The authoring gate, for a host that wants its OWN views swept by its OWN test run rather than by the cli. Exported
// because the cli is a separate process and knows nothing of the tags a host adds (extendTags, above): a host calling
// this in-process has already registered them, so its views are judged against the palette they actually draw with.
export { check, checkAll, failed, report, takes, type Finding, type Swept } from "./check.js";

// The {{tag}} markup, for a host that colours its own lines with the same vocabulary, and the one seam by which a host
// adds tags of its own (process-global, additive).
export {
  renderTags,
  renderCode,
  isTag,
  extendTags,
  ansi256,
  rgb,
  tagMark,
  ANSI_RE,
  tagNames,
  TAG_SUFFIXES,
} from "./style.js";
export type { TagReport } from "./style.js";

// What the engine says about itself, for an agent writing a view and for the generator that freezes the stable half
// into agent/catalogue.json.
export {
  stableCatalogue,
  liveCatalogue,
  type Catalogue,
  type LiveCatalogue,
  type DirectiveDoc,
  type ViewDoc,
} from "./catalogue.js";

// Printed width, for a host that aligns text beside a rendered view.
export { displayWidth } from "@tayomi/utils/terminal";

// A NOTICE a hook says to the operator through the host's `systemMessage`: an accent header over an auto-sized,
// ANSI-aware box, with middleEllipsis as the shears for a row wider than a terminal. The dress the engine's own
// mixed-fleet warning wears, exported so a host with something to say at a session edge does not redraw the box.
export { notice, middleEllipsis } from "@tayomi/cc-system-message";

// The MessageDisplay edge itself: the whole stdin-to-stdout dance for a host with behaviour (runMessageDisplayHook),
// and the process-free storey under it for a host that owns its own edge or a test (handleMessageDisplay).
export {
  runMessageDisplayHook,
  handleMessageDisplay,
  type HostSource,
  type MessageContext,
} from "./hook/runner.js";

// The session edges of the election's roster: a host wires SessionStart, SessionEnd and UserPromptSubmit to these.
// The bookends sign and tear down the fleet; the prompt edge is where a MIXED fleet gets named mid-session. The
// process-free storeys (handle*) are the testable ones.
export {
  runSessionStartHook,
  runSessionEndHook,
  runUserPromptHook,
  handleSessionStart,
  handleSessionEnd,
  handleUserPrompt,
} from "./hook/session.js";
