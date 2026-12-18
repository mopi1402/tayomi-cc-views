// Which client shows the answer: ANSI for a terminal, an image for Claude Desktop's chat, nothing for the rest.

import { MOD_ENV } from "../data/markup.js";

/** Claude Code's own name for the client that launched it, set in every child it spawns. */
export const ENTRYPOINT_ENV = "CLAUDE_CODE_ENTRYPOINT";

/** The desktop app's chat, where a view leaves as an image. */
const PICTURE_ENTRYPOINT = "claude-desktop";

/** The entrypoints Claude Code itself groups as the desktop app, read off the 2.1.306 binary. */
const DESKTOP_ENTRYPOINTS: ReadonlySet<string> = new Set([PICTURE_ENTRYPOINT, "claude-desktop-3p", "local-agent"]);

/** What the client shows: ANSI, a markdown image, or neither, in which case the hook answers nothing. */
export const SURFACE_TERMINAL = "terminal";
export const SURFACE_PICTURE = "picture";
export const SURFACE_NONE = "none";
export type Surface = typeof SURFACE_TERMINAL | typeof SURFACE_PICTURE | typeof SURFACE_NONE;

/** An absent or unknown entrypoint is a terminal: it draws, as it always has. The session the mod draws is no one's. */
export function surfaceOf(env: NodeJS.ProcessEnv = process.env, sessionId?: string): Surface {
  if (sessionId !== undefined && env[MOD_ENV] === sessionId) return SURFACE_NONE;
  const entrypoint = env[ENTRYPOINT_ENV] ?? "";
  if (entrypoint === PICTURE_ENTRYPOINT) return SURFACE_PICTURE;
  return DESKTOP_ENTRYPOINTS.has(entrypoint) ? SURFACE_NONE : SURFACE_TERMINAL;
}
