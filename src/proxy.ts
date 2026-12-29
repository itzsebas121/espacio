import type { NextRequest } from "next/server";
import { getAuth } from "@/auth";

// Protege la app y renueva la sesión. Las rutas públicas no piden sesión.
export default function proxy(request: NextRequest) {
  return getAuth().middleware({
    loginUrl: "/login",
    publicRoutes: ["/login", "/api/mcp", "/.well-known"],
  })(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg|favicon.ico).*)"],
};
