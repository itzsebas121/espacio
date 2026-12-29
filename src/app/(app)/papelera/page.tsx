import type { Metadata } from "next";
import { requireUserId } from "@/lib/session";
import { listPages } from "@/lib/data";
import { PageShell } from "@/components/page-shell";
import { TrashList } from "@/components/trash-list";
import { PageTitle } from "@/components/page-title";
import { Trash2Icon } from "lucide-react";

export const metadata: Metadata = { title: "Papelera" };

export default async function Papelera() {
  const userId = await requireUserId();
  const all = await listPages(userId);
  const archivedIds = new Set(all.filter((p) => p.archived).map((p) => p.id));
  // Solo las raíces de lo archivado: sus subpáginas van con ellas.
  const items = all.filter((p) => p.archived && !(p.parentId && archivedIds.has(p.parentId)));

  return (
    <PageShell crumbs={[{ label: "Papelera" }]}>
      <div className="mx-auto w-full max-w-3xl px-6 pt-14 pb-24 sm:px-12">
        <PageTitle
          icon={Trash2Icon}
          tone="text-rose-600 bg-rose-500/12 dark:text-rose-300"
          title="Papelera"
          description="Las páginas de aquí no aparecen en la barra lateral. Puedes restaurarlas cuando quieras."
        />
        <TrashList items={items} />
      </div>
    </PageShell>
  );
}
