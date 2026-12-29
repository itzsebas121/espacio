import Link from "next/link";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { FadeIn } from "./fade-in";
import { PageIcon } from "./page-icon";
import { ThemeToggle } from "./theme-toggle";

export type Crumb = { label: string; href?: string; icon?: string | null };

/** Barra superior (menú, ruta de navegación, acciones) + contenido con entrada suave. */
export function PageShell({
  crumbs,
  actions,
  banner,
  children,
}: {
  crumbs: Crumb[];
  actions?: React.ReactNode;
  banner?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="glass-subtle sticky top-0 z-10 flex h-12 shrink-0 items-center gap-2 border-x-0 border-t-0 px-3">
        <SidebarTrigger className="-ml-0.5 text-muted-foreground" />
        <Separator orientation="vertical" className="mr-1 data-vertical:h-4 data-vertical:self-center" />
        <Breadcrumb className="min-w-0 flex-1">
          <BreadcrumbList className="flex-nowrap">
            {crumbs.map((c, i) => (
              <Fragment key={i}>
                {i > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem className="min-w-0">
                  {c.href ? (
                    <BreadcrumbLink render={<Link href={c.href} />} className="flex max-w-40 items-center gap-1.5">
                      {c.icon !== undefined && <PageIcon value={c.icon} className="size-3.5" />}
                      <span className="truncate">{c.label}</span>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage className="flex max-w-60 items-center gap-1.5">
                      {c.icon !== undefined && <PageIcon value={c.icon} className="size-3.5" />}
                      <span className="truncate">{c.label}</span>
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {actions}
          <ThemeToggle />
        </div>
      </header>
      {banner}
      <FadeIn>{children}</FadeIn>
    </>
  );
}
