import { describe, expect, it } from "vitest";
import { displayRanks, suitSegments } from "./suitText";

describe("suitSegments", () => {
  it("marks hearts and diamonds red and leaves the rest plain", () => {
    expect(suitSegments("Lead the ♥K or ♠2")).toEqual([
      { text: "Lead the ", red: false },
      { text: "♥", red: true },
      { text: "K or ", red: false },
      { text: "♠", red: false },
      { text: "2", red: false },
    ]);
  });

  it("returns plain text untouched", () => {
    expect(suitSegments("3NT")).toEqual([{ text: "3NT", red: false }]);
  });
});

describe("displayRanks", () => {
  it("spells the ten and spaces the cards", () => {
    expect(displayRanks("KQJT4")).toBe("K Q J 10 4");
  });
  it("shows a void as a dash", () => {
    expect(displayRanks("")).toBe("—");
    expect(displayRanks("—")).toBe("—");
  });
});
