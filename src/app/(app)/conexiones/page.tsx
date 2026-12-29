import type { Metadata } from "next";
import { requireUserId } from "@/lib/session";
import { listTokens } from "@/lib/core/tokens";
import { PageShell } from "@/components/page-shell";
import { ConnectionsView } from "@/components/connections-view";
import { PageTitle } from "@/components/page-title";
import { PlugIcon } from "lucide-react";

export const metadata: Metadata = { title: "Conexiones" };

export default async function ConexionesPage() {
  const tokens = await listTokens(await requireUserId());
  return (
    <PageShell crumbs={[{ label: "Conexiones" }]}>
      <div className="mx-auto w-full max-w-3xl px-6 pt-14 pb-24 sm:px-12">
        <PageTitle
          icon={PlugIcon}
          tone="text-cyan-600 bg-cyan-500/12 dark:text-cyan-300"
          title="Conexiones"
          description="Conecta asistentes de IA (Claude, Cursor y otros compatibles con MCP) para que lean y creen tareas y páginas por ti."
        />
        <ConnectionsView tokens={tokens} />
      </div>
    </PageShell>
  );
}
