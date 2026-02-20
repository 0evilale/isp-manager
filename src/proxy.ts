import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    const role = token.role as string;

    // Admin routes
    if (pathname.startsWith("/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Cobrador routes
    if (pathname.startsWith("/cobrador") && role !== "COBRADOR" && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Cliente routes
    if (pathname.startsWith("/cliente") && role !== "CLIENTE") {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/cobrador/:path*", "/cliente/:path*"],
};
