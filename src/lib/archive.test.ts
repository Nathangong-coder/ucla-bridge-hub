import { describe, expect, it } from "vitest";
import {
  currentAcademicYear,
  formatAcademicYear,
  groupWeeks,
  nextWeekNumber,
  paragraphs,
  safeHttpUrl,
  weekLabel,
  movePhoto,
  type ArchiveWeek,
} from "./archive";

let n = 0;
const wk = (p: Partial<ArchiveWeek>): ArchiveWeek => ({
  id: `w${++n}`,
  academic_year: 2026,
  quarter: "fall",
  week: 1,
  session_date: null,
  title: "",
  summary: "",
  doc_url: null,
  created_at: "2026-10-01T00:00:00Z",
  photos: [],
  ...p,
});

describe("formatAcademicYear", () => {
  it("labels the start year with the next year's last two digits", () => {
    expect(formatAcademicYear(2026)).toBe("2026–27");
  });
  it("wraps the century", () => {
    expect(formatAcademicYear(2099)).toBe("2099–00");
  });
});

describe("groupWeeks", () => {
  it("puts newer academic years first", () => {
    const g = groupWeeks([wk({ academic_year: 2025 }), wk({ academic_year: 2026 })]);
    expect(g.map((y) => y.year)).toEqual([2026, 2025]);
  });

  it("puts the later quarter first within a year", () => {
    const g = groupWeeks([wk({ quarter: "fall" }), wk({ quarter: "winter" })]);
    expect(g[0].quarters.map((q) => q.quarter)).toEqual(["winter", "fall"]);
  });

  it("orders weeks newest first, breaking ties by date then creation", () => {
    const a = wk({ week: 3, session_date: "2026-10-10" });
    const b = wk({ week: 3, session_date: "2026-10-17" });
    const c = wk({ week: 5 });
    const d = wk({ week: 3, session_date: "2026-10-10", created_at: "2026-10-11T00:00:00Z" });
    const weeks = groupWeeks([a, b, c, d])[0].quarters[0].weeks;
    expect(weeks.map((w) => w.id)).toEqual([c.id, b.id, d.id, a.id]);
  });

  it("orders each week's photos by position", () => {
    const w = wk({
      photos: [
        { id: "p2", week_id: "x", path: "b", caption: null, position: 2 },
        { id: "p1", week_id: "x", path: "a", caption: null, position: 1 },
      ],
    });
    expect(groupWeeks([w])[0].quarters[0].weeks[0].photos.map((p) => p.id)).toEqual(["p1", "p2"]);
  });
});

describe("nextWeekNumber", () => {
  it("starts at week 1 for an empty quarter", () => {
    expect(nextWeekNumber([])).toBe(1);
  });
  it("never goes past week 11", () => {
    expect(nextWeekNumber([wk({ week: 10 }), wk({ week: 11 })])).toBe(11);
  });
  it("is one after the latest week", () => {
    expect(nextWeekNumber([wk({ week: 2 }), wk({ week: 4 })])).toBe(5);
  });
});

describe("currentAcademicYear", () => {
  it("rolls over in September", () => {
    expect(currentAcademicYear(new Date(2026, 8, 1))).toBe(2026);
  });
  it("counts winter and spring toward the year that started last fall", () => {
    expect(currentAcademicYear(new Date(2027, 2, 1))).toBe(2026);
  });
});

describe("safeHttpUrl", () => {
  it("rejects javascript: links", () => {
    expect(safeHttpUrl("javascript:alert(1)")).toBeNull();
  });
  it("rejects links without a scheme", () => {
    expect(safeHttpUrl("docs.google.com/x")).toBeNull();
  });
  it("passes https links through", () => {
    expect(safeHttpUrl("https://docs.google.com/d/1")).toBe("https://docs.google.com/d/1");
  });
  it("treats null and blank as no link", () => {
    expect(safeHttpUrl(null)).toBeNull();
    expect(safeHttpUrl("   ")).toBeNull();
  });
});

describe("paragraphs", () => {
  it("splits on blank lines and drops empties", () => {
    expect(paragraphs("a\n\n\n b \n\n")).toEqual(["a", "b"]);
  });
});

describe("weekLabel", () => {
  it("shows just the week when there's no date", () => {
    expect(weekLabel({ week: 3, session_date: null })).toBe("Week 3");
  });
  it("adds the date without shifting it a day", () => {
    expect(weekLabel({ week: 3, session_date: "2026-10-16" })).toBe("Week 3 · Oct 16");
  });
});

describe("movePhoto", () => {
  const ph = (id: string, position: number) => ({ id, week_id: "w", path: id, caption: null, position });

  it("renumbers so tied positions can't block a move, writing only what changed", () => {
    const photos = [ph("a", 1), ph("b", 2), ph("c", 2)];
    // New order a, c, b → positions 0, 1, 2. b is already at 2, so it isn't rewritten.
    expect(movePhoto(photos, 2, -1)).toEqual([
      { id: "a", position: 0 },
      { id: "c", position: 1 },
    ]);
  });

  it("does nothing at the ends", () => {
    expect(movePhoto([ph("a", 0), ph("b", 1)], 0, -1)).toEqual([]);
  });
});

describe("groupWeeks photo ties", () => {
  it("breaks equal positions by upload time so the order is stable", () => {
    const w = wk({
      photos: [
        { id: "late", week_id: "x", path: "b", caption: null, position: 0, created_at: "2026-10-02T00:00:00Z" },
        { id: "early", week_id: "x", path: "a", caption: null, position: 0, created_at: "2026-10-01T00:00:00Z" },
      ],
    });
    expect(groupWeeks([w])[0].quarters[0].weeks[0].photos.map((p) => p.id)).toEqual(["early", "late"]);
  });
});
