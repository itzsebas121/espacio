import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUserId } from "@/lib/session";
import { getPage, listPages } from "@/lib/data";
import { PageHeader } from "@/components/page-header";
import { EditorLoader } from "@/components/editor-loader";
import { storageEnabled } from "@/lib/storage";
import { ArchivedBanner } from "@/components/archived-banner";
import { PageActions } from "@/components/page-actions";
import { PageShell, type Crumb } from "@/components/page-shell";
import { PageIcon } from "@/components/page-icon";

export async function generateMetadata({ params }: PageProps<"/p/[id]">): Promise<Metadata> {
  const { id } = await params;
  const page = await getPage(await requireUserId(), id);
  return { title: page ? page.title || "Sin título" : "Página" };
}

export default async function PageView({ params }: PageProps<"/p/[id]">) {
  const { id } = await params;
  const userId = await requireUserId();
  const page = await getPage(userId, id);
  if (!page) notFound();

  const all = await listPages(userId);
  const byId = new Map(all.map((p) => [p.id, p]));
  const crumbs: Crumb[] = [];
  for (let cur = byId.get(page.parentId ?? ""); cur && crumbs.length < 20; cur = byId.get(cur.parentId ?? "")) {
    crumbs.unshift({ label: cur.title || "Sin título", href: `/p/${cur.id}`, icon: cur.icon });
  }
  crumbs.push({ label: page.title || "Sin título", icon: page.icon });
  const children = all.filter((p) => p.parentId === page.id && !p.archived);

  return (
    <PageShell
      key={page.id}
      crumbs={crumbs}
      actions={<PageActions page={page} />}
      banner={page.archived ? <ArchivedBanner id={page.id} /> : undefined}
    >
      <div className="mx-auto w-full max-w-[720px] px-6 pt-16 pb-40 sm:px-0">
        <PageHeader id={page.id} initialTitle={page.title} initialIcon={page.icon} readOnly={page.archived} />
        <EditorLoader id={page.id} initialContent={page.content} readOnly={page.archived} uploads={storageEnabled()} />
        {children.length > 0 && (
          <section className="mt-10 flex flex-col gap-0.5 border-t pt-4">
            <h2 className="mb-1 px-2 text-xs font-medium text-muted-foreground">Subpáginas</h2>
            {children.map((c) => (
              <Link key={c.id} href={`/p/${c.id}`} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent">
                <PageIcon value={c.icon} />
                <span className="truncate underline decoration-border underline-offset-4">{c.title || "Sin título"}</span>
              </Link>
            ))}
          </section>
        )}
      </div>
    </PageShell>
  );
}
