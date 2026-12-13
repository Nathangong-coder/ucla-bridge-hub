import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import HandDiagram, { SuitText } from "@/components/resources/HandDiagram";
import { SKILL_LABEL, type Problem } from "@/lib/resources";

/** One multiple-choice problem: pick, lock, reveal the explanation. */
const ProblemCard = ({
  problem,
  number,
  onAnswer,
}: {
  problem: Problem;
  number: number;
  onAnswer: (correct: boolean | null) => void;
}) => {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const right = picked === problem.answer;

  const pick = (i: number) => {
    if (answered) return;
    setPicked(i);
    onAnswer(i === problem.answer);
  };

  const reset = () => {
    setPicked(null);
    onAnswer(null);
  };

  const skill = problem.skill === "rules" ? "The rules" : SKILL_LABEL[problem.skill];

  return (
    <article className="keyline flex h-full flex-col bg-white p-6 md:p-7">
      <p className="eyebrow text-blue">
        {number}. {skill}
      </p>
      <p className="mt-3 font-body text-[1.02rem] leading-relaxed text-ink">
        <SuitText text={problem.prompt} />
      </p>

      {problem.auction ? (
        <p className="mt-4 flex flex-wrap items-center gap-1.5" aria-label="The auction">
          {problem.auction.map((b, i) => (
            <span
              key={i}
              className={`rounded-md border-2 px-2 py-0.5 font-body text-sm font-bold ${
                b === "?" ? "border-blue bg-blue text-cream" : "border-ink/20 bg-cream text-ink"
              }`}
            >
              <SuitText text={b} />
            </span>
          ))}
        </p>
      ) : null}

      {problem.hand ? (
        <div className="mt-5">
          <HandDiagram hand={problem.hand} />
        </div>
      ) : null}

      <div className="mt-6 grid gap-2.5" role="group" aria-label="Answers">
        {problem.options.map((o, i) => {
          const isAnswer = i === problem.answer;
          const isPicked = i === picked;
          const state = !answered
            ? "border-ink/25 bg-cream/40 hover:border-ink hover:bg-white"
            : isAnswer
              ? "border-blue bg-blue text-cream"
              : isPicked
                ? "border-red bg-red/10 text-ink"
                : "border-ink/10 text-ink/40";
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(i)}
              disabled={answered}
              aria-pressed={isPicked}
              className={`flex items-center justify-between gap-3 rounded-lg border-2 px-4 py-3 text-left font-body text-[0.97rem] font-bold transition-colors disabled:cursor-default ${state}`}
            >
              <span>
                <SuitText text={o} onDark={answered && isAnswer} />
              </span>
              {answered && isAnswer ? <Check className="h-4 w-4 shrink-0" aria-label="Correct answer" /> : null}
              {answered && isPicked && !isAnswer ? <X className="h-4 w-4 shrink-0 text-red" aria-label="Your answer" /> : null}
            </button>
          );
        })}
      </div>

      {answered ? (
        <div className="mt-5 flex-1 rounded-lg bg-cream-deep p-4" aria-live="polite">
          <p className={`font-display text-[1.25rem] ${right ? "text-blue" : "text-red"}`}>
            {right ? "Right." : "Not quite."}
          </p>
          <p className="mt-1.5 font-body text-[0.95rem] leading-relaxed text-ink/80">
            <SuitText text={problem.explanation} />
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-3 inline-flex items-center gap-1.5 font-body text-sm font-bold text-ink/55 hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Try again
          </button>
        </div>
      ) : null}
    </article>
  );
};

export default ProblemCard;
