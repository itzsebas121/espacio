import { cookies } from "next/headers";
import { requireUser } from "@/lib/session";
import { listPages, listTasks } from "@/lib/data";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { SearchCommand } from "@/components/search-command";
import { WorkspaceProvider } from "@/components/workspace-context";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  const [pages, tasks, store] = await Promise.all([listPages(user.id), listTasks(user.id), cookies()]);

  return (
    <WorkspaceProvider
      pages={pages}
      tasks={tasks.map((t) => ({ id: t.id, title: t.title, status: t.status }))}
      user={{ name: user.name, email: user.email, image: user.image }}
    >
      <SidebarProvider defaultOpen={store.get("sidebar_state")?.value !== "false"}>
        <AppSidebar />
        <SidebarInset className="min-w-0 overflow-x-clip">{children}</SidebarInset>
        <SearchCommand />
      </SidebarProvider>
    </WorkspaceProvider>
  );
}
