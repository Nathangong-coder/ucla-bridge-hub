import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { ChunkyLink } from "@/components/Bits";
import PhotoViewer from "@/components/archive/PhotoViewer";
import { photoUrl } from "@/lib/archiveApi";
import { paragraphs, safeHttpUrl, weekLabel, type ArchiveWeek } from "@/lib/archive";

/** The public view of one Friday: what was taught, what it looked like. */
const WeekCard = ({ week }: { week: ArchiveWeek }) => {
  const [open, setOpen] = useState<number | null>(null);
  const doc = safeHttpUrl(week.doc_url);
  const title = week.title || `Week ${week.week}`;

  return (
    <article className="keyline bg-white p-6 md:p-8">
      <p className="eyebrow text-blue">{weekLabel(week)}</p>
      <h3 className="mt-2 font-display text-[1.6rem] leading-tight text-ink md:text-[1.9rem]">
        {title}
      </h3>

      {week.summary ? (
        <div className="mt-4 max-w-prose space-y-3 font-body text-[1rem] leading-relaxed text-ink/75">
          {paragraphs(week.summary).map((p, i) => (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>
      ) : null}

      {week.photos.length ? (
        <ul className="-mx-6 mt-6 flex snap-x gap-3 overflow-x-auto px-6 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-4">
          {week.photos.map((p, i) => (
            <li key={p.id} className="w-[70%] shrink-0 snap-start sm:w-[45%] md:w-auto">
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="block w-full overflow-hidden rounded-lg border-2 border-ink bg-cream-deep transition-transform duration-200 hover:-translate-y-0.5"
              >
                <img
                  src={photoUrl(p.path)}
                  alt={p.caption || `${title}, photo ${i + 1}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {doc ? (
        <div className="mt-7">
          <ChunkyLink href={doc} variant="cream" className="px-5 py-3 text-[0.88rem]">
            Full lesson notes
            <ArrowUpRight className="h-4 w-4" />
          </ChunkyLink>
        </div>
      ) : null}

      <PhotoViewer photos={week.photos} index={open} onClose={() => setOpen(null)} title={title} />
    </article>
  );
};

export default WeekCard;
