"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deletePageForever, restorePage } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { ConfirmDelete } from "./confirm-delete";

export function ArchivedBanner({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 bg-destructive px-4 py-2 text-sm text-white">
      <span>Esta página está en la papelera.</span>
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        className="border-white/60 bg-transparent text-white hover:bg-white/15 hover:text-white"
        onClick={() => start(async () => {
          await restorePage(id);
          toast.success("Página restaurada");
        })}
      >
        Restaurar
      </Button>
      <ConfirmDelete
        onConfirm={() =>
          start(async () => {
            await deletePageForever(id);
            router.push("/");
          })
        }
        trigger={
          <Button size="sm" variant="outline" disabled={pending} className="border-white/60 bg-transparent text-white hover:bg-white/15 hover:text-white">
            Eliminar para siempre
          </Button>
        }
      />
    </div>
  );
}
