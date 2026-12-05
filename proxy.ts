import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { updateSession } from "@/lib/supabase/proxy";

function redirectWithCookies(
  request: NextRequest,
  response: NextResponse,
  pathname: string,
) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";

  const redirect = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => {
    redirect.cookies.set(cookie);
  });

  return redirect;
}

export async function proxy(request: NextRequest) {
  const isLoginRoute = request.nextUrl.pathname === "/login";

  // Keep local development usable before keys are configured. The login action
  // reports the missing configuration instead of crashing the whole request.
  if (!isSupabaseConfigured()) {
    return isLoginRoute
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/login", request.url));
  }

  const { response, user } = await updateSession(request);

  if (!user && !isLoginRoute) {
    return redirectWithCookies(request, response, "/login");
  }

  if (user && isLoginRoute) {
    return redirectWithCookies(request, response, "/dashboard");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
