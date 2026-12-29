"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "next-themes";
import {
  CalendarDaysIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  HouseIcon,
  KanbanIcon,
  LogOutIcon,
  MonitorIcon,
  MoonIcon,
  MoreHorizontalIcon,
  PlugIcon,
  PlusIcon,
  SearchIcon,
  SunIcon,
  Trash2Icon,
} from "lucide-react";
import { logout } from "@/lib/auth-actions";
import type { PageSummary } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Kbd } from "@/components/ui/kbd";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Logo } from "./brand/logo";
import { BRAND } from "@/lib/brand";
import { NewPageMenu } from "./new-page-menu";
import { PageIcon } from "./page-icon";
import { PageMenu } from "./page-menu";
import { useWorkspace } from "./workspace-context";

type Node = PageSummary & { children: Node[] };

function buildTree(pages: PageSummary[]): Node[] {
  const map = new Map<string, Node>(pages.map((p) => [p.id, { ...p, children: [] }]));
  const roots: Node[] = [];
  for (const node of map.values()) {
    const parent = node.parentId ? map.get(node.parentId) : undefined;
    (parent ? parent.children : roots).push(node);
  }
  return roots;
}

const STORAGE_KEY = "espacio:expanded";

export function AppSidebar() {
  const { pages: allPages, user, setSearchOpen } = useWorkspace();
  const pathname = usePathname();
  const pages = useMemo(() => allPages.filter((p) => !p.archived), [allPages]);
  const tree = useMemo(() => buildTree(pages), [pages]);
  const favorites = pages.filter((p) => p.favorite);
  const archivedIds = new Set(allPages.filter((p) => p.archived).map((p) => p.id));
  const trashCount = allPages.filter((p) => p.archived && !archivedIds.has(p.parentId ?? "")).length;
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setExpanded(new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")));
    } catch {}
  }, []);

  // Al abrir una página, se despliegan sus antecesoras.
  useEffect(() => {
    const id = pathname.startsWith("/p/") ? pathname.slice(3) : null;
    if (!id) return;
    const byId = new Map(pages.map((p) => [p.id, p]));
    const ancestors: string[] = [];
    for (let cur = byId.get(byId.get(id)?.parentId ?? ""); cur; cur = byId.get(cur.parentId ?? "")) ancestors.push(cur.id);
    if (ancestors.length === 0) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setExpanded((prev) => (ancestors.every((a) => prev.has(a)) ? prev : new Set([...prev, ...ancestors])));
  }, [pathname, pages]);

  function toggle(id: string, value?: boolean) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (value ?? !next.has(id)) next.add(id);
      else next.delete(id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      return next;
    });
  }

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader>
        <div className="flex h-10 items-center px-2">
          <Link href="/" aria-label="Ir al inicio">
            <Logo />
          </Link>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={() => setSearchOpen(true)}>
              <SearchIcon />
              Buscar
              <Kbd className="ml-auto">Ctrl K</Kbd>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <NavLink href="/" icon={<HouseIcon />} active={pathname === "/"}>
            Inicio
          </NavLink>
          <NavLink href="/tareas" icon={<KanbanIcon />} active={pathname === "/tareas"}>
            Tareas
          </NavLink>
          <NavLink href="/tareas?vista=calendario" icon={<CalendarDaysIcon />} active={false}>
            Calendario
          </NavLink>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {favorites.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Favoritos</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {favorites.map((p) => (
                  <SidebarMenuItem key={p.id}>
                    <SidebarMenuButton isActive={pathname === `/p/${p.id}`} render={<Link href={`/p/${p.id}`} />}>
                      <PageIcon value={p.icon} />
                      <span className="truncate">{p.title || "Sin título"}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <SidebarGroup>
          <SidebarGroupLabel>Páginas</SidebarGroupLabel>
          <NewPageMenu
            trigger={
              <SidebarGroupAction title="Nueva página">
                <PlusIcon />
                <span className="sr-only">Nueva página</span>
              </SidebarGroupAction>
            }
          />
          <SidebarGroupContent>
            <SidebarMenu>
              {tree.map((node) => (
                <TreeItem key={node.id} node={node} depth={0} expanded={expanded} toggle={toggle} pathname={pathname} />
              ))}
              <SidebarMenuItem>
                <NewPageMenu
                  trigger={
                    <SidebarMenuButton className="text-sidebar-foreground/70">
                      <PlusIcon />
                      Nueva página
                    </SidebarMenuButton>
                  }
                />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <NavLink href="/conexiones" icon={<PlugIcon />} active={pathname === "/conexiones"}>
            Conexiones
          </NavLink>
          <NavLink href="/papelera" icon={<Trash2Icon />} active={pathname === "/papelera"} badge={trashCount || undefined}>
            Papelera
          </NavLink>
          <SidebarMenuItem>
            <UserMenu user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
        <p className="px-2 pt-1 text-[10px] text-sidebar-foreground/60">
          {BRAND.name} · {BRAND.credit}
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function NavLink({
  href,
  icon,
  active,
  badge,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  active: boolean;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={active} render={<Link href={href} />}>
        {icon}
        {children}
      </SidebarMenuButton>
      {badge ? <SidebarMenuBadge>{badge}</SidebarMenuBadge> : null}
    </SidebarMenuItem>
  );
}

function TreeItem({
  node,
  depth,
  expanded,
  toggle,
  pathname,
}: {
  node: Node;
  depth: number;
  expanded: Set<string>;
  toggle: (id: string, value?: boolean) => void;
  pathname: string;
}) {
  const open = expanded.has(node.id);
  return (
    <SidebarMenuItem className="group/tree">
      <SidebarMenuButton
        isActive={pathname === `/p/${node.id}`}
        render={<Link href={`/p/${node.id}`} />}
        className="pr-14"
        style={{ paddingLeft: 8 + depth * 12 }}
      >
        <span className="relative flex size-4 shrink-0 items-center justify-center">
          <span className="transition-opacity group-hover/tree:opacity-0">
            <PageIcon value={node.icon} />
          </span>
        </span>
        <span className="truncate">{node.title || "Sin título"}</span>
      </SidebarMenuButton>
      {/* El chevron aparece sobre el icono al pasar el ratón */}
      <button
        type="button"
        onClick={() => toggle(node.id)}
        aria-label={open ? "Contraer" : "Expandir"}
        aria-expanded={open}
        className="absolute top-1.5 flex size-5 items-center justify-center rounded-sm text-sidebar-foreground/70 opacity-0 transition-opacity group-hover/tree:opacity-100 hover:bg-sidebar-accent focus-visible:opacity-100"
        style={{ left: 6 + depth * 12 }}
      >
        <ChevronRightIcon className={cn("size-3.5 transition-transform", open && "rotate-90")} />
      </button>
      <PageMenu
        page={node}
        side="right"
        trigger={
          <SidebarMenuAction showOnHover className="right-7">
            <MoreHorizontalIcon />
            <span className="sr-only">Más acciones</span>
          </SidebarMenuAction>
        }
      />
      <NewPageMenu
        parentId={node.id}
        trigger={
          <SidebarMenuAction showOnHover onClick={() => toggle(node.id, true)}>
            <PlusIcon />
            <span className="sr-only">Añadir subpágina</span>
          </SidebarMenuAction>
        }
      />
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.25 }}
            className="flex flex-col gap-0.5 overflow-hidden"
          >
            {node.children.length > 0 ? (
              node.children.map((child) => (
                <TreeItem key={child.id} node={child} depth={depth + 1} expanded={expanded} toggle={toggle} pathname={pathname} />
              ))
            ) : (
              <li className="py-1 text-xs text-sidebar-foreground/60" style={{ paddingLeft: 32 + depth * 12 }}>
                Sin subpáginas
              </li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </SidebarMenuItem>
  );
}

function UserMenu({ user }: { user: { name: string | null; email: string | null; image: string | null } }) {
  const { theme, setTheme } = useTheme();
  const name = user.name ?? user.email ?? "Mi espacio";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton size="lg">
            <Avatar className="size-7 rounded-lg">
              {user.image && <AvatarImage src={user.image} alt="" />}
              <AvatarFallback className="rounded-lg bg-brand-gradient text-xs font-semibold text-white">
                {name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 flex-1 text-left leading-tight">
              <span className="truncate font-medium text-sidebar-accent-foreground">{name}</span>
              {user.email && <span className="truncate text-xs">{user.email}</span>}
            </div>
            <ChevronsUpDownIcon className="ml-auto" />
          </SidebarMenuButton>
        }
      />
      <DropdownMenuContent className="w-60" align="start" side="top">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Apariencia</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={theme ?? "system"} onValueChange={(v) => setTheme(String(v))}>
            <DropdownMenuRadioItem value="light">
              <SunIcon />
              Claro
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark">
              <MoonIcon />
              Oscuro
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="system">
              <MonitorIcon />
              Según el sistema
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => logout()}>
            <LogOutIcon />
            Cerrar sesión
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
