import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { flushAllAutosaves } from "@/lib/autosave";

/**
 * Who's looking at the page? Anyone can make an account, but only emails on
 * the `officers` list can edit — the database enforces that; this hook just
 * decides which controls to show.
 */
export function useOfficer() {
  const sb = getSupabase();
  const [session, setSession] = useState<Session | null>(null);
  const [isOfficer, setIsOfficer] = useState(false);
  const [loading, setLoading] = useState(!!sb);

  useEffect(() => {
    if (!sb) return;
    let alive = true;

    const refresh = async (s: Session | null) => {
      if (!alive) return;
      setSession(s);
      if (!s) {
        setIsOfficer(false);
        setLoading(false);
        return;
      }
      const { data, error } = await sb.rpc("is_officer");
      if (!alive) return;
      setIsOfficer(!error && data === true);
      setLoading(false);
    };

    sb.auth.getSession().then(({ data }) => refresh(data.session));
    // Supabase warns against awaiting other calls inside this callback, so defer.
    const { data: sub } = sb.auth.onAuthStateChange((_event, s) => {
      setTimeout(() => void refresh(s), 0);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [sb]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<string | null> => {
      if (!sb) return "Login isn't available yet.";
      const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      return error?.message ?? null;
    },
    [sb],
  );

  /** Returns an error message, "confirm" if an email confirmation was sent, or null. */
  const signUp = useCallback(
    async (email: string, password: string): Promise<string | null> => {
      if (!sb) return "Login isn't available yet.";
      const { data, error } = await sb.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: `${window.location.origin}/officers` },
      });
      if (error) return error.message;
      return data.session ? null : "confirm";
    },
    [sb],
  );

  const signOut = useCallback(async () => {
    // Save anything still being typed while we still have the session.
    await flushAllAutosaves();
    await sb?.auth.signOut();
  }, [sb]);

  return { configured: !!sb, loading, session, isOfficer, signIn, signUp, signOut };
}
