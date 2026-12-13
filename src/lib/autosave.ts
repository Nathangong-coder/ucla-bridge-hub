export type SaveStatus = "idle" | "pending" | "saving" | "saved" | "error";

const NOTHING = Symbol("nothing");

/** Every live saver, so "Sign out" can save pending edits before the session goes. */
const live = new Set<Autosaver<unknown>>();

export async function flushAllAutosaves(): Promise<void> {
  await Promise.all([...live].map((s) => s.flush()));
}

/**
 * Debounced save: keeps only the latest value, saves it once typing has
 * paused for `delayMs`, and never runs two saves at once (so an older value
 * can't land after a newer one). `flush` is for "the page is going away".
 */
export class Autosaver<T> {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private pending: T | typeof NOTHING = NOTHING;
  private failed: T | typeof NOTHING = NOTHING;
  private chain: Promise<void> = Promise.resolve();

  constructor(
    private readonly save: (v: T) => Promise<void>,
    private readonly onStatus: (s: SaveStatus) => void,
    private readonly delayMs = 800,
  ) {
    live.add(this as Autosaver<unknown>);
  }

  push(v: T): void {
    this.pending = v;
    this.failed = NOTHING;
    this.onStatus("pending");
    this.clearTimer();
    this.timer = setTimeout(() => void this.flush(), this.delayMs);
  }

  flush(): Promise<void> {
    this.clearTimer();
    if (this.pending === NOTHING) return this.chain;
    const v = this.pending;
    this.pending = NOTHING;
    return this.run(v);
  }

  retry(): Promise<void> {
    if (this.failed === NOTHING) return this.chain;
    const v = this.failed;
    this.failed = NOTHING;
    return this.run(v);
  }

  dispose(): void {
    this.clearTimer();
    this.pending = NOTHING;
    live.delete(this as Autosaver<unknown>);
  }

  /** (Re)start tracking — React may unmount and remount the same saver. */
  track(): void {
    live.add(this as Autosaver<unknown>);
  }

  /** Save whatever is pending, then stop tracking this saver. */
  async close(): Promise<void> {
    live.delete(this as Autosaver<unknown>);
    await this.flush();
  }

  private run(v: T): Promise<void> {
    this.chain = this.chain.then(async () => {
      this.onStatus("saving");
      try {
        await this.save(v);
        // A newer edit may have arrived while this one was saving.
        this.onStatus(this.pending === NOTHING ? "saved" : "pending");
      } catch {
        this.failed = v;
        this.onStatus("error");
      }
    });
    return this.chain;
  }

  private clearTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }
}
