// This flush's place in the FLEET, as the carriers read it while they draw: the views another engine won, the part this
// engine plays in the composition, and where its word on a zone goes. Installed by the hook edge, peers.ts electing and
// compose.ts keeping the store on disk, and read here alone, so the carriers never touch the disk. Module state rather
// than an argument threaded through the pipeline: a flush is one synchronous pass in a process of its own. Left
// uninstalled, an engine draws alone, which is all a sandbox ever does.

/**
 * One zone's replacement, as the winner rendered it: the text to splice, and the count of SOURCE lines it consumed.
 * Lines and never an offset, for the same reason the key is an ordinal: the zone's own lines read verbatim on both
 * sides, and they are the one ruler the two walks share.
 */
export interface Piece {
  span: number;
  text: string;
}

/** The two carriers a zone can ride, spelled by the store because the key is the store's own naming. */
export const FENCED_ZONE = "fenced";
export const DECORATED_ZONE = "decorated";
export type ZoneKind = typeof FENCED_ZONE | typeof DECORATED_ZONE;

/**
 * The name a zone's piece is filed under: the carrier, the view, and the zone's ordinal among that view's zones on
 * that carrier, in the order written. Every part is filename-safe by construction: a view name is `[\w-]+` before any
 * carrier engages it, and the parts can never impersonate each other, the ordinal being the one part that is digits.
 */
export function zoneKey(kind: ZoneKind, view: string, ordinal: number): string {
  return `${kind}-${view}-${ordinal}`;
}

let DEFERRED: ReadonlySet<string> = new Set();

/** Install what this flush defers. Empty is the answer for every failure, and empty means DRAW. */
export function setDeferred(names: ReadonlySet<string>): void {
  DEFERRED = names;
}

/** Whether another engine on this machine WON this view's election, so this one leaves the zone for it. */
export function defersView(name: string): boolean {
  return DEFERRED.has(name);
}

/**
 * This flush's part in the COMPOSITION. `off` answers alone, exactly as before the protocol existed. `speaker` renders
 * the zones it wins, publishes each as a piece, and answers NOTHING. `assembler` splices the speakers' pieces into its
 * own render and is the ONE defined answer of the flush, which is what makes the dispatcher's order irrelevant.
 */
export type ComposeRole = "off" | "speaker" | "assembler";

let ROLE: ComposeRole = "off";

/** Install this flush's part in the composition. `off` is the answer for every failure: the behaviour that already ran. */
export function setComposeRole(role: ComposeRole): void {
  ROLE = role;
}

/** This flush's part in the composition, as the election cast it. */
export function composeRole(): ComposeRole {
  return ROLE;
}

/** Where a speaker's word on a zone is kept: a piece it rendered, or the raw verdict on one it declines. */
export interface PieceStore {
  piece(key: string, piece: Piece): void;
  raw(key: string): void;
}

let STORE: PieceStore | null = null;

/** Install the store of the message this flush composes under, or null to stand down. */
export function setStore(store: PieceStore | null): void {
  STORE = store;
}

/**
 * Publish the piece for a zone this SPEAKER won: what it rendered, over the span it consumed. A no-op in every other
 * role, so the carriers call it unconditionally from the exact points where a zone's fate is decided.
 */
export function publishPiece(key: string, span: number, text: string): void {
  if (ROLE === "speaker") STORE?.piece(key, { span, text });
}

/**
 * Publish the RAW verdict for a zone this SPEAKER won and declines: its own fail-open, told to the assembler so the
 * wait ends now instead of at the budget. The zone shows as written, which is what fail-open has always meant.
 */
export function publishRaw(key: string): void {
  if (ROLE === "speaker") STORE?.raw(key);
}

// What the assembler resolved in its pre-pass, read per zone by the carriers as they splice. A key absent from the
// map is a zone settled RAW: left exactly as written.
let PIECES: ReadonlyMap<string, Piece> = new Map();

/** Install what the assembler's pre-pass gathered. */
export function setPieces(pieces: ReadonlyMap<string, Piece>): void {
  PIECES = pieces;
}

/**
 * The piece the ASSEMBLER splices for the zone under `key`, or undefined for a zone left exactly as written: a raw
 * verdict, a wait that expired, or any other role asking. The carriers' one question.
 */
export function pieceFor(key: string): Piece | undefined {
  return ROLE === "assembler" ? PIECES.get(key) : undefined;
}
