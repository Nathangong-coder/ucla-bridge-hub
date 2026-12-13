import { useLayoutEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Minus, Plus, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/sonner";
import SaveChip from "@/components/archive/SaveChip";
import PhotoManager from "@/components/archive/PhotoManager";
import { useAutosave } from "@/hooks/useAutosave";
import { ARCHIVE_KEY, deleteWeek, updateWeek, type WeekPatch } from "@/lib/archiveApi";
import { MAX_WEEK, MIN_WEEK, safeHttpUrl, type ArchiveWeek } from "@/lib/archive";

type Form = {
  week: number;
  session_date: string;
  title: string;
  summary: string;
  doc_url: string;
};

const toPatch = (f: Form): WeekPatch => ({
  week: f.week,
  session_date: f.session_date || null,
  title: f.title.trim(),
  summary: f.summary,
  doc_url: f.doc_url.trim() || null,
});

const field =
  "w-full rounded-lg border-2 border-ink/20 bg-cream/40 px-3 py-2.5 font-body text-[1rem] text-ink " +
  "placeholder:text-ink/35 focus:border-blue focus:bg-white focus:outline-none";
const label = "eyebrow mb-1.5 block text-ink/50";

/** The officer's view of a week: every field edits in place and saves itself. */
const WeekEditor = ({ week }: { week: ArchiveWeek }) => {
  const qc = useQueryClient();
  const [form, setForm] = useState<Form>({
    week: week.week,
    session_date: week.session_date ?? "",
    title: week.title,
    summary: week.summary,
    doc_url: week.doc_url ?? "",
  });

  const { status, push, retry } = useAutosave<WeekPatch>(async (patch) => {
    await updateWeek(week.id, patch);
    void qc.invalidateQueries({ queryKey: ARCHIVE_KEY });
  });

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    const next = { ...form, [k]: v };
    setForm(next);
    push(toPatch(next));
  };

  // Grow the summary box with its text — no inner scrollbar on a phone.
  const summaryRef = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = summaryRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 4}px`;
  }, [form.summary]);

  const docBad = form.doc_url.trim() !== "" && !safeHttpUrl(form.doc_url);
  const id = (k: string) => `${week.id}-${k}`;

  const onDelete = async () => {
    try {
      await deleteWeek(week);
      void qc.invalidateQueries({ queryKey: ARCHIVE_KEY });
    } catch (e) {
      toast.error(`Couldn't delete: ${(e as Error).message}`);
    }
  };

  return (
    <article className="keyline bg-white p-5 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <span className={label}>Week</span>
            <div className="flex items-center overflow-hidden rounded-lg border-2 border-ink">
              <button
                type="button"
                aria-label="Earlier week"
                disabled={form.week <= MIN_WEEK}
                onClick={() => set("week", form.week - 1)}
                className="px-3 py-2.5 text-ink hover:bg-cream-deep disabled:opacity-30"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[2.5rem] border-x-2 border-ink py-2 text-center font-display text-xl tabular-nums text-ink">
                {form.week}
              </span>
              <button
                type="button"
                aria-label="Later week"
                disabled={form.week >= MAX_WEEK}
                onClick={() => set("week", form.week + 1)}
                className="px-3 py-2.5 text-ink hover:bg-cream-deep disabled:opacity-30"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div>
            <label htmlFor={id("date")} className={label}>
              Date
            </label>
            <input
              id={id("date")}
              type="date"
              value={form.session_date}
              onChange={(e) => set("session_date", e.target.value)}
              className={`${field} w-auto`}
            />
          </div>
        </div>
        <SaveChip status={status} onRetry={retry} />
      </div>

      <div className="mt-5 space-y-5">
        <div>
          <label htmlFor={id("title")} className={label}>
            Lesson title
          </label>
          <input
            id={id("title")}
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="e.g. Opening 1NT"
            className={`${field} font-display text-[1.3rem]`}
          />
        </div>
        <div>
          <label htmlFor={id("summary")} className={label}>
            Summary
          </label>
          <textarea
            id={id("summary")}
            ref={summaryRef}
            rows={4}
            value={form.summary}
            onChange={(e) => set("summary", e.target.value)}
            placeholder="What we covered, the hand everyone argued about… Leave a blank line between paragraphs."
            className={`${field} resize-none leading-relaxed`}
          />
        </div>
        <div>
          <label htmlFor={id("doc")} className={label}>
            Google Doc link (full notes)
          </label>
          <input
            id={id("doc")}
            type="url"
            inputMode="url"
            value={form.doc_url}
            onChange={(e) => set("doc_url", e.target.value)}
            placeholder="https://docs.google.com/document/d/…"
            aria-invalid={docBad}
            className={field}
          />
          {docBad ? (
            <p className="mt-1.5 font-body text-xs font-bold text-red">
              Link must start with https:// — it won't show on the site until it does.
            </p>
          ) : (
            <p className="mt-1.5 font-body text-xs text-ink/45">
              Set the Doc's sharing to "Anyone with the link can view".
            </p>
          )}
        </div>
      </div>

      <PhotoManager week={week} />

      <div className="mt-7 flex justify-end border-t border-ink/10 pt-4">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 font-body text-sm font-bold text-ink/45 hover:text-red"
            >
              <Trash2 className="h-4 w-4" /> Delete week
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Week {form.week}?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes its summary and all {week.photos.length} photo
                {week.photos.length === 1 ? "" : "s"}. The Google Doc itself isn't touched.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep it</AlertDialogCancel>
              <AlertDialogAction onClick={onDelete} className="bg-red text-white hover:bg-red/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </article>
  );
};

export default WeekEditor;
