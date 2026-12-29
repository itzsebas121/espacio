/** Sube un archivo al almacenamiento S3/R2 y devuelve su URL. */
export async function uploadFile(file: File): Promise<string> {
  const res = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: file.name, type: file.type, size: file.size }),
  });
  const data = (await res.json().catch(() => ({}))) as { uploadUrl?: string; url?: string; contentType?: string; error?: string };
  if (!res.ok || !data.uploadUrl || !data.url) throw new Error(data.error ?? "No se pudo preparar la subida.");
  const put = await fetch(data.uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": data.contentType ?? file.type } });
  if (!put.ok) throw new Error("No se pudo subir el archivo. Revisa el CORS del bucket.");
  return data.url;
}
