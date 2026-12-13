import { AlertCircle, Check, Loader2 } from "lucide-react";
import type { SaveStatus } from "@/lib/autosave";

/** Small "Saving… / Saved / Couldn't save" indicator for autosaved fields. */
const SaveChip = ({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) => {
  if (status === "idle") return null;
  if (status === "error") {
    return (
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 rounded-full border-2 border-red bg-white px-2.5 py-0.5 font-body text-xs font-bold text-red"
      >
        <AlertCircle className="h-3.5 w-3.5" /> Couldn't save — retry
      </button>
    );
  }
  const saved = status === "saved";
  return (
    <span
      role="status"
      className="inline-flex items-center gap-1.5 font-body text-xs font-bold text-ink/50"
    >
      {saved ? (
        <Check className="h-3.5 w-3.5 text-blue" />
      ) : (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      )}
      {saved ? "Saved" : "Saving…"}
    </span>
  );
};

export default SaveChip;
