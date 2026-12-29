import { getCurrentUser } from "@/auth";
import { signedReadUrl, storageEnabled } from "@/lib/storage";

// Sirve archivos de un bucket privado: cada usuario solo puede abrir los suyos.
export async function GET(_req: Request, { params }: RouteContext<"/api/files/[...key]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Inicia sesión.", { status: 401 });
  if (!storageEnabled()) return new Response("Almacenamiento no configurado.", { status: 501 });
  const { key } = await params;
  if (key[0] !== user.id || key.some((part) => part === ".." || part === "")) {
    return new Response("No encontrado.", { status: 404 });
  }
  const url = await signedReadUrl(key.join("/"));
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, max-age=3000" } });
}
