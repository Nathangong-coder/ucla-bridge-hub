export type Segment = { text: string; red: boolean };

/** Split text so each suit glyph is its own segment; ♥ and ♦ are red. */
export function suitSegments(text: string): Segment[] {
  return text
    .split(/([♠♥♦♣])/)
    .filter(Boolean)
    .map((t) => ({ text: t, red: t === "♥" || t === "♦" }));
}

/** "KQJT4" → "K Q J 10 4"; a void reads as a dash. */
export function displayRanks(ranks: string): string {
  const r = ranks.replace(/—/g, "");
  return r ? [...r].map((c) => (c === "T" ? "10" : c)).join(" ") : "—";
}
