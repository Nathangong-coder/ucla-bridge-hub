/**
 * The archive's shape, and the pure helpers that sort it for display.
 * Kept free of React and Supabase so it can be tested on its own.
 */

export type Quarter = "fall" | "winter" | "spring" | "summer";

/** Calendar order within an academic year. */
export const QUARTERS: Quarter[] = ["fall", "winter", "spring", "summer"];

export const QUARTER_LABEL: Record<Quarter, string> = {
  fall: "Fall",
  winter: "Winter",
  spring: "Spring",
  summer: "Summer",
};

export const MIN_WEEK = 0;
export const MAX_WEEK = 11;

export type ArchivePhoto = {
  id: string;
  week_id: string;
  path: string;
  caption: string | null;
  position: number;
  created_at?: string;
};

export type ArchiveWeek = {
  id: string;
  /** Start year: 2026 means the 2026–27 academic year. */
  academic_year: number;
  quarter: Quarter;
  week: number;
  session_date: string | null;
  title: string;
  summary: string;
  doc_url: string | null;
  created_at: string;
  photos: ArchivePhoto[];
};

export type QuarterGroup = { quarter: Quarter; weeks: ArchiveWeek[] };
export type YearGroup = { year: number; quarters: QuarterGroup[] };

export function formatAcademicYear(y: number): string {
  return `${y}–${String((y + 1) % 100).padStart(2, "0")}`;
}

/** The calendar year a quarter actually happens in, for headings like "Winter 2027". */
export function quarterCalendarYear(academicYear: number, q: Quarter): number {
  return q === "fall" ? academicYear : academicYear + 1;
}

const desc = (a: string | null, b: string | null) => (b ?? "").localeCompare(a ?? "");

function compareWeeks(a: ArchiveWeek, b: ArchiveWeek): number {
  return b.week - a.week || desc(a.session_date, b.session_date) || desc(a.created_at, b.created_at);
}

function comparePhotos(a: ArchivePhoto, b: ArchivePhoto): number {
  return (
    a.position - b.position ||
    (a.created_at ?? "").localeCompare(b.created_at ?? "") ||
    a.id.localeCompare(b.id)
  );
}

/**
 * Move photo `i` one place left or right. Returns the new position of every
 * photo whose position changes — renumbering all of them (0, 1, 2…) so any
 * earlier ties or gaps can't make the move a no-op.
 */
export function movePhoto(
  photos: ArchivePhoto[],
  i: number,
  dir: -1 | 1,
): { id: string; position: number }[] {
  const j = i + dir;
  if (j < 0 || j >= photos.length) return [];
  const order = [...photos];
  [order[i], order[j]] = [order[j], order[i]];
  return order
    .map((p, position) => ({ id: p.id, position, was: p.position }))
    .filter((p) => p.position !== p.was)
    .map(({ id, position }) => ({ id, position }));
}

/** Years newest first; within a year, the latest quarter first; weeks newest first. */
export function groupWeeks(weeks: ArchiveWeek[]): YearGroup[] {
  const years = new Map<number, Map<Quarter, ArchiveWeek[]>>();
  for (const w of weeks) {
    const quarters = years.get(w.academic_year) ?? new Map<Quarter, ArchiveWeek[]>();
    years.set(w.academic_year, quarters);
    const list = quarters.get(w.quarter) ?? [];
    quarters.set(w.quarter, list);
    list.push({ ...w, photos: [...w.photos].sort(comparePhotos) });
  }
  return [...years.entries()]
    .sort(([a], [b]) => b - a)
    .map(([year, quarters]) => ({
      year,
      quarters: [...QUARTERS]
        .reverse()
        .filter((q) => quarters.has(q))
        .map((q) => ({ quarter: q, weeks: quarters.get(q)!.sort(compareWeeks) })),
    }));
}

export function nextWeekNumber(weeks: ArchiveWeek[]): number {
  if (weeks.length === 0) return 1;
  return Math.min(MAX_WEEK, Math.max(...weeks.map((w) => w.week)) + 1);
}

/** UCLA's year turns over in the fall; anything from September on is the new year. */
export function currentAcademicYear(d: Date): number {
  return d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1;
}

/** Only http(s) links get rendered — anything else an officer types is ignored. */
export function safeHttpUrl(s: string | null): string | null {
  const t = s?.trim();
  if (!t) return null;
  try {
    const u = new URL(t);
    return u.protocol === "https:" || u.protocol === "http:" ? t : null;
  } catch {
    return null;
  }
}

/** "Week 3 · Oct 16". Dates are stored as YYYY-MM-DD and parsed as local, so they don't shift a day. */
export function weekLabel(w: Pick<ArchiveWeek, "week" | "session_date">): string {
  if (!w.session_date) return `Week ${w.week}`;
  const [y, m, d] = w.session_date.split("-").map(Number);
  const date = new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `Week ${w.week} · ${date}`;
}

export function paragraphs(s: string): string[] {
  return s
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
