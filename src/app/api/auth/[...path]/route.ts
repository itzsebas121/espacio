import { getAuth } from "@/auth";

type Ctx = { params: Promise<{ path: string[] }> };

// Reenvía las peticiones del inicio de sesión a Neon Auth.
export const GET = (req: Request, ctx: Ctx) => getAuth().handler().GET(req, ctx);
export const POST = (req: Request, ctx: Ctx) => getAuth().handler().POST(req, ctx);
