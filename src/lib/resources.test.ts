import { describe, expect, it } from "vitest";
import {
  LEVELS,
  LEVEL_ORDER,
  NOVICE,
  PLAY,
  PROBLEMS,
  SKILLS,
  cardsIn,
  type Hand,
  type Link,
} from "./resources";

const allLinks = (): Link[] => [
  ...NOVICE.links,
  ...PLAY,
  ...Object.values(LEVELS).flatMap((l) => SKILLS.flatMap((s) => l.skills[s].links)),
];

describe("resource links", () => {
  it("covers bidding, defense and declaring at every level past novice, 2–4 links each", () => {
    for (const level of Object.values(LEVELS)) {
      for (const s of SKILLS) {
        const n = level.skills[s].links.length;
        expect(n).toBeGreaterThanOrEqual(2);
        expect(n).toBeLessThanOrEqual(4);
      }
    }
  });

  it("points declarers at BBO at every level", () => {
    for (const level of Object.values(LEVELS)) {
      expect(level.skills.declaring.links.some((l) => l.href.includes("bridgebase.com"))).toBe(true);
    }
  });

  it("uses https everywhere", () => {
    for (const l of allLinks()) expect(l.href).toMatch(/^https:\/\//);
  });

  it("never links the dead or hijacked domains", () => {
    for (const l of allLinks()) expect(l.href).not.toMatch(/larryco\.com|kantarbridge\.com|bridgemaster\.org/);
  });
});

describe("cardsIn", () => {
  it("counts a ten written as T and ignores a void dash", () => {
    expect(cardsIn({ S: "AKT", H: "—", D: "2", C: "" })).toEqual(["SA", "SK", "ST", "D2"]);
  });
});

describe("practice problems", () => {
  it("has unique ids", () => {
    const ids = PROBLEMS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("always marks a real option as the answer", () => {
    for (const p of PROBLEMS) {
      expect(p.answer).toBeGreaterThanOrEqual(0);
      expect(p.answer).toBeLessThan(p.options.length);
    }
  });

  it("deals legal hands: 13 cards, no card twice between hand and dummy", () => {
    const hands = (p: (typeof PROBLEMS)[number]) => [p.hand, p.dummy].filter(Boolean) as Hand[];
    for (const p of PROBLEMS) {
      const all: string[] = [];
      for (const h of hands(p)) {
        const cards = cardsIn(h);
        expect(cards, `${p.id} hand size`).toHaveLength(13);
        all.push(...cards);
      }
      expect(new Set(all).size, `${p.id} duplicate card`).toBe(all.length);
    }
  });

  it("gives every level at least five problems", () => {
    for (const level of LEVEL_ORDER) {
      expect(PROBLEMS.filter((p) => p.level === level).length).toBeGreaterThanOrEqual(5);
    }
  });

  it("keeps novice problems to the rules of the game", () => {
    for (const p of PROBLEMS.filter((q) => q.level === "novice")) expect(p.skill).toBe("rules");
  });

  it("spreads each later level across all three skills", () => {
    for (const level of LEVEL_ORDER.filter((l) => l !== "novice")) {
      const skills = new Set(PROBLEMS.filter((p) => p.level === level).map((p) => p.skill));
      for (const s of SKILLS) expect(skills.has(s)).toBe(true);
    }
  });
});
