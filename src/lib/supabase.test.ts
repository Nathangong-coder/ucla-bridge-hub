import { afterEach, describe, expect, it, vi } from "vitest";
import { getSupabase, resetSupabaseForTests } from "./supabase";

describe("getSupabase", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    resetSupabaseForTests();
  });

  it("returns null when the project isn't connected to Supabase", () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
    expect(getSupabase()).toBeNull();
  });

  it("returns the same client every time once configured", () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "public-anon-key");
    const a = getSupabase();
    expect(a).not.toBeNull();
    expect(getSupabase()).toBe(a);
  });
});
