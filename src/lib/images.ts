/** Phone photos are 3–12 MB; at 1600 px / q0.82 they're ~250 KB and still sharp. */
export const PHOTO_MAX_EDGE = 1600;
export const PHOTO_QUALITY = 0.82;

export function fitWithin(w: number, h: number, max = PHOTO_MAX_EDGE): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(w, h));
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}

/**
 * Resize in the browser before upload. If the browser can't decode the file
 * (an odd format), upload the original rather than failing.
 */
export async function resizeImage(
  file: File,
  max = PHOTO_MAX_EDGE,
  quality = PHOTO_QUALITY,
): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const { width, height } = fitWithin(bitmap.width, bitmap.height, max);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", quality));
    return blob ?? file;
  } catch {
    return file;
  }
}
