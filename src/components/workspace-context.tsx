"use client";

import { createContext, use, useState } from "react";
import type { PageSummary } from "@/lib/data";

export type TaskSummary = { id: string; title: string; status: string };

type Workspace = {
  pages: PageSummary[];
  tasks: TaskSummary[];
  user: { name: string | null; email: string | null; image: string | null };
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
};

const Ctx = createContext<Workspace | null>(null);

export function WorkspaceProvider({
  children,
  ...value
}: Omit<Workspace, "searchOpen" | "setSearchOpen"> & { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  return <Ctx value={{ ...value, searchOpen, setSearchOpen }}>{children}</Ctx>;
}

export function useWorkspace() {
  const ctx = use(Ctx);
  if (!ctx) throw new Error("useWorkspace fuera de WorkspaceProvider");
  return ctx;
}
