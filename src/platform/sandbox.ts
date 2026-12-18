// The platform as a Claude Code mod's sandbox offers it: no Node, so the views are read through `$.fs` once and held,
// the width is the one each render is handed, and the parser and the diagram renderer are the ones bundled with the mod.

import * as marked from "marked";
import * as mermaid2term from "@tayomi/mermaid2term";
import { VIEW_EXT } from "../data/markup.js";
import { DEFAULT_THEME, isLight } from "../data/theme.js";
import {
  DARK_BACKGROUND,
  drawDiagram,
  LIGHT_BACKGROUND,
  UNASKED_BORDERS,
  UNASKED_THEME,
  type Drawing,
  type DrawingCache,
  type Paint,
} from "../diagram/draw.js";
import { IMAGE_EXT } from "../template/load.js";
import { join, type Platform } from "./platform.js";

/** What a mod's `$.fs` lends the views: a dir's entries, a file's text, a file's bytes in base64. */
export interface SandboxFs {
  list(dir: string): Promise<readonly { name: string; kind: string }[]>;
  read(file: string): Promise<string>;
  bytes(file: string): Promise<string>;
}

const FILE_KIND = "file";

/** A render handed no width, which a hook that knows its viewport never does. */
const NO_VIEWPORT = 80;

/** Mermaid's own look on the default theme's side: a sandbox reads no operator setting. */
const PAINT: Paint = {
  theme: UNASKED_THEME,
  background: isLight(DEFAULT_THEME) ? LIGHT_BACKGROUND : DARK_BACKGROUND,
  borders: UNASKED_BORDERS,
};

/** Held for the session the mod lives in, which redraws a reply on every flush. */
function memoryCache(): DrawingCache {
  const held = new Map<string, Drawing>();
  const keyOf = (key: Parameters<DrawingCache["get"]>[0]): string => JSON.stringify(key);
  return { get: (key) => held.get(keyOf(key)), set: (key, drawing) => void held.set(keyOf(key), drawing) };
}

/** Every view on `views` and its image read once, then a platform answering from them: the core asks synchronously. */
export async function sandboxPlatform(fs: SandboxFs, views: readonly string[]): Promise<Platform> {
  const files = new Map<string, string>();
  const images = new Map<string, string>();
  const listed = new Map<string, string[]>();
  for (const dir of views) {
    const names: string[] = [];
    // A dir the search path names but the disk lacks holds no view, as under Node.
    const entries = await fs.list(dir).catch(() => []);
    for (const { name, kind } of entries) {
      if (kind !== FILE_KIND) continue;
      const file = join(dir, name);
      if (name.endsWith(IMAGE_EXT)) images.set(file, await fs.bytes(file));
      if (!name.endsWith(VIEW_EXT)) continue;
      files.set(file, await fs.read(file));
      names.push(name);
    }
    listed.set(dir, names);
  }
  const held = (from: Map<string, string>, file: string): string => {
    const text = from.get(file);
    if (text === undefined) throw new Error(`cc-views: ${file} was not read into the sandbox`);
    return text;
  };
  const cache = memoryCache();
  return {
    files: {
      exists: (file) => files.has(file) || images.has(file),
      read: (file) => held(files, file),
      readBase64: (file) => held(images, file),
      list: (dir) => listed.get(dir) ?? [],
    },
    viewsDir: () => views[views.length - 1],
    viewsPath: () => [...views],
    width: (options) => (typeof options?.width === "number" ? options.width : NO_VIEWPORT),
    theme: () => DEFAULT_THEME,
    markdown: () => marked,
    diagram: (source, width, _stateDir, direction, _env, height, whole, side) =>
      drawDiagram(mermaid2term, cache, { ...PAINT, background: side ?? PAINT.background }, source, width, direction, height, whole),
  };
}
