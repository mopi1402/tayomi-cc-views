// Where a template comes from.
//
// Kept apart from parse.ts so the parser stays disk-free: a template can be parsed from a string in a test, and this
// module is the only place that knows a .view is a file at all.

import { VIEWS_PATH_ENV, VIEW_EXT } from "../data/markup.js";
import { join, platform } from "../platform/platform.js";
import { parseTemplate, type Template } from "./parse.js";

export { VIEWS_PATH_ENV, VIEW_EXT };

/** Spelling a `.view` path is this module's job alone. */
export const viewFile = (dir: string, name: string): string => join(dir, name + VIEW_EXT);

/**
 * Every view a directory holds, sorted so a generated catalogue reads the same twice. A directory that does not exist
 * yields nothing rather than throwing: a search path routinely names one.
 */
export function listViews(dir: string): string[] {
  try {
    return platform()
      .files.list(dir)
      .filter((file) => file.endsWith(VIEW_EXT))
      .map((file) => file.slice(0, -VIEW_EXT.length))
      .sort();
  } catch {
    return [];
  }
}

/** The names one engine DECLARES to the election: every view its search path resolves, each name once. */
export function declaredViews(searchPath: string[] = platform().viewsPath()): string[] {
  return [...new Set(searchPath.flatMap(listViews))];
}

/** The image a view may ship beside itself, for a client that shows pictures rather than its rows. */
export const IMAGE_EXT = ".png";
/** What a view's image is carried as: the prefix a surface taking bare bytes drops. */
export const IMAGE_URI = "data:image/png;base64,";

/** The image beside the view a name resolves to, as a data URI: a shadowing view never wears the shadowed one's. */
export function viewImage(name: string, dirs: string[]): string | undefined {
  const { files } = platform();
  const dir = dirs.find((d) => files.exists(viewFile(d, name)));
  const file = dir && join(dir, name + IMAGE_EXT);
  return file && files.exists(file) ? IMAGE_URI + files.readBase64(file) : undefined;
}

/** The files a (name, type) pair may resolve to, most specific first. */
function candidateFiles(name: string, type?: string): string[] {
  return type ? [`${name}.${type}${VIEW_EXT}`, name + VIEW_EXT] : [name + VIEW_EXT];
}

/**
 * Whether the name resolves to a template on this search path, asked BEFORE a zone opens on it. A view this engine
 * cannot draw is not this engine's zone: withholding one only to re-emit it raw is what overwrote, order permitting,
 * the render a peer holding the template had answered for the same flush (measured 2026-08-12).
 */
export function resolvesView(
  name: string,
  dirs: string | string[] = platform().viewsDir(),
  type?: string
): boolean {
  const list = Array.isArray(dirs) ? dirs : [dirs];
  const { files } = platform();
  return list.some((dir) => candidateFiles(name, type).some((file) => files.exists(join(dir, file))));
}

// An ORDERED search path, first hit wins. The LAST dir is read unconditionally rather than existence-checked, so a view
// found nowhere fails with a real path a human can act on.
//
// A TYPE resolves here too, as a file: within ONE dir `<name>.<type>.view` beats `<name>.view`, and PATH ORDER outranks
// that specificity, because whoever owns the earlier dir owns the view's look, whole. An unknown type lands on the
// default form rather than an error: a semantic name the template does not know is still true information.
export function loadTemplate(
  name: string,
  dirs: string | string[] = platform().viewsDir(),
  type?: string
): Template {
  const list = Array.isArray(dirs) ? dirs : [dirs];
  if (list.length === 0) throw new Error(`view ${name}: the views search path is empty`);
  const { files } = platform();
  for (const dir of list.slice(0, -1)) {
    for (const file of candidateFiles(name, type)) {
      const candidate = join(dir, file);
      if (files.exists(candidate)) return parseTemplate(files.read(candidate));
    }
  }
  const last = list[list.length - 1];
  if (type) {
    const typed = join(last, candidateFiles(name, type)[0]);
    if (files.exists(typed)) return parseTemplate(files.read(typed));
  }
  return parseTemplate(files.read(viewFile(last, name)));
}
