/**
 * Supabase quirks that would otherwise fail silently:
 *  - An UPDATE/DELETE blocked by row-level security "succeeds" with zero rows.
 *  - Storage `remove()` without permission "succeeds" having removed nothing.
 * Both would let the editor say "Saved" when nothing changed.
 */

export function requireRows(rows: unknown[] | null, what: string): void {
  if (!rows || rows.length === 0) {
    throw new Error(
      `Not saved — ${what} couldn't be changed. You may have been signed out; refresh and sign in again.`,
    );
  }
}

export function requireRemoved(paths: string[], removed: { name: string }[] | null): void {
  if ((removed?.length ?? 0) < paths.length) {
    throw new Error("The photo file couldn't be deleted, so it's still online. Try again.");
  }
}

/** keepalive requests are capped at 64 KB of body in total; stay well under. */
const KEEPALIVE_MAX = 60_000;

/**
 * Wrap fetch so small text writes (autosaves) carry `keepalive` and finish
 * even if the page is closing — the back button, or a tab swiped away.
 * Photo uploads (Blobs) and large bodies go through unchanged.
 */
export function makeKeepaliveFetch(base: typeof fetch): typeof fetch {
  return (input, init) => {
    const body = init?.body;
    if (typeof body === "string" && body.length < KEEPALIVE_MAX) {
      return base(input, { ...init, keepalive: true });
    }
    return base(input, init);
  };
}
