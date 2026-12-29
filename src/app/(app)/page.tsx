import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { listPages, listTasks } from "@/lib/data";
import { PageShell } from "@/components/page-shell";
import { HomeView } from "@/components/home-view";

export const metadata: Metadata = { title: "Inicio" };

export default async function Home() {
  const user = await requireUser();
  const [pages, tasks] = await Promise.all([listPages(user.id), listTasks(user.id)]);
  return (
    <PageShell crumbs={[{ label: "Inicio" }]}>
      <HomeView
        name={user.name?.split(" ")[0] ?? null}
        pages={pages.filter((p) => !p.archived)}
        tasks={tasks.filter((t) => t.status !== "hecha")}
      />
    </PageShell>
  );
}
