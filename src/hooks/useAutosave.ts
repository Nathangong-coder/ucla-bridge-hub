import { useCallback, useEffect, useRef, useState } from "react";
import { Autosaver, type SaveStatus } from "@/lib/autosave";

/**
 * React wrapper around Autosaver. Flushes on unmount and when the tab is
 * hidden — on a phone that's the screen locking or switching apps, which is
 * exactly when a half-typed summary would otherwise be lost.
 */
export function useAutosave<T>(save: (v: T) => Promise<void>, delayMs = 800) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const saveRef = useRef(save);
  saveRef.current = save;

  const saverRef = useRef<Autosaver<T> | null>(null);
  if (!saverRef.current) {
    saverRef.current = new Autosaver<T>((v) => saveRef.current(v), setStatus, delayMs);
  }

  useEffect(() => {
    const saver = saverRef.current!;
    saver.track();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") void saver.flush();
    };
    const onPageHide = () => void saver.flush();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      void saver.close();
    };
  }, []);

  const push = useCallback((v: T) => saverRef.current!.push(v), []);
  const retry = useCallback(() => void saverRef.current!.retry(), []);

  return { status, push, retry };
}
