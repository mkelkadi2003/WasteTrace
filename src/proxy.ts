import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: pages and actions still verify the session against the database.
export function proxy(request: NextRequest) {
  if (!request.cookies.has("wt_session")) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
