export const ATTENDANCE_SHEET_KEY = "attendance_sheet_url";

/**
 * Normalise any Google Sheets link into an embeddable one with the menus
 * hidden. Returns null for anything that isn't a docs.google.com spreadsheet.
 */
export function sheetEmbedUrl(raw: string | null): string | null {
  if (!raw) return null;
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.hostname !== "docs.google.com") return null;
  const m = u.pathname.match(/^\/spreadsheets\/(?:u\/\d+\/)?d\/([\w-]+)/);
  if (!m) return null;
  const gid = u.hash.match(/gid=(\d+)/)?.[1] ?? u.searchParams.get("gid");
  const base = `https://docs.google.com/spreadsheets/d/${m[1]}/edit?rm=minimal`;
  return gid ? `${base}&gid=${gid}#gid=${gid}` : base;
}
