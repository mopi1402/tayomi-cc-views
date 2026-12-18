// The platform as Node offers it: the disk, the terminal probe, the host's config and the packages this one installed.
// Installed by every Node edge (the library entry, the hook runner, the session edge, the cli) before it draws.

import fs from "node:fs";
// Aliased for the reason view-dirs.ts gives: a host's bundle banner may declare the plain name already.
import { createRequire as requireFrom } from "node:module";
import type * as Marked from "marked";
import { renderDiagram } from "../diagram/node.js";
import type { Platform } from "./platform.js";
import { activeTheme } from "./theme.js";
import { maxBoxWidth } from "./tty-width.js";
import { defaultViewsPath, viewsDir } from "./view-dirs.js";

/** Pinned to the release the host bundles: host-markdown.ts says why. */
const PARSER_PKG = "marked";

let parser: typeof Marked | undefined;

export const nodePlatform: Platform = {
  files: {
    exists: (file) => fs.existsSync(file),
    read: (file) => fs.readFileSync(file, "utf8"),
    readBase64: (file) => fs.readFileSync(file).toString("base64"),
    list: (dir) => fs.readdirSync(dir),
  },
  viewsDir,
  viewsPath: defaultViewsPath,
  width: maxBoxWidth,
  theme: () => activeTheme(),
  // Required on the first drawing of a process, so a message with no view never pays for the parser.
  markdown: () => (parser ??= requireFrom(import.meta.url)(PARSER_PKG) as typeof Marked),
  diagram: renderDiagram,
};
