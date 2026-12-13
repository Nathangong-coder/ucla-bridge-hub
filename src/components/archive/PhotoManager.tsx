import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, ArrowRight, Camera, Loader2, RotateCw, X } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import SaveChip from "@/components/archive/SaveChip";
import { useAutosave } from "@/hooks/useAutosave";
import {
  ARCHIVE_KEY,
  deletePhoto,
  photoUrl,
  updatePhoto,
  uploadPhotos,
} from "@/lib/archiveApi";
import type { ArchivePhoto, ArchiveWeek } from "@/lib/archive";

type Upload = { key: string; file: File; preview: string; error: string | null };

const iconBtn =
  "rounded-md border-2 border-ink bg-white p-1.5 text-ink hover:bg-cream-deep disabled:opacity-30";

/** One saved photo: caption (autosaved), move left/right, delete. */
const PhotoTile = ({
  photo,
  canLeft,
  canRight,
  onMove,
  onDelete,
}: {
  photo: ArchivePhoto;
  canLeft: boolean;
  canRight: boolean;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) => {
  const [caption, setCaption] = useState(photo.caption ?? "");
  const [confirming, setConfirming] = useState(false);
  const { status, push, retry } = useAutosave<string>((c) =>
    updatePhoto(photo.id, { caption: c.trim() || null }),
  );

  return (
    <li className="overflow-hidden rounded-lg border-2 border-ink bg-white">
      <div className="relative">
        <img
          src={photoUrl(photo.path)}
          alt={caption || "Session photo"}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover"
        />
        <div className="absolute inset-x-1.5 top-1.5 flex justify-between">
          <div className="flex gap-1">
            <button type="button" aria-label="Move left" disabled={!canLeft} onClick={() => onMove(-1)} className={iconBtn}>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button type="button" aria-label="Move right" disabled={!canRight} onClick={() => onMove(1)} className={iconBtn}>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {confirming ? (
            <span className="flex gap-1">
              <button type="button" onClick={onDelete} className="rounded-md border-2 border-ink bg-red px-2 font-body text-xs font-bold text-white">
                Delete
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="rounded-md border-2 border-ink bg-white px-2 font-body text-xs font-bold text-ink">
                Keep
              </button>
            </span>
          ) : (
            <button type="button" aria-label="Delete photo" onClick={() => setConfirming(true)} className={iconBtn}>
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 p-2">
        <input
          value={caption}
          onChange={(e) => {
            setCaption(e.target.value);
            push(e.target.value);
          }}
          placeholder="Caption (optional)"
          aria-label="Photo caption"
          className="min-w-0 flex-1 bg-transparent font-body text-sm text-ink placeholder:text-ink/35 focus:outline-none"
        />
        <SaveChip status={status === "saved" ? "idle" : status} onRetry={retry} />
      </div>
    </li>
  );
};

/** Add photos straight from a phone's camera or library; manage the ones there. */
const PhotoManager = ({ week }: { week: ArchiveWeek }) => {
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const refresh = () => void qc.invalidateQueries({ queryKey: ARCHIVE_KEY });

  // Free preview blobs when this card goes away.
  const uploadsRef = useRef(uploads);
  uploadsRef.current = uploads;
  useEffect(() => () => uploadsRef.current.forEach((u) => URL.revokeObjectURL(u.preview)), []);

  const nextPosition = () =>
    week.photos.reduce((m, p) => Math.max(m, p.position), -1) + 1 + uploads.length;

  const send = async (batch: Upload[]) => {
    await uploadPhotos(
      week.id,
      batch.map((u) => u.file),
      nextPosition(),
      (i, r) => {
        const key = batch[i].key;
        // `in` narrowing: the project runs with strict off, where `r.ok` doesn't narrow.
        if ("error" in r) {
          const error = r.error;
          setUploads((us) => us.map((u) => (u.key === key ? { ...u, error } : u)));
        } else {
          URL.revokeObjectURL(batch[i].preview);
          setUploads((us) => us.filter((u) => u.key !== key));
          refresh();
        }
      },
    );
  };

  const onPick = (files: FileList | null) => {
    if (!files?.length) return;
    const batch = [...files].map((file) => ({
      key: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      error: null,
    }));
    setUploads((us) => [...us, ...batch]);
    void send(batch);
    if (input.current) input.current.value = "";
  };

  const retryUpload = (u: Upload) => {
    setUploads((us) => us.map((x) => (x.key === u.key ? { ...x, error: null } : x)));
    void send([{ ...u, error: null }]);
  };

  const dismiss = (u: Upload) => {
    URL.revokeObjectURL(u.preview);
    setUploads((us) => us.filter((x) => x.key !== u.key));
  };

  const move = async (i: number, dir: -1 | 1) => {
    const a = week.photos[i];
    const b = week.photos[i + dir];
    if (!a || !b) return;
    // Positions can collide after deletes; fall back to the list index.
    const pa = a.position === b.position ? i : a.position;
    const pb = a.position === b.position ? i + dir : b.position;
    try {
      await Promise.all([updatePhoto(a.id, { position: pb }), updatePhoto(b.id, { position: pa })]);
    } catch (e) {
      toast.error(`Couldn't reorder: ${(e as Error).message}`);
    }
    refresh();
  };

  const remove = async (p: ArchivePhoto) => {
    try {
      await deletePhoto(p);
    } catch (e) {
      toast.error(`Couldn't delete photo: ${(e as Error).message}`);
    }
    refresh();
  };

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-3">
        <span className="eyebrow text-ink/50">Photos</span>
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-gold px-3.5 py-2 font-body text-sm font-bold text-ink shadow-[2px_2px_0_hsl(var(--ink))] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
        >
          <Camera className="h-4 w-4" /> Add photos
        </button>
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => onPick(e.target.files)}
        />
      </div>

      {week.photos.length || uploads.length ? (
        <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {week.photos.map((p, i) => (
            <PhotoTile
              key={p.id}
              photo={p}
              canLeft={i > 0}
              canRight={i < week.photos.length - 1}
              onMove={(d) => void move(i, d)}
              onDelete={() => void remove(p)}
            />
          ))}
          {uploads.map((u) => (
            <li key={u.key} className="relative overflow-hidden rounded-lg border-2 border-ink bg-white">
              <img src={u.preview} alt="" className="aspect-[4/3] w-full object-cover opacity-50" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-2 text-center">
                {u.error ? (
                  <>
                    <span className="inline-flex items-center gap-1 rounded bg-white/90 px-1.5 font-body text-xs font-bold text-red">
                      <AlertCircle className="h-3.5 w-3.5" /> Upload failed
                    </span>
                    <span className="flex gap-1.5">
                      <button type="button" onClick={() => retryUpload(u)} className="inline-flex items-center gap-1 rounded-md border-2 border-ink bg-gold px-2 py-1 font-body text-xs font-bold text-ink">
                        <RotateCw className="h-3 w-3" /> Retry
                      </button>
                      <button type="button" onClick={() => dismiss(u)} className="rounded-md border-2 border-ink bg-white px-2 py-1 font-body text-xs font-bold text-ink">
                        Remove
                      </button>
                    </span>
                  </>
                ) : (
                  <Loader2 className="h-6 w-6 animate-spin text-ink" aria-label="Uploading" />
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 font-body text-sm text-ink/45">
          No photos yet. On a phone, "Add photos" opens your camera or photo library.
        </p>
      )}
    </div>
  );
};

export default PhotoManager;
