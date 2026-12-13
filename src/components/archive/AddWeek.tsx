import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { ARCHIVE_KEY, createWeek } from "@/lib/archiveApi";
import {
  QUARTERS,
  QUARTER_LABEL,
  currentAcademicYear,
  formatAcademicYear,
  nextWeekNumber,
  type ArchiveWeek,
  type Quarter,
} from "@/lib/archive";

const dashed =
  "inline-flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/40 " +
  "px-4 py-3 font-body text-sm font-bold text-ink/70 transition-colors hover:border-ink hover:bg-white hover:text-ink disabled:opacity-50";

/** "+ Add week" at the top of a quarter: next week number, blank otherwise. */
export const AddWeek = ({
  year,
  quarter,
  weeks,
}: {
  year: number;
  quarter: Quarter;
  weeks: ArchiveWeek[];
}) => {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const add = async () => {
    setBusy(true);
    try {
      await createWeek({ academic_year: year, quarter, week: nextWeekNumber(weeks) });
      await qc.invalidateQueries({ queryKey: ARCHIVE_KEY });
    } catch (e) {
      toast.error(`Couldn't add a week: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" onClick={add} disabled={busy} className={`${dashed} w-full`}>
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
      Add week {nextWeekNumber(weeks)}
    </button>
  );
};

/** Start a new quarter (and with it, maybe a new academic year). */
export const AddQuarter = ({
  years,
  onCreated,
}: {
  years: number[];
  onCreated: (year: number) => void;
}) => {
  const qc = useQueryClient();
  const now = currentAcademicYear(new Date());
  const options = [...new Set([now + 1, now, now - 1, ...years])].sort((a, b) => b - a);
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(now);
  const [quarter, setQuarter] = useState<Quarter>("fall");
  const [busy, setBusy] = useState(false);

  const create = async () => {
    setBusy(true);
    try {
      await createWeek({ academic_year: year, quarter, week: 1 });
      await qc.invalidateQueries({ queryKey: ARCHIVE_KEY });
      onCreated(year);
      setOpen(false);
    } catch (e) {
      toast.error(`Couldn't add the quarter: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={dashed}>
        <Plus className="h-4 w-4" /> Add a quarter
      </button>
    );
  }

  const select =
    "rounded-lg border-2 border-ink bg-white px-3 py-2 font-body text-sm font-bold text-ink";
  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-xl border-2 border-ink bg-white p-3">
      <select aria-label="Quarter" value={quarter} onChange={(e) => setQuarter(e.target.value as Quarter)} className={select}>
        {QUARTERS.map((q) => (
          <option key={q} value={q}>
            {QUARTER_LABEL[q]}
          </option>
        ))}
      </select>
      <select aria-label="Academic year" value={year} onChange={(e) => setYear(Number(e.target.value))} className={select}>
        {options.map((y) => (
          <option key={y} value={y}>
            {formatAcademicYear(y)}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={create}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-gold px-4 py-2 font-body text-sm font-bold text-ink disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Start with Week 1
      </button>
      <button type="button" onClick={() => setOpen(false)} className="px-2 font-body text-sm font-bold text-ink/50 hover:text-ink">
        Cancel
      </button>
    </div>
  );
};
