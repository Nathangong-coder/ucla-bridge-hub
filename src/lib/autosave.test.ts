import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Autosaver, flushAllAutosaves, type SaveStatus } from "./autosave";

describe("Autosaver", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("saves only the last value once typing stops for 800 ms", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const a = new Autosaver<string>(save, () => {});
    a.push("B");
    a.push("Br");
    vi.advanceTimersByTime(500);
    a.push("Bri");
    vi.advanceTimersByTime(799);
    expect(save).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith("Bri");
  });

  it("flush saves the pending value immediately and only once", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const a = new Autosaver<string>(save, () => {});
    a.push("draft");
    await a.flush();
    expect(save).toHaveBeenCalledWith("draft");
    await vi.advanceTimersByTimeAsync(2000);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("flush with nothing pending does nothing", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    await new Autosaver<string>(save, () => {}).flush();
    expect(save).not.toHaveBeenCalled();
  });

  it("reports pending, saving, then saved", async () => {
    const statuses: SaveStatus[] = [];
    const a = new Autosaver<string>(vi.fn().mockResolvedValue(undefined), (s) => statuses.push(s));
    a.push("x");
    await vi.advanceTimersByTimeAsync(800);
    expect(statuses).toEqual(["pending", "saving", "saved"]);
  });

  it("ends in error when the save fails, and retry re-sends the same value", async () => {
    const statuses: SaveStatus[] = [];
    const save = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
    const a = new Autosaver<string>(save, (s) => statuses.push(s));
    a.push("summary");
    await vi.advanceTimersByTimeAsync(800);
    expect(statuses.at(-1)).toBe("error");
    await a.retry();
    expect(save).toHaveBeenLastCalledWith("summary");
    expect(statuses.at(-1)).toBe("saved");
  });

  it("dispose cancels a pending save", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const a = new Autosaver<string>(save, () => {});
    a.push("x");
    a.dispose();
    await vi.advanceTimersByTimeAsync(2000);
    expect(save).not.toHaveBeenCalled();
  });
});

describe("flushAllAutosaves", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("saves every pending edit right away — used before signing out", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const a = new Autosaver<string>(save, () => {});
    a.push("last words");
    await flushAllAutosaves();
    expect(save).toHaveBeenCalledWith("last words");
    await a.close();
  });

  it("forgets savers once they're closed", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const a = new Autosaver<string>(save, () => {});
    await a.close();
    a.push("after close");
    await flushAllAutosaves();
    expect(save).not.toHaveBeenCalled();
    a.dispose();
  });
});
