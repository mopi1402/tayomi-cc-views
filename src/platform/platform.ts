// What the machine offers the core, asked HERE and nowhere else. The core runs where Node does not (a Claude Code mod
// draws inside a sandbox with neither its modules nor `process`), so every disk read, every width probe and every
// setting reaches a render through this one port, filled by an adapter at each edge: node.ts for a hook, a cli or a
// library caller.
//
// Installed and never imported for a value: nothing reads it while a module loads, so the order an edge imports in
// never matters, and a core module asking before any edge installed one fails on the spot, by name.

import type * as Marked from "marked";
import type { renderDiagram } from "../diagram/node.js";
import type { Theme } from "../data/theme.js";
import type { RenderOptions } from "../options.js";

/** The files a search path names. Paths are joined with a solidus, which every platform reads. */
export interface Files {
  exists(file: string): boolean;
  read(file: string): string;
  readBase64(file: string): string;
  /** The entries of a directory; throws for one that does not exist. */
  list(dir: string): string[];
}

export interface Platform {
  files: Files;
  /** The one directory a bare template read resolves in. */
  viewsDir(): string;
  /** The ordered search path a render walks when its caller names none. */
  viewsPath(): string[];
  /** The box width ceiling the caller's options resolve to. */
  width(options?: RenderOptions): number;
  theme(): Theme;
  /** The markdown parser the drawing is made inert against: the nearest reading of Claude Code's own. */
  markdown(): typeof Marked;
  /** Absent where no diagram can be drawn: a mermaid zone then stays the fence it was written as. */
  diagram?: typeof renderDiagram;
}

let installed: Platform | undefined;

export function install(platform: Platform): void {
  installed = platform;
}

export function platform(): Platform {
  if (installed === undefined) throw new Error("cc-views: no platform installed, an edge must install one first");
  return installed;
}

/** A solidus join, which Node's own path functions and every sandbox read alike. */
export const join = (dir: string, file: string): string => (dir.endsWith(SEP) ? dir : dir + SEP) + file;
const SEP = "/";
