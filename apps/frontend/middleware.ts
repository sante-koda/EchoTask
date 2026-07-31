import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_ROUTES = ["/dashboard", "/meetings", "/tasks", "/search"];

export function middleware(request: NextRequest) {
  const refreshToken = request.cookies.get("refresh_token");
  const authValid = request.cookies.get("auth_valid");
  const { pathname } = request.nextUrl;

  const isAppRoute = pathname.startsWith("/app");
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  if ((isAppRoute || isProtectedRoute) && !refreshToken && !authValid) {
    const url = new URL("/login", request.url);
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/dashboard/:path*", "/meetings/:path*", "/tasks/:path*", "/search/:path*", "/login", "/register"],
};
