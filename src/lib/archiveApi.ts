import { useQuery } from "@tanstack/react-query";
import { getSupabase, PHOTO_BUCKET } from "@/lib/supabase";
import { resizeImage } from "@/lib/images";
import { requireRemoved, requireRows } from "@/lib/writeCheck";
import type { ArchivePhoto, ArchiveWeek, Quarter } from "@/lib/archive";

export const ARCHIVE_KEY = ["archive"] as const;

type WeekRow = Omit<ArchiveWeek, "photos"> & { photos: ArchivePhoto[] | null };

function db() {
  const sb = getSupabase();
  if (!sb) throw new Error("The archive isn't connected to a database yet.");
  return sb;
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export function useArchiveWeeks() {
  return useQuery({
    queryKey: ARCHIVE_KEY,
    queryFn: async (): Promise<ArchiveWeek[]> => {
      const sb = getSupabase();
      if (!sb) return [];
      const rows = check(
        await sb.from("archive_weeks").select("*, photos:archive_photos(*)"),
      ) as WeekRow[];
      return rows.map((r) => ({ ...r, photos: r.photos ?? [] }));
    },
  });
}

export function photoUrl(path: string): string {
  const sb = getSupabase();
  return sb ? sb.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl : "";
}

export async function createWeek(input: {
  academic_year: number;
  quarter: Quarter;
  week: number;
  title?: string;
}): Promise<ArchiveWeek> {
  const row = check(
    await db().from("archive_weeks").insert(input).select("*").single(),
  ) as Omit<ArchiveWeek, "photos">;
  return { ...row, photos: [] };
}

export type WeekPatch = Partial<
  Pick<ArchiveWeek, "week" | "session_date" | "title" | "summary" | "doc_url">
>;

export async function updateWeek(id: string, patch: WeekPatch): Promise<void> {
  requireRows(check(await db().from("archive_weeks").update(patch).eq("id", id).select("id")), "this week");
}

export async function deleteWeek(week: ArchiveWeek): Promise<void> {
  const sb = db();
  if (week.photos.length) {
    const paths = week.photos.map((p) => p.path);
    requireRemoved(paths, check(await sb.storage.from(PHOTO_BUCKET).remove(paths)));
  }
  requireRows(check(await sb.from("archive_weeks").delete().eq("id", week.id).select("id")), "this week");
}

export type UploadResult = { ok: true; photo: ArchivePhoto } | { ok: false; error: string };

/** One file at a time, each independent: a failed photo doesn't stop the rest. */
export async function uploadPhotos(
  weekId: string,
  files: File[],
  startPosition: number,
  onEach: (i: number, r: UploadResult) => void,
): Promise<void> {
  const sb = db();
  for (let i = 0; i < files.length; i++) {
    try {
      const blob = await resizeImage(files[i]);
      const path = `${weekId}/${crypto.randomUUID()}.jpg`;
      check(
        await sb.storage
          .from(PHOTO_BUCKET)
          .upload(path, blob, { contentType: blob.type || "image/jpeg", upsert: false }),
      );
      const photo = check(
        await sb
          .from("archive_photos")
          .insert({ week_id: weekId, path, position: startPosition + i })
          .select("*")
          .single(),
      ) as ArchivePhoto;
      onEach(i, { ok: true, photo });
    } catch (e) {
      onEach(i, { ok: false, error: e instanceof Error ? e.message : "Upload failed" });
    }
  }
}

export async function updatePhoto(
  id: string,
  patch: { caption?: string | null; position?: number },
): Promise<void> {
  requireRows(check(await db().from("archive_photos").update(patch).eq("id", id).select("id")), "this photo");
}

export async function deletePhoto(photo: ArchivePhoto): Promise<void> {
  const sb = db();
  requireRemoved([photo.path], check(await sb.storage.from(PHOTO_BUCKET).remove([photo.path])));
  requireRows(check(await sb.from("archive_photos").delete().eq("id", photo.id).select("id")), "this photo");
}

export async function getSetting(key: string): Promise<string | null> {
  const row = check(
    await db().from("club_settings").select("value").eq("key", key).maybeSingle(),
  ) as { value: string } | null;
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  check(await db().from("club_settings").upsert({ key, value }));
}
