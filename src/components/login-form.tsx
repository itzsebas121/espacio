"use client";

import { useActionState } from "react";
import { signInWithEmail, signInWithGoogle, signUpWithEmail, type AuthFormState } from "@/lib/auth-actions";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden data-icon="inline-start">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

function EmailForm({ mode }: { mode: "signin" | "signup" }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    mode === "signin" ? signInWithEmail : signUpWithEmail,
    undefined,
  );
  const id = (k: string) => `${mode}-${k}`;
  return (
    <form action={action}>
      <FieldGroup className="gap-4">
        {mode === "signup" && (
          <Field>
            <FieldLabel htmlFor={id("name")}>Nombre</FieldLabel>
            <Input id={id("name")} name="name" autoComplete="name" required />
          </Field>
        )}
        <Field data-invalid={state?.error ? true : undefined}>
          <FieldLabel htmlFor={id("email")}>Correo</FieldLabel>
          <Input id={id("email")} name="email" type="email" autoComplete="email" defaultValue={state?.email} required aria-invalid={state?.error ? true : undefined} />
        </Field>
        <Field data-invalid={state?.error ? true : undefined}>
          <FieldLabel htmlFor={id("password")}>Contraseña</FieldLabel>
          <Input
            id={id("password")}
            name="password"
            type="password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            minLength={mode === "signup" ? 8 : undefined}
            required
            aria-invalid={state?.error ? true : undefined}
          />
          {state?.error && <FieldError>{state.error}</FieldError>}
        </Field>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Un momento…" : mode === "signin" ? "Entrar" : "Crear cuenta"}
        </Button>
      </FieldGroup>
    </form>
  );
}

export function LoginForm({ googleError }: { googleError?: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <form action={signInWithGoogle}>
        <Button type="submit" variant="outline" className="w-full">
          <GoogleLogo />
          Continuar con Google
        </Button>
        {googleError && <p className="mt-2 text-center text-xs text-destructive">No se pudo iniciar sesión con Google.</p>}
      </form>
      <FieldSeparator>o con tu correo</FieldSeparator>
      <Tabs defaultValue="signin">
        <TabsList className="w-full">
          <TabsTrigger value="signin">Entrar</TabsTrigger>
          <TabsTrigger value="signup">Crear cuenta</TabsTrigger>
        </TabsList>
        <TabsContent value="signin" className="pt-3">
          <EmailForm mode="signin" />
        </TabsContent>
        <TabsContent value="signup" className="pt-3">
          <EmailForm mode="signup" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
