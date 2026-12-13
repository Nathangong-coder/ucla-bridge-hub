import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Eyebrow, PageHeader } from "@/components/Bits";
import ProblemCard from "@/components/resources/ProblemCard";
import { SuitText } from "@/components/resources/HandDiagram";
import {
  LEVELS,
  LEVEL_LABEL,
  LEVEL_ORDER,
  NOVICE,
  PLAY,
  PROBLEMS,
  SKILLS,
  SKILL_LABEL,
  type Level,
  type Link,
} from "@/lib/resources";

const SUIT_FOR: Record<Level, { glyph: string; red: boolean }> = {
  novice: { glyph: "♣", red: false },
  beginner: { glyph: "♦", red: true },
  intermediate: { glyph: "♥", red: true },
  advanced: { glyph: "♠", red: false },
};

const LinkCard = ({ link, tone = "white" }: { link: Link; tone?: "white" | "cream" }) => (
  <a
    href={link.href}
    target="_blank"
    rel="noopener noreferrer"
    className={`group flex h-full flex-col rounded-xl border-2 border-ink p-5 shadow-[3px_4px_0_hsl(var(--ink))] transition-transform duration-200 hover:-translate-y-0.5 ${
      tone === "white" ? "bg-white" : "bg-cream"
    }`}
  >
    <h4 className="font-display text-[1.2rem] leading-tight text-ink group-hover:text-blue">
      {link.name}
    </h4>
    <p className="mt-2 flex-1 font-body text-[0.92rem] leading-relaxed text-ink/70">{link.why}</p>
    <p className="mt-3 inline-flex items-center gap-1.5 font-body text-[0.8rem] font-bold text-blue">
      {link.host}
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </p>
  </a>
);

const Novice = () => (
  <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
    <div>
      <div className="space-y-4 font-body text-[1.05rem] leading-relaxed text-ink/80">
        {NOVICE.intro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <ol className="mt-10 space-y-6">
        {NOVICE.steps.map((s, i) => (
          <li key={s.title} className="flex gap-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-gold font-display text-lg text-ink">
              {i + 1}
            </span>
            <div>
              <h3 className="font-display text-[1.45rem] leading-tight text-ink">{s.title}</h3>
              <p className="mt-1.5 font-body leading-relaxed text-ink/75">
                <SuitText text={s.body} />
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
    <div>
      <Eyebrow className="text-blue">Where to start</Eyebrow>
      <ul className="mt-5 grid gap-4">
        {NOVICE.links.map((l) => (
          <li key={l.name}>
            <LinkCard link={l} />
          </li>
        ))}
      </ul>
    </div>
  </div>
);

const Skills = ({ level }: { level: Exclude<Level, "novice"> }) => {
  const content = LEVELS[level];
  return (
    <>
      <p className="max-w-3xl font-body text-[1.1rem] leading-relaxed text-ink/80">{content.blurb}</p>
      <div className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-8">
        {SKILLS.map((s) => (
          <section key={s} aria-labelledby={`skill-${s}`}>
            <h3 id={`skill-${s}`} className="font-display text-[1.9rem] leading-none text-ink">
              {SKILL_LABEL[s]}
            </h3>
            <p className="mt-3 min-h-[4.5rem] font-body text-[0.95rem] leading-relaxed text-ink/65">
              {content.skills[s].focus}
            </p>
            <ul className="mt-5 grid gap-4">
              {content.skills[s].links.map((l) => (
                <li key={l.name + l.href}>
                  <LinkCard link={l} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
};

/** One level's problems, with a running score. Keyed by level so it resets on switch. */
const ProblemSet = ({ level }: { level: Level }) => {
  const [results, setResults] = useState<Record<string, boolean>>({});
  const problems = PROBLEMS.filter((p) => p.level === level);
  const tried = problems.filter((p) => p.id in results);
  const score = tried.filter((p) => results[p.id]).length;

  return (
    <section className="border-b-2 border-ink bg-cream-deep py-16 md:py-20">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow className="text-blue">Test yourself</Eyebrow>
            <h2 className="mt-3 font-display text-[clamp(2rem,5.5vw,3.2rem)] text-ink">
              {problems.length} {LEVEL_LABEL[level].toLowerCase()} problems.
            </h2>
          </div>
          <p className="rounded-full border-2 border-ink bg-white px-4 py-1.5 font-body text-sm font-bold tabular-nums text-ink" aria-live="polite">
            {score} / {problems.length} right
            {tried.length > 0 && tried.length < problems.length ? ` · ${problems.length - tried.length} to go` : ""}
          </p>
        </div>
        <p className="mt-4 max-w-2xl font-body text-ink/65">
          {level === "novice"
            ? "Quick checks on the rules. Pick an answer to see why."
            : "Standard American, five-card majors, a 15–17 notrump. Pick an answer to see the reasoning."}
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {problems.map((p, i) => (
            <ProblemCard
              key={p.id}
              problem={p}
              number={i + 1}
              onAnswer={(correct) =>
                setResults((r) => {
                  const next = { ...r };
                  if (correct === null) delete next[p.id];
                  else next[p.id] = correct;
                  return next;
                })
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
};

const Resources = () => {
  const [params, setParams] = useSearchParams();
  const requested = params.get("level") as Level | null;
  const level: Level = requested && LEVEL_ORDER.includes(requested) ? requested : "novice";
  const choose = (l: Level) => setParams(l === "novice" ? {} : { level: l }, { replace: true });

  return (
    <>
      <PageHeader
        eyebrow="Resources"
        title={
          <>
            Get better
            <br />
            between Fridays.
          </>
        }
        lede="The best free material for learning bridge on your own, sorted by where you are now. Every level ends with problems to test yourself on."
      />

      {/* -------- Level picker -------- */}
      <div className="sticky top-[70px] z-30 border-b-2 border-ink bg-blue-deep">
        <div className="container">
          <div role="tablist" aria-label="Skill level" className="-mx-4 flex gap-1 overflow-x-auto px-4 py-3 [scrollbar-width:none] sm:mx-0 sm:px-0">
            {LEVEL_ORDER.map((l) => {
              const on = l === level;
              const s = SUIT_FOR[l];
              return (
                <button
                  key={l}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => choose(l)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-lg border-2 px-2.5 py-2 font-body text-[0.82rem] font-bold transition-colors sm:px-4 sm:text-sm ${
                    on ? "border-ink bg-gold text-ink" : "border-transparent text-cream/75 hover:text-cream"
                  }`}
                >
                  <span aria-hidden className={`hidden sm:inline ${on && s.red ? "text-red" : ""}`}>
                    {s.glyph}
                  </span>
                  {LEVEL_LABEL[l]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* -------- What to study -------- */}
      <section className="border-b-2 border-ink bg-cream py-16 md:py-20" role="tabpanel" aria-label={LEVEL_LABEL[level]}>
        <div className="container">
          <Eyebrow className="text-blue">{LEVEL_LABEL[level]}</Eyebrow>
          <h2 className="mt-3 font-display text-[clamp(2rem,5.5vw,3.2rem)] text-ink">
            {level === "novice" ? "What is this game?" : "What to work on"}
          </h2>
          <div className="mt-8">{level === "novice" ? <Novice /> : <Skills level={level} />}</div>
        </div>
      </section>

      <ProblemSet key={level} level={level} />

      {/* -------- Play -------- */}
      <section className="border-b-2 border-ink bg-blue py-16 text-cream md:py-20">
        <div className="container">
          <Eyebrow className="text-gold">At any level</Eyebrow>
          <h2 className="mt-3 font-display text-[clamp(2rem,5.5vw,3.2rem)] text-gold">Then go and play.</h2>
          <p className="mt-4 max-w-2xl font-body text-cream/80">
            Reading gets you started, but you learn bridge by playing hands. All of these are free, or close to it.
          </p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLAY.map((l) => (
              <li key={l.name}>
                <LinkCard link={l} tone="cream" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};

export default Resources;
