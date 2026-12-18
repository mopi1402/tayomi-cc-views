// Which theme Claude Code is drawing in, which this process cannot see. It matters to the two things this engine draws
// with no colour of their own: an inline code span, which the host resolves through its `permission` palette slot
// (different pixels under each of the six themes), and the neutral pill, a SURFACE that has to turn over with the
// terminal.
//
// Claude Code itself answers `kln ?? COLORFGBG ?? "dark"`, where `kln` is the terminal background it read over OSC 11 at
// startup. That first source is out of reach: it lives in the host's memory, never on disk (probed 2026-08-04), and
// re-asking the terminal means writing the query onto the tty the host reads in raw mode, where the answer lands in
// whichever of the two reads first. So the sources below are the DELIBERATE ones, plus the host's own last two.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { THEME_ENV } from "../data/markup.js";
import { DARK_SIDE, DEFAULT_THEME, LIGHT_SIDE, THEMES, slotIsDark, type Theme } from "../data/theme.js";

/** The two themes a background LUMINANCE can name: it separates light from dark and says nothing finer. */
const BY_BACKGROUND: Record<string, Theme> = { [LIGHT_SIDE]: LIGHT_SIDE, [DARK_SIDE]: DARK_SIDE };

// The host's own config, under the host's own names. Read and never written, and only for this one key.
const CONFIG_DIR_ENV = "CLAUDE_CONFIG_DIR";
const CONFIG_DIR = ".claude";
const SETTINGS_FILE = "settings.json";
const THEME_KEY = "theme";

// The background the TERMINAL declares, in the ancient `fg;bg` form. Claude Code reads the last field as a base-sixteen
// slot and calls 0..6 and 8 dark, which is that palette's own dark half plus its grey.
const BACKGROUND_ENV = "COLORFGBG";
const FIELD_SEP = ";";
const SLOT_FIRST = 0;
const SLOT_LAST = 15;

const isTheme = (v: unknown): v is Theme => THEMES.includes(v as Theme);

/** A name only where it is one THIS version knows: an unknown word falls through to the next source, never to a guess. */
const named = (v: unknown): Theme | undefined => (isTheme(v) ? v : undefined);

function fromSettings(env: NodeJS.ProcessEnv): Theme | undefined {
  const dir = env[CONFIG_DIR_ENV] ?? path.join(os.homedir(), CONFIG_DIR);
  let raw: string;
  try {
    raw = fs.readFileSync(path.join(dir, SETTINGS_FILE), "utf8");
  } catch {
    return undefined; // no host config, or none this process may read
  }
  try {
    const settings = JSON.parse(raw) as Record<string, unknown>;
    // `auto` arrives here like any other word and is not a theme name, so it falls through with no case of its own.
    return named(settings[THEME_KEY]);
  } catch {
    return undefined; // a half-written config is not a theme
  }
}

function fromBackground(env: NodeJS.ProcessEnv): Theme | undefined {
  const declared = env[BACKGROUND_ENV];
  if (declared === undefined) return undefined;
  const field = declared.split(FIELD_SEP).at(-1);
  // An EMPTY field is not a slot, and `Number("")` is zero: read as a number it would declare the darkest background
  // there is. The host guards the same case for the same reason.
  if (field === undefined || field === "") return undefined;
  const slot = Number(field);
  if (!Number.isInteger(slot) || slot < SLOT_FIRST || slot > SLOT_LAST) return undefined;
  return BY_BACKGROUND[slotIsDark(slot) ? DARK_SIDE : LIGHT_SIDE];
}

/**
 * The active theme, most deliberate source first: this engine's own env var, then the theme the host's config NAMES,
 * then the background the terminal declares, then the host's own fallback. Pure in its environment, so the whole chain
 * is drivable from a test without a process to spawn.
 */
export function activeTheme(env: NodeJS.ProcessEnv = process.env): Theme {
  return named(env[THEME_ENV]) ?? fromSettings(env) ?? fromBackground(env) ?? DEFAULT_THEME;
}
