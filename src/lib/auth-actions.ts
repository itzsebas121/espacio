"use server";

import { redirect } from "next/navigation";
import { getAuth } from "@/auth";

export type AuthFormState = { error?: string; email?: string } | undefined;

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Correo o contraseña incorrectos.",
  USER_ALREADY_EXISTS: "Ya existe una cuenta con ese correo.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Ya existe una cuenta con ese correo.",
  PASSWORD_TOO_SHORT: "La contraseña debe tener al menos 8 caracteres.",
  PASSWORD_TOO_LONG: "La contraseña es demasiado larga.",
  INVALID_EMAIL: "El correo no es válido.",
  EMAIL_NOT_VERIFIED: "Confirma tu correo antes de entrar.",
};

function describe(error: { code?: string; message?: string } | null | undefined) {
  if (!error) return "No se pudo completar. Inténtalo de nuevo.";
  return (error.code && MESSAGES[error.code]) || error.message || "No se pudo completar. Inténtalo de nuevo.";
}

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

export async function signInWithEmail(_: AuthFormState, fd: FormData): Promise<AuthFormState> {
  const email = text(fd, "email");
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Escribe tu correo y contraseña.", email };
  const { error } = await getAuth().signIn.email({ email, password });
  if (error) return { error: describe(error), email };
  redirect("/");
}

export async function signUpWithEmail(_: AuthFormState, fd: FormData): Promise<AuthFormState> {
  const name = text(fd, "name");
  const email = text(fd, "email");
  const password = String(fd.get("password") ?? "");
  if (!name || !email || !password) return { error: "Completa todos los campos.", email };
  if (password.length < 8) return { error: MESSAGES.PASSWORD_TOO_SHORT, email };
  const { error } = await getAuth().signUp.email({ name, email, password });
  if (error) return { error: describe(error), email };
  redirect("/");
}

export async function signInWithGoogle() {
  const { data, error } = await getAuth().signIn.social({ provider: "google", callbackURL: "/" });
  if (error || !data?.url) redirect("/login?error=google");
  redirect(data.url);
}

export async function logout() {
  await getAuth().signOut();
  redirect("/login");
}
