import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";

// Google sends people back to "/" with a one-time code, which this swaps for a session cookie.
// The home page stays public. (The middleware skips the code on loginUrl, so Google must not return there.)
const session = auth?.middleware({ loginUrl: "/login", publicRoutes: ["/"] });

export default function proxy(request: NextRequest) {
  return session ? session(request) : NextResponse.next();
}

export const config = { matcher: ["/"] };
