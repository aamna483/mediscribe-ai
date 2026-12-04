import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const session = request.cookies.get("doctor_session");

  // Agar user dashboard par jana chahe aur uska session na ho, toh login par bhej do
  if (!session && request.nextUrl.pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Agar user login par ho aur uska session pehle se ho, toh usko login page par rehne do (dashboard par redirect mat karo)
  // Isko humne comment out kar diya hai taake login page hamesha dikhe
  /*
  if (session && request.nextUrl.pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  */

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};