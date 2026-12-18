// The mod as a host ships it, built once here: the engine, the diagram renderer and the surface module, each a file a
// host lays beside its own hooks module. Run after tsc (`pnpm build`), which wrote the MEASURE_MODULE this reads.
//
// Two rules of Claude Code shape it. It reads no hooks module file past 1 MiB, and the renderer alone comes near
// that, so it ships minified in a file of its own. And it reads `$` and `on` off the source of every file that hooks,
// so the engine keeps its names: a minifier renaming them is a module the engine refuses.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rolldown } from "rolldown";

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(REPO, "dist", "mod");
const { MEASURE_MODULE } = await import(path.join(REPO, "dist", "native", "hook.js"));

/** What a host's hooks module imports `nativeViews` from. */
const ENGINE_FILE = "cc-views.mjs";
const RENDERER_PKG = "@tayomi/mermaid2term";
const RENDERER_FILE = "cc-views-mermaid.mjs";
/** The largest hooks module file Claude Code reads (`claude plugin validate`, 2.1.319). */
const MODULE_MAX_BYTES = 1024 * 1024;

const resolve = { extensionAlias: { ".js": [".ts", ".js"] }, mainFields: ["module", "main"], conditionNames: ["import", "default"] };
const base = { cwd: REPO, platform: "neutral", resolve };
const local = (file) => `./${file}`;

const renderer = await rolldown({ ...base, input: fileURLToPath(import.meta.resolve(RENDERER_PKG)) });
await renderer.write({ file: path.join(OUT, RENDERER_FILE), format: "esm", minify: true });

const engine = await rolldown({ ...base, input: path.join(REPO, "src", "mod.ts"), external: [RENDERER_PKG] });
await engine.write({ file: path.join(OUT, ENGINE_FILE), format: "esm", paths: { [RENDERER_PKG]: local(RENDERER_FILE) } });

const measure = await rolldown({ ...base, input: path.join(REPO, "src", "native", "measure.ts") });
await measure.write({ file: path.join(OUT, path.basename(MEASURE_MODULE)), format: "esm" });

for (const file of fs.readdirSync(OUT)) {
  const bytes = fs.statSync(path.join(OUT, file)).size;
  if (bytes > MODULE_MAX_BYTES) {
    console.error(`build-mod: ${file} is ${bytes} bytes, past the ${MODULE_MAX_BYTES} Claude Code reads`);
    process.exit(1);
  }
}
