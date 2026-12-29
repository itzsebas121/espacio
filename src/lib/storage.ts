/*!
 * Espacio — almacenamiento de archivos compatible con S3 (Cloudflare R2, AWS S3, MinIO…).
 * © Sebastián Tipán · Sebas Dev
 * Se activa solo cuando están todas las variables S3_* de .env.example.
 */
import "server-only";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

function config() {
  const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_PUBLIC_URL } = process.env;
  if (!S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) return null;
  return {
    endpoint: S3_ENDPOINT || undefined,
    region: S3_REGION || "auto",
    bucket: S3_BUCKET,
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
    publicUrl: S3_PUBLIC_URL ? S3_PUBLIC_URL.replace(/\/+$/, "") : null,
  };
}

/** ¿Hay credenciales de almacenamiento? Si no, el editor no ofrece subir archivos. */
export function storageEnabled() {
  return config() !== null;
}

let client: S3Client | undefined;
function s3() {
  const c = config();
  if (!c) throw new Error("Almacenamiento no configurado: añade las variables S3_* (ver .env.example).");
  client ??= new S3Client({
    region: c.region,
    endpoint: c.endpoint,
    forcePathStyle: Boolean(c.endpoint),
    credentials: { accessKeyId: c.accessKeyId, secretAccessKey: c.secretAccessKey },
  });
  return { client, ...c };
}

function safeName(name: string) {
  const clean = name.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").slice(-80);
  return clean.replace(/^[-.]+/, "") || "archivo";
}

/** Prepara una subida directa desde el navegador al bucket (URL firmada, 5 minutos). */
export async function createUpload(userId: string, file: { name: string; type: string }) {
  const { client, bucket, publicUrl } = s3();
  const key = `${userId}/${crypto.randomUUID()}-${safeName(file.name)}`;
  const contentType = file.type || "application/octet-stream";
  const uploadUrl = await getSignedUrl(client, new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }), {
    expiresIn: 300,
  });
  const url = publicUrl ? `${publicUrl}/${key}` : `/api/files/${key}`;
  return { uploadUrl, url, contentType };
}

/** URL temporal de lectura (1 hora) para buckets privados. */
export async function signedReadUrl(key: string) {
  const { client, bucket } = s3();
  return getSignedUrl(client, new GetObjectCommand({ Bucket: bucket, Key: key }), { expiresIn: 3600 });
}
