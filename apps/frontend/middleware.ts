import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const refreshToken = request.cookies.get("refresh_token");
  const { pathname } = request.nextUrl;

  const publicPaths = ["/login", "/register"];
  const isPublicPage = publicPaths.includes(pathname);
  const isAppRoute = pathname.startsWith("/app");
  const isLandingPage = pathname === "/";

  if (isAppRoute && !refreshToken) {
    const url = new URL("/login", request.url);
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (isPublicPage && refreshToken) {
    return NextResponse.redirect(new URL("/app/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/login", "/register"],
};
