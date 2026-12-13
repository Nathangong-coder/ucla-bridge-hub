import { describe, expect, it, vi } from "vitest";
import { makeKeepaliveFetch, requireRemoved, requireRows } from "./writeCheck";

describe("requireRows", () => {
  it("throws when a write matched no rows (RLS blocked it or the row is gone)", () => {
    expect(() => requireRows([], "the week")).toThrow(/Not saved/);
    expect(() => requireRows(null, "the week")).toThrow(/Not saved/);
  });
  it("passes when the write touched a row", () => {
    expect(() => requireRows([{ id: "w1" }], "the week")).not.toThrow();
  });
});

describe("requireRemoved", () => {
  it("throws when storage removed fewer files than asked", () => {
    expect(() => requireRemoved(["a.jpg", "b.jpg"], [{ name: "a.jpg" }])).toThrow(/still online/);
    expect(() => requireRemoved(["a.jpg"], [])).toThrow(/still online/);
  });
  it("passes when every file was removed", () => {
    expect(() => requireRemoved(["a.jpg"], [{ name: "a.jpg" }])).not.toThrow();
  });
});

describe("makeKeepaliveFetch", () => {
  it("marks small JSON writes keepalive so they survive the page closing", async () => {
    const base = vi.fn().mockResolvedValue(new Response("{}"));
    await makeKeepaliveFetch(base)("https://x/rest", { method: "PATCH", body: '{"title":"a"}' });
    expect(base.mock.calls[0][1].keepalive).toBe(true);
  });
  it("leaves photo uploads alone (keepalive bodies are capped at 64 KB)", async () => {
    const base = vi.fn().mockResolvedValue(new Response("{}"));
    const blob = new Blob(["x"]);
    await makeKeepaliveFetch(base)("https://x/storage", { method: "POST", body: blob });
    expect(base.mock.calls[0][1].keepalive).toBeUndefined();
  });
  it("leaves very large text bodies alone", async () => {
    const base = vi.fn().mockResolvedValue(new Response("{}"));
    await makeKeepaliveFetch(base)("https://x/rest", { method: "PATCH", body: "x".repeat(70_000) });
    expect(base.mock.calls[0][1].keepalive).toBeUndefined();
  });
});
