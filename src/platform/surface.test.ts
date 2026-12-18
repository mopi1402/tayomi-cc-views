import { describe, it, expect } from "vitest";
import { MOD_ENV } from "../data/markup.js";
import { ENTRYPOINT_ENV, SURFACE_NONE, SURFACE_PICTURE, SURFACE_TERMINAL, surfaceOf, type Surface } from "./surface.js";

const launchedBy = (entrypoint: string): NodeJS.ProcessEnv => ({ [ENTRYPOINT_ENV]: entrypoint });

describe("surfaceOf", () => {
  const cases: Array<[string, Surface]> = [
    ["claude-desktop", SURFACE_PICTURE],
    // Desktop entrypoints where no image was ever seen to render: the original text, never escapes.
    ["claude-desktop-3p", SURFACE_NONE],
    ["local-agent", SURFACE_NONE],
    ["cli", SURFACE_TERMINAL],
    // Only NEAR a desktop name: an unknown client keeps the render it always had.
    ["claude-desktop-beta", SURFACE_TERMINAL],
    ["Claude-Desktop", SURFACE_TERMINAL],
  ];

  it.each(cases)("reads %s as %s", (entrypoint, surface) => {
    expect(surfaceOf(launchedBy(entrypoint))).toBe(surface);
  });

  it("reads no entrypoint at all as a terminal, so a host launching the hook itself keeps its render", () => {
    expect(surfaceOf({})).toBe(SURFACE_TERMINAL);
  });

  const SESSION = "s1";
  const NESTED = "s2";

  it.each(["cli", "claude-desktop"])("leaves the session the mod draws to the mod, launched by %s", (entrypoint) => {
    expect(surfaceOf({ ...launchedBy(entrypoint), [MOD_ENV]: SESSION }, SESSION)).toBe(SURFACE_NONE);
  });

  it("draws a session nested in one the mod draws, which inherits its variable and not its mod", () => {
    expect(surfaceOf({ [MOD_ENV]: SESSION }, NESTED)).toBe(SURFACE_TERMINAL);
    expect(surfaceOf({ [MOD_ENV]: SESSION })).toBe(SURFACE_TERMINAL);
  });
});
