import { getCurrentUser } from "@/auth";
import { MAX_UPLOAD_BYTES, createUpload, storageEnabled } from "@/lib/storage";

// Devuelve una URL firmada para que el navegador suba el archivo directo al bucket.
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Inicia sesión." }, { status: 401 });
  if (!storageEnabled()) return Response.json({ error: "El almacenamiento no está configurado." }, { status: 501 });

  const body = (await req.json().catch(() => null)) as { name?: unknown; type?: unknown; size?: unknown } | null;
  const name = typeof body?.name === "string" ? body.name : "";
  const type = typeof body?.type === "string" ? body.type : "";
  const size = typeof body?.size === "number" ? body.size : NaN;
  if (!name || !Number.isFinite(size)) return Response.json({ error: "Archivo no válido." }, { status: 400 });
  if (size > MAX_UPLOAD_BYTES) return Response.json({ error: "El archivo supera los 25 MB." }, { status: 413 });

  return Response.json(await createUpload(user.id, { name, type }));
}
