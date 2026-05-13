// middleware.ts
import { NextRequest, NextResponse } from "next/server";
import { verifyJWT } from "./lib/auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (req.headers.get("next-action") != null) {
    return NextResponse.next();
  }

  const token = req.cookies.get("token")?.value;
  const isValid = await verifyJWT(token);

  if (pathname.startsWith("/api")) {
    if (isValid == null) return block401();
    if (pathname.startsWith("/api/admin") && !isValid.isAdmin)
      return block403();
  }

  if (pathname.startsWith("/dash")) {
    if (isValid == null) return redirectLogin(req);
    if (pathname.startsWith("/dash/admin") && !isValid.isAdmin)
      return redirectLogin(req);
  }

  if (pathname.startsWith("/login") && isValid != null) {
    return NextResponse.redirect(new URL("/dash", req.url));
  }

  if (pathname.startsWith("/login") && isValid != null) {
    return NextResponse.redirect(new URL("/dash", req.url));
  }

  return NextResponse.next();
}

function redirectLogin(req: NextRequest) {
  return NextResponse.redirect(new URL("/login", req.url));
}

function block401() {
  return new NextResponse(JSON.stringify({ error: "Unauthorized" }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  });
}

function block403() {
  return new NextResponse(JSON.stringify({ error: "Forbidden" }), {
    status: 403,
    headers: { "Content-Type": "application/json" },
  });
}
