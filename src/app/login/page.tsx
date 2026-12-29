import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogoMark } from "@/components/brand/logo";
import { LoginForm } from "@/components/login-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getCurrentUser()) redirect("/");
  const { error } = await searchParams;

  return (
    <main className="relative flex min-h-full flex-col items-center justify-center gap-6 px-6 py-16">
      <ThemeToggle className="absolute top-4 right-4" />
      <Card className="glass w-full max-w-sm">
        <CardHeader className="items-center text-center">
          <LogoMark className="mx-auto mb-2 size-12" />
          <CardTitle className="font-heading text-xl">Bienvenido a {BRAND.name}</CardTitle>
          <CardDescription>{BRAND.tagline}</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm googleError={error === "google"} />
        </CardContent>
      </Card>
      <p className="text-xs text-muted-foreground">{BRAND.credit}</p>
    </main>
  );
}
