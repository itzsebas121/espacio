"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { CheckIcon, CopyIcon, KeyRoundIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { createApiToken, deleteApiToken } from "@/lib/token-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDelete } from "./confirm-delete";

type Token = { id: string; name: string; prefix: string; createdAt: Date; lastUsedAt: Date | null };
const fmt = new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" });

function useOrigin() {
  return useSyncExternalStore(
    () => () => {},
    () => location.origin,
    () => "https://tu-app.vercel.app",
  );
}

function CopyBlock({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-lg bg-muted p-3 pr-12 font-mono text-xs leading-relaxed whitespace-pre">{text}</pre>
      <Button
        variant="ghost"
        size="icon-sm"
        className="absolute top-1.5 right-1.5"
        aria-label={label ?? "Copiar"}
        onClick={async () => {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
    </div>
  );
}

export function ConnectionsView({ tokens }: { tokens: Token[] }) {
  const origin = useOrigin();
  const url = `${origin}/api/mcp`;
  const [name, setName] = useState("");
  const [created, setCreated] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const token = created ?? "esp_TU_TOKEN";

  return (
    <div className="flex flex-col gap-8">
      <Card className="glass">
        <CardHeader>
          <CardTitle>Dirección del servidor MCP</CardTitle>
          <CardDescription>Cada herramienta necesita esta dirección y un token personal.</CardDescription>
        </CardHeader>
        <CardContent>
          <CopyBlock text={url} label="Copiar dirección" />
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Tokens personales</h2>
          <Dialog
            onOpenChange={(open) => {
              if (!open) {
                setCreated(null);
                setName("");
              }
            }}
          >
            <DialogTrigger
              render={
                <Button size="sm">
                  <PlusIcon data-icon="inline-start" />
                  Nuevo token
                </Button>
              }
            />
            <DialogContent className="sm:max-w-lg">
              {created ? (
                <>
                  <DialogHeader>
                    <DialogTitle>Copia tu token ahora</DialogTitle>
                    <DialogDescription>Por seguridad no se vuelve a mostrar. Trátalo como una contraseña.</DialogDescription>
                  </DialogHeader>
                  <CopyBlock text={created} label="Copiar token" />
                  <DialogFooter>
                    <DialogClose render={<Button>Listo</Button>} />
                  </DialogFooter>
                </>
              ) : (
                <form
                  className="flex flex-col gap-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    start(async () => {
                      setCreated(await createApiToken(name || "Asistente de IA"));
                    });
                  }}
                >
                  <DialogHeader>
                    <DialogTitle>Nuevo token</DialogTitle>
                    <DialogDescription>Da acceso a tus tareas y páginas. Crea uno por herramienta para poder revocarlos por separado.</DialogDescription>
                  </DialogHeader>
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="token-name">Nombre</FieldLabel>
                      <Input id="token-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Claude, Cursor…" />
                      <FieldDescription>Para reconocerlo en la lista.</FieldDescription>
                    </Field>
                  </FieldGroup>
                  <DialogFooter>
                    <DialogClose render={<Button variant="outline" type="button">Cancelar</Button>} />
                    <Button type="submit" disabled={pending}>
                      Crear token
                    </Button>
                  </DialogFooter>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </div>

        {tokens.length === 0 ? (
          <Empty className="glass-subtle rounded-xl">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <KeyRoundIcon />
              </EmptyMedia>
              <EmptyTitle>Sin tokens</EmptyTitle>
              <EmptyDescription>Crea uno para conectar tu primera herramienta.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="glass flex flex-col divide-y rounded-xl">
            {tokens.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-4 py-3">
                <KeyRoundIcon className="size-4 text-muted-foreground" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{t.name}</span>
                  <span className="text-xs text-muted-foreground">
                    <span className="font-mono">{t.prefix}…</span> · creado {fmt.format(new Date(t.createdAt))}
                  </span>
                </div>
                <Badge variant={t.lastUsedAt ? "secondary" : "outline"}>
                  {t.lastUsedAt ? `Usado ${fmt.format(new Date(t.lastUsedAt))}` : "Sin usar"}
                </Badge>
                <ConfirmToken
                  onConfirm={() =>
                    start(async () => {
                      await deleteApiToken(t.id);
                      toast.success("Token revocado");
                    })
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">Cómo conectarlo</h2>
        <Tabs defaultValue="code">
          <TabsList>
            <TabsTrigger value="code">Claude Code</TabsTrigger>
            <TabsTrigger value="desktop">Claude Desktop</TabsTrigger>
            <TabsTrigger value="cursor">Cursor</TabsTrigger>
          </TabsList>
          <TabsContent value="code" className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">Ejecuta en una terminal:</p>
            <CopyBlock text={`claude mcp add --transport http espacio ${url} --header "Authorization: Bearer ${token}"`} />
          </TabsContent>
          <TabsContent value="desktop" className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">Añade esto a claude_desktop_config.json y reinicia la app:</p>
            <CopyBlock
              text={JSON.stringify(
                { mcpServers: { espacio: { command: "npx", args: ["-y", "mcp-remote", url, "--header", `Authorization: Bearer ${token}`] } } },
                null,
                2,
              )}
            />
          </TabsContent>
          <TabsContent value="cursor" className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">Añade esto a .cursor/mcp.json:</p>
            <CopyBlock text={JSON.stringify({ mcpServers: { espacio: { url, headers: { Authorization: `Bearer ${token}` } } } }, null, 2)} />
          </TabsContent>
        </Tabs>
        <p className="text-xs text-muted-foreground">
          Herramientas disponibles: listar_tareas, crear_tarea, actualizar_tarea, eliminar_tarea, buscar_paginas, leer_pagina, crear_pagina y agregar_a_pagina.
        </p>
      </section>
    </div>
  );
}

function ConfirmToken({ onConfirm }: { onConfirm: () => void }) {
  return (
    <ConfirmDelete
      title="¿Revocar este token?"
      description="Las herramientas que lo usen dejarán de tener acceso al instante."
      action="Revocar"
      onConfirm={onConfirm}
      trigger={
        <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive" aria-label="Revocar token">
          <Trash2Icon />
        </Button>
      }
    />
  );
}
