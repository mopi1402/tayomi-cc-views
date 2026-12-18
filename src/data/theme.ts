// The themes Claude Code ships, and the one thing this engine reasons about in a name: its SIDE. Shared by the palette,
// the diagram painter and the reader of the host's config, which must agree on every name.

/** Every theme Claude Code ships. `auto` is deliberately absent: it names a DETECTION, never a palette. */
export const THEMES = ["light", "light-ansi", "light-daltonized", "dark", "dark-ansi", "dark-daltonized"] as const;

export type Theme = (typeof THEMES)[number];

/** What the host itself falls back to, so an engine that knows nothing draws what the host draws. */
export const DEFAULT_THEME: Theme = "dark";

// Every name the host ships is a SIDE, then a variant. The side is the only part of a name this engine reasons about,
// and deriving it rather than listing the light ones is what keeps a seventh theme from needing an edit here.
export const LIGHT_SIDE = "light";
export const DARK_SIDE = "dark";
const SIDE_SEP = "-";

export const isLight = (theme: Theme): boolean => theme.split(SIDE_SEP)[0] === LIGHT_SIDE;

/**
 * The same theme on the OTHER side, its variant kept: a colour drawn on a fill that opposes the terminal needs the
 * value the host would have used had the terminal been that way round. Tabled rather than spelled from the name, so the
 * type proves the pairing is total.
 */
const COUNTERPART: Record<Theme, Theme> = {
  light: "dark",
  "light-ansi": "dark-ansi",
  "light-daltonized": "dark-daltonized",
  dark: "light",
  "dark-ansi": "light-ansi",
  "dark-daltonized": "light-daltonized",
};

export const counterpart = (theme: Theme): Theme => COUNTERPART[theme];

const DARK_SLOT_LAST = 6;
const DARK_SLOT_GREY = 8;

/**
 * Whether a base-sixteen SLOT is on the dark side, read exactly as the host reads it. Exported because the same
 * question is asked of an ink written as a slot, whose pixels belong to the theme and can never be measured.
 */
export const slotIsDark = (slot: number): boolean => slot <= DARK_SLOT_LAST || slot === DARK_SLOT_GREY;
