// The plugin's mod: the engine built in dist/mod/, which the assembly lays beside this file, drawing the project's
// views and the ones the plugin ships.
import type { Register } from "claude-code";
import { nativeViews } from "./cc-views.mjs";

export const register: Register = (on) => nativeViews(on, {});
