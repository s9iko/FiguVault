import type { NextRequest } from "next/server";
import { isPhotoSize, PHOTO_BUCKET, photoPath } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";
import { uuid } from "@/lib/vault-rows";

const DAY = 60 * 60 * 24;

/**
 * Sends the owner on to a signed link for their photo. The browser remembers where it was sent
 * until just before the link expires, so it downloads each photo once and not on every visit.
 */
export async function GET(_request: NextRequest, { params }: RouteContext<"/photos/[id]/[size]">) {
  const refuse = (status: number) => new Response(null, { status, headers: { "Cache-Control": "private, no-store" } });
  const { id, size } = await params;
  if (!isPhotoSize(size) || !uuid.safeParse(id).success) return refuse(404);

  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) return refuse(401);

  const { data } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrl(photoPath(session.claims.sub, id, size), DAY);
  if (!data) return refuse(404);
  return new Response(null, { status: 302, headers: { Location: data.signedUrl, "Cache-Control": `private, max-age=${DAY - 600}` } });
}
