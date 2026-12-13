import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { photoUrl } from "@/lib/archiveApi";
import type { ArchivePhoto } from "@/lib/archive";

/** Full-screen photo viewer: arrows, keyboard, and swipe on a phone. */
const PhotoViewer = ({
  photos,
  index,
  onClose,
  title,
}: {
  photos: ArchivePhoto[];
  index: number | null;
  onClose: () => void;
  title: string;
}) => {
  const [i, setI] = useState(index ?? 0);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    if (index !== null) setI(index);
  }, [index]);

  const go = (d: number) => setI((v) => (v + d + photos.length) % photos.length);
  const photo = photos[i];
  const many = photos.length > 1;

  return (
    <Dialog open={index !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="max-w-[min(96vw,1200px)] border-2 border-ink bg-ink p-0 text-cream sm:rounded-xl [&>button]:hidden"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "ArrowRight") go(1);
        }}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {photo ? (
          <figure
            className="relative"
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null || !many) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <img
              src={photoUrl(photo.path)}
              alt={photo.caption || title}
              className="max-h-[82vh] w-full rounded-t-xl object-contain"
            />
            <figcaption className="flex items-center justify-between gap-4 px-5 py-3 font-body text-sm text-cream/80">
              <span>{photo.caption || " "}</span>
              {many ? (
                <span className="shrink-0 tabular-nums text-cream/50">
                  {i + 1} / {photos.length}
                </span>
              ) : null}
            </figcaption>
            {many ? (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-cream p-2 text-ink"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-cream p-2 text-ink"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            ) : null}
          </figure>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 rounded-full border-2 border-ink bg-gold p-1.5 text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default PhotoViewer;
