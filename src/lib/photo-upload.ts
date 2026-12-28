import { fit, PHOTO_BUCKET, photoPath, photoSizes, type PhotoSize } from "./photos";
import { createClient } from "./supabase/client";

/** Browser only: gets photos ready on the device, then sends them straight to storage. */

export type PhotoFiles = Record<PhotoSize, Blob>;

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

async function encode(canvas: HTMLCanvasElement) {
  const webp = await toBlob(canvas, "image/webp", 0.82);
  // Safari can't write WebP and quietly gives back a PNG
  const blob = webp?.type === "image/webp" ? webp : await toBlob(canvas, "image/jpeg", 0.85);
  if (!blob) throw new Error("Could not save the resized photo");
  return blob;
}

function draw(source: HTMLImageElement | HTMLCanvasElement, width: number, height: number, longest: number) {
  const canvas = Object.assign(document.createElement("canvas"), fit(width, height, longest));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not draw the photo");
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * Redraws a photo at both saved sizes. Only the pixels are kept, so the location and everything
 * else the camera wrote into the file never leaves the device. Throws if it can't be opened.
 */
export async function resizePhoto(file: File): Promise<PhotoFiles> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const full = draw(image, image.naturalWidth, image.naturalHeight, photoSizes.full);
    const thumb = draw(full, full.width, full.height, photoSizes.thumb);
    return { full: await encode(full), thumb: await encode(thumb) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Safe to repeat after a failure: files that already arrived are left as they are. */
export async function uploadPhotos(photos: { id: string; files: PhotoFiles }[]) {
  if (photos.length === 0) return;
  const supabase = createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) throw new Error("Signed out");
  const bucket = supabase.storage.from(PHOTO_BUCKET);
  await Promise.all(photos.flatMap(({ id, files }) => (Object.keys(photoSizes) as PhotoSize[]).map(async (size) => {
    const { error } = await bucket.upload(photoPath(data.claims.sub, id, size), files[size], {
      contentType: files[size].type,
      // A file never changes once saved
      cacheControl: "31536000",
    });
    if (error && !("statusCode" in error && error.statusCode === "409")) throw error;
  })));
}
