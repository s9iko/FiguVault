import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Pages that need an account. A new page inside the vault must be added here. */
const privatePages = /^\/(overview|vault|preorders|add|settings|reset-password)(\/|$)/;
/** Pages with nothing for someone already signed in */
const visitorPages = /^\/(sign-in|sign-up|forgot-password|verify-email)?$/;

/** Refreshes an expired session, passes the new cookies on, and sends people to the side of the app they belong on. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          // Keeps one user's session cookies out of shared caches
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // This call is what triggers the refresh; creating the client alone does nothing
  const { data } = await supabase.auth.getClaims();
  const { pathname } = request.nextUrl;

  const redirectTo = (path: string) => {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    // A refresh may just have replaced the cookies, and the old ones no longer work
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  };

  if (!data && privatePages.test(pathname)) return redirectTo("/sign-in");
  // Only page views: a form sent from one of these pages still has to reach its action
  if (data && request.method === "GET" && visitorPages.test(pathname)) return redirectTo("/overview");

  return response;
}
