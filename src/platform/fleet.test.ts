// The flush state the carriers read, with no disk under it: a store is whatever the edge installs, so one in memory
// shows what reaches it. Where a sandbox installs nothing, every question answers "draw alone".

import { describe, it, expect, afterEach } from "vitest";
import {
  DECORATED_ZONE,
  FENCED_ZONE,
  composeRole,
  defersView,
  pieceFor,
  publishPiece,
  publishRaw,
  setComposeRole,
  setDeferred,
  setPieces,
  setStore,
  zoneKey,
  type ComposeRole,
  type Piece,
  type PieceStore,
} from "./fleet.js";

const VIEW = "tldr";
const AT = zoneKey(DECORATED_ZONE, VIEW, 0);
const SPAN = 3;
const PIECE: Piece = { span: SPAN, text: "drawn" };
const ROLES: ComposeRole[] = ["off", "speaker", "assembler"];

/** A store that keeps what it was handed, in the order handed. */
function memoryStore(): PieceStore & { words: string[] } {
  const words: string[] = [];
  return { words, piece: (key, p) => words.push(`${key}:${p.text}`), raw: (key) => words.push(`${key}:raw`) };
}

afterEach(() => {
  setDeferred(new Set());
  setComposeRole("off");
  setStore(null);
  setPieces(new Map());
});

describe("an engine nobody installed a fleet for", () => {
  it("defers nothing, composes nothing and is owed nothing", () => {
    expect([defersView(VIEW), composeRole(), pieceFor(AT)]).toEqual([false, "off", undefined]);
  });

  it("publishes into nothing, without throwing", () => {
    setComposeRole("speaker");
    expect(() => {
      publishPiece(AT, SPAN, PIECE.text);
      publishRaw(AT);
    }).not.toThrow();
  });
});

describe("a zone's key", () => {
  it("names the carrier, the view and the ordinal, so neither side needs the other's offsets", () => {
    expect(zoneKey(FENCED_ZONE, VIEW, 2)).toBe(`${FENCED_ZONE}-${VIEW}-2`);
    expect(zoneKey(FENCED_ZONE, VIEW, 0)).not.toBe(zoneKey(DECORATED_ZONE, VIEW, 0));
  });
});

describe("the flush an edge installed", () => {
  it("defers exactly the views the election lost", () => {
    setDeferred(new Set([VIEW]));
    expect([defersView(VIEW), defersView("box")]).toEqual([true, false]);
  });

  it("hands the store a speaker's word alone: every other role publishes nothing", () => {
    for (const role of ROLES) {
      const store = memoryStore();
      setStore(store);
      setComposeRole(role);
      publishPiece(AT, SPAN, PIECE.text);
      publishRaw(AT);
      expect(store.words).toEqual(role === "speaker" ? [`${AT}:${PIECE.text}`, `${AT}:raw`] : []);
    }
  });

  it("splices a gathered piece for the assembler alone", () => {
    setPieces(new Map([[AT, PIECE]]));
    const owed = ROLES.map((role) => (setComposeRole(role), pieceFor(AT)));
    expect(owed).toEqual([undefined, undefined, PIECE]);
  });
});
