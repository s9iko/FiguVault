/** A photo is known by its id. Its files sit in a private bucket, under its owner's folder. */

export const MAX_PHOTOS = 6;
export const PHOTO_BUCKET = "photos";

/** Longest side of each saved file, in pixels */
export const photoSizes = { full: 1600, thumb: 480 };
export type PhotoSize = keyof typeof photoSizes;

export const isPhotoSize = (size: string): size is PhotoSize => Object.hasOwn(photoSizes, size);
export const photoPath = (userId: string, id: string, size: PhotoSize) => `${userId}/${id}/${size}`;
/** Answered by src/app/photos/[id]/[size]/route.ts */
export const photoUrl = (id: string, size: PhotoSize) => `/photos/${id}/${size}`;

/** The size a photo is saved at: never enlarged, and never thinner than a pixel. */
export function fit(width: number, height: number, longest: number) {
  const scale = Math.min(1, longest / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}
