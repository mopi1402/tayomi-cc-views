// Where a search path STARTS on disk: the package's own views, a plugin's, the project's, the operator's. Node's alone,
// since only an installed package has a directory to find; the core is handed the answer through the platform port.

import fs from "node:fs";
// Aliased, and that is not cosmetic: a host bundling the engine commonly prepends `import { createRequire } from
// "node:module"` as an interop banner (esbuild's documented recipe), and a bundle declaring the name twice is a
// SyntaxError before a line runs.
import { createRequire as requireFrom } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ENGINE_NAME } from "../data/engine.js";
import { PROJECT_DIR_ENV, VIEWS_DIR, VIEWS_PATH_ENV } from "../data/markup.js";

// Inside a plugin hook the views ship beside the bundle and CLAUDE_PLUGIN_ROOT is always set by the host, so that path
// is authoritative.
export function viewsDir(): string {
  const root = process.env.CLAUDE_PLUGIN_ROOT;
  if (root) return path.join(root, VIEWS_DIR);
  return bundledViewsDir();
}

// Searched UPWARDS: the source tree, the compiled dist/ and an npm-installed copy sit at different depths under the
// package root, so the search counts nothing.
const MAX_HOPS = 5;

// Asking Node where the package is INSTALLED is the one question that keeps a right answer from inside a host's bundle,
// where a path relative to this module has none: a bundler rewrites import.meta.url into its own output, so the walk
// would measure the HOST's tree.

/** Whether `dir` is the root of THIS package, judged on the manifest lying in it. */
function isPackageRoot(dir: string): boolean {
  try {
    const manifest: unknown = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
    return (manifest as { name?: unknown }).name === ENGINE_NAME;
  } catch {
    return false;
  }
}

// The manifest check is what makes the answer OURS: a host that bundles the engine has its own views/ one hop above the
// bundle, and returning that directory is how the engine used to claim the host's templates as its own, silently.
function packageViewsAbove(from: string): string | null {
  let dir = from;
  for (let hop = 0; hop < MAX_HOPS; hop++) {
    const candidate = path.join(dir, VIEWS_DIR);
    if (fs.existsSync(candidate) && isPackageRoot(dir)) return candidate;
    dir = path.dirname(dir);
  }
  return null;
}

export function bundledViewsDir(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  // By NAME first, which answers for an ordinary install AND from inside a host's bundle, since the package still lies
  // in the host's node_modules either way.
  try {
    const resolved = packageViewsAbove(
      path.dirname(requireFrom(import.meta.url).resolve(ENGINE_NAME)),
    );
    if (resolved) return resolved;
  } catch {
    // Not resolvable from here (no node_modules to reach). The walk below still answers for a checkout of this repo,
    // where no package is installed at all.
  }
  const walked = packageViewsAbove(here);
  if (walked) return walked;
  // Nothing found. Name a path under THIS module, never one belonging to the host, so the read that follows fails with
  // something a human can act on (docs/architecture/display-host.md).
  return path.join(here, VIEWS_DIR);
}

// The DEFAULT search path: the adopter's explicit dirs first (CC_VIEWS_PATH, split like PATH), then the project's own
// views/, then the plugin resolution above. First hit wins, so a project template naming a standard view OVERRIDES it:
// the order IS the override contract. The project is found from CLAUDE_PROJECT_DIR, the cwd only without it: a hook
// inherits the session's cwd, and one `cd` into a subdir made every project view vanish.
export function defaultViewsPath(): string[] {
  const configured = process.env[VIEWS_PATH_ENV] ?? "";
  const dirs = configured.split(path.delimiter).filter((dir) => dir !== "");
  const projectRoot = process.env[PROJECT_DIR_ENV] || process.cwd();
  const search = [...dirs, path.join(projectRoot, VIEWS_DIR), viewsDir()];
  // The package's own views close the path UNCONDITIONALLY (under a plugin root they would otherwise never be
  // consulted), and every earlier dir can still shadow them.
  const bundled = bundledViewsDir();
  if (search[search.length - 1] !== bundled) search.push(bundled);
  return search;
}
