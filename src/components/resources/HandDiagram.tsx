import { displayRanks, suitSegments } from "@/lib/suitText";
import type { Hand } from "@/lib/resources";

/**
 * Renders text with ♥ ♦ in red, the way a printed bridge column does.
 * `onDark` keeps them in the surrounding colour — red on blue is unreadable.
 */
export const SuitText = ({ text, onDark = false }: { text: string; onDark?: boolean }) => (
  <>
    {suitSegments(text).map((s, i) =>
      s.red && !onDark ? (
        <span key={i} className="text-red">
          {s.text}
        </span>
      ) : (
        <span key={i}>{s.text}</span>
      ),
    )}
  </>
);

const ROWS = [
  { key: "S", glyph: "♠", red: false, name: "Spades" },
  { key: "H", glyph: "♥", red: true, name: "Hearts" },
  { key: "D", glyph: "♦", red: true, name: "Diamonds" },
  { key: "C", glyph: "♣", red: false, name: "Clubs" },
] as const;

/** A hand as four suit rows, like a newspaper diagram. */
const HandDiagram = ({ hand, label = "Your hand" }: { hand: Hand; label?: string }) => (
  <div className="inline-block rounded-lg border-2 border-ink bg-white px-4 py-3 shadow-[3px_3px_0_hsl(var(--ink))]">
    <p className="eyebrow mb-1.5 text-ink/45">{label}</p>
    <dl className="space-y-0.5 font-display text-[1.2rem] leading-snug tracking-wide text-ink">
      {ROWS.map((r) => (
        <div key={r.key} className="flex gap-3">
          <dt className={`w-5 ${r.red ? "text-red" : ""}`}>
            <span aria-hidden>{r.glyph}</span>
            <span className="sr-only">{r.name}</span>
          </dt>
          <dd>{displayRanks(hand[r.key])}</dd>
        </div>
      ))}
    </dl>
  </div>
);

export default HandDiagram;
