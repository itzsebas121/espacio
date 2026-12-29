/*!
 * Espacio — © Sebastián Tipán · Sebas Dev
 * Inicio de sesión con Neon Auth (correo y contraseña, y Google).
 */
import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";

type NeonAuth = ReturnType<typeof createNeonAuth>;
let instance: NeonAuth | undefined;

/** Instancia perezosa: el build no necesita las variables de entorno. */
export function getAuth(): NeonAuth {
  if (!instance) {
    const baseUrl = process.env.NEON_AUTH_BASE_URL;
    const secret = process.env.NEON_AUTH_COOKIE_SECRET;
    if (!baseUrl || !secret) {
      throw new Error("Faltan NEON_AUTH_BASE_URL o NEON_AUTH_COOKIE_SECRET. Revisa .env.example.");
    }
    instance = createNeonAuth({ baseUrl, cookies: { secret } });
  }
  return instance;
}

export type CurrentUser = { id: string; name: string | null; email: string; image: string | null };

/** Usuario con sesión iniciada, o null. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const { data } = await getAuth().getSession();
  const user = data?.user;
  if (!user) return null;
  return { id: user.id, name: user.name || null, email: user.email, image: user.image ?? null };
}
