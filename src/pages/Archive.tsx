import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PencilLine, RotateCw } from "lucide-react";
import { PageHeader, SuitRule } from "@/components/Bits";
import WeekCard from "@/components/archive/WeekCard";
import WeekEditor from "@/components/archive/WeekEditor";
import { AddQuarter, AddWeek } from "@/components/archive/AddWeek";
import { useOfficer } from "@/hooks/useOfficer";
import { useArchiveWeeks } from "@/lib/archiveApi";
import { getSupabase } from "@/lib/supabase";
import {
  QUARTER_LABEL,
  formatAcademicYear,
  groupWeeks,
  quarterCalendarYear,
} from "@/lib/archive";

const Notice = ({ title, body }: { title: string; body: string }) => (
  <div className="keyline mx-auto max-w-xl bg-white p-8 text-center">
    <SuitRule className="text-ink/30" />
    <h2 className="mt-5 font-display text-[1.7rem] leading-tight text-ink">{title}</h2>
    <p className="mt-3 font-body leading-relaxed text-ink/65">{body}</p>
  </div>
);

const Archive = () => {
  const connected = !!getSupabase();
  const { data: weeks = [], isLoading, isError, error, refetch } = useArchiveWeeks();
  const years = useMemo(() => groupWeeks(weeks), [weeks]);
  const [year, setYear] = useState<number | null>(null);

  // Default to the newest year; keep the choice if it still exists after a refetch.
  useEffect(() => {
    if (years.length && (year === null || !years.some((y) => y.year === year))) {
      setYear(years[0].year);
    }
  }, [years, year]);

  const selected = years.find((y) => y.year === year) ?? years[0];
  const { isOfficer, signOut } = useOfficer();

  return (
    <>
      <PageHeader
        eyebrow="Archive"
        title={
          <>
            Every Friday,
            <br />
            on the record.
          </>
        }
        lede="What we taught each week, what it looked like, and the full notes if you want to catch up on a session you missed."
      />

      {isOfficer ? (
        <div className="sticky top-[70px] z-40 border-b-2 border-ink bg-gold">
          <div className="container flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5 font-body text-sm text-ink">
            <span className="inline-flex items-center gap-2 font-bold">
              <PencilLine className="h-4 w-4" /> Editing on — changes save automatically
            </span>
            <span className="flex gap-4">
              <Link to="/officers" className="font-bold underline-offset-2 hover:underline">
                Officers
              </Link>
              <button type="button" onClick={() => void signOut()} className="font-bold underline-offset-2 hover:underline">
                Sign out
              </button>
            </span>
          </div>
        </div>
      ) : null}

      <section className="min-h-[50vh] border-b-2 border-ink bg-cream py-14 md:py-20">
        <div className="container">
          {isOfficer && !isLoading && !isError ? (
            <div className="mb-10">
              <AddQuarter years={years.map((y) => y.year)} onCreated={setYear} />
            </div>
          ) : null}
          {!connected ? (
            <Notice
              title="The archive isn't connected yet."
              body="Session write-ups and photos will appear here once the club's database is switched on."
            />
          ) : isLoading ? (
            <div className="space-y-6" aria-busy="true" aria-label="Loading the archive">
              {[0, 1].map((i) => (
                <div key={i} className="keyline h-56 animate-pulse bg-white/70" />
              ))}
            </div>
          ) : isError ? (
            <div className="keyline mx-auto max-w-xl bg-white p-8 text-center">
              <h2 className="font-display text-[1.6rem] text-ink">Couldn't load the archive.</h2>
              <p className="mt-2 font-body text-ink/60">{(error as Error)?.message}</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-5 inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-gold px-4 py-2 font-body text-sm font-bold text-ink"
              >
                <RotateCw className="h-4 w-4" /> Try again
              </button>
            </div>
          ) : !selected ? (
            <Notice
              title="The archive starts this quarter."
              body={
                isOfficer
                  ? "Add the first quarter above, then fill in each Friday as it happens."
                  : "Check back after Friday — each session's lesson and photos go up here."
              }
            />
          ) : (
            <>
              {years.length > 1 ? (
                <nav aria-label="Academic year" className="mb-12 flex flex-wrap gap-2.5">
                  {years.map((y) => {
                    const on = y.year === selected.year;
                    return (
                      <button
                        key={y.year}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setYear(y.year)}
                        className={`rounded-full border-2 border-ink px-4 py-1.5 font-body text-sm font-bold tabular-nums transition-colors ${
                          on ? "bg-blue text-cream" : "bg-white text-ink hover:bg-cream-deep"
                        }`}
                      >
                        {formatAcademicYear(y.year)}
                      </button>
                    );
                  })}
                </nav>
              ) : (
                <p className="eyebrow mb-10 text-ink/45">{formatAcademicYear(selected.year)}</p>
              )}

              <div className="space-y-16">
                {selected.quarters.map((q) => (
                  <section key={q.quarter} aria-labelledby={`q-${q.quarter}`}>
                    <h2
                      id={`q-${q.quarter}`}
                      className="mb-6 flex items-baseline gap-3 font-display text-[clamp(1.9rem,5vw,2.8rem)] text-ink"
                    >
                      {QUARTER_LABEL[q.quarter]}{" "}
                      <span className="text-blue">
                        {quarterCalendarYear(selected.year, q.quarter)}
                      </span>
                    </h2>
                    <div className="space-y-6">
                      {isOfficer ? (
                        <AddWeek year={selected.year} quarter={q.quarter} weeks={q.weeks} />
                      ) : null}
                      {q.weeks.map((w) =>
                        isOfficer ? <WeekEditor key={w.id} week={w} /> : <WeekCard key={w.id} week={w} />,
                      )}
                    </div>
                  </section>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default Archive;
