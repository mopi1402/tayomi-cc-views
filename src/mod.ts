// The entry a Claude Code mod imports: the engine drawing a reply's views with the surface's own elements. No Node
// module reaches it, so `scripts/build-mod.mjs` bundles it whole into `dist/mod/`, `native/measure.ts` beside it
// under `MEASURE_MODULE`.

export { nativeViews, MEASURE_MODULE, type NativeConfig, type NativeHost, type On, type ViewRoots } from "./native/hook.js";
// What a host's `inject` reads its zone with, and answers: its module imports nothing but this bundle.
export { stringify, type Scope } from "./scope.js";
