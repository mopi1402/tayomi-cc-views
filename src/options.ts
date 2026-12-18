// What a HOST configures about the engine, per call: everything here has a generic default, so a caller passing nothing
// gets a working engine. Distinct from DisplayHost (pipeline.ts), which carries host BEHAVIOUR; options carry host
// NAMES and sources. The palette is deliberately not here, see style.extendTags.

export interface RenderOptions {
  /**
   * Ordered template dirs, first hit wins. The ORDER is the caller's policy: a consumer whose own templates must shadow
   * the built-ins lists its dir first. Default: the platform's search path, defaultViewsPath() of platform/view-dirs.ts under Node.
   */
  viewsPath?: string[];
  /**
   * The box width ceiling, or where to get it. A NUMBER is a forced ceiling (what an oracle sets so a verdict never
   * depends on the window it ran in). A FUNCTION is a width source standing in for the ps-probe: it returns terminal
   * columns, or null to fall through to the probe. See platform/tty-width.ts for the resolution order.
   */
  width?: number | (() => number | null);
  /** Env var read as a forced ceiling before any width source. Default CC_VIEWS_WIDTH. */
  widthEnv?: string;
  /**
   * Where the engine's scratch lives (per-message stream state, the probed width cache). Default os.tmpdir()/cc-views.
   * Two hosts on one machine that must not share stream state pass two dirs.
   */
  stateDir?: string;
  /** Draw every view as one markdown image, for a client showing no ANSI; its bands ignore `width`. */
  picture?: boolean;
  /**
   * Lay every zone out with elements of the host's own, as a Claude Code mod does: handed each zone drawn, it returns
   * what the message carries in the zone's place. With `picture`, each zone is drawn as for one; without, as for a
   * terminal. `written` is the zone as its author wrote it, where the host's surface draws that itself: a diagram's fence.
   */
  lay?: (zone: string, written?: string) => string;
  /** With `lay`: the host shows a view's image itself, so its cells leave blank and marked, on a terminal too. */
  images?: boolean;
}

/** The engine's own draws: a host setting `inPicture` alone would send a picture's marks to a terminal. */
export interface DrawOptions extends RenderOptions {
  inPicture?: boolean;
  /** A view's image is marked over its cells, the art left out: a picture always, a laid zone where its host asks. */
  withFigures?: boolean;
}
