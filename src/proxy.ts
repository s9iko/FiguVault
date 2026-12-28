import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Every page, but not build output, static files or photos, which check the session themselves
  matcher: ["/((?!_next/static|_next/image|photos/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|glb|woff2?)$).*)"],
};
