"use client";

import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import type { PartialBlock } from "@blocknote/core";
import { es } from "@blocknote/core/locales";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import { saveContent } from "@/lib/actions";
import { uploadFile } from "@/lib/upload-client";


type Status = "idle" | "saving" | "saved" | "error";

export default function Editor({
  id,
  initialContent,
  readOnly,
  uploads = false,
}: {
  id: string;
  initialContent: unknown;
  readOnly: boolean;
  /** Si hay almacenamiento S3/R2, permite subir imágenes y archivos. */
  uploads?: boolean;
}) {
  const { resolvedTheme } = useTheme();
  const scheme = resolvedTheme === "dark" ? "dark" : "light";
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pending = useRef<unknown>(null);

  const editor = useCreateBlockNote({
    dictionary: { ...es, placeholders: { ...es.placeholders, default: "Escribe o pulsa «/» para comandos" } },
    initialContent:
      Array.isArray(initialContent) && initialContent.length > 0
        ? (initialContent as PartialBlock[])
        : undefined,
    uploadFile: uploads ? uploadFile : undefined,
  });

  async function flush() {
    if (pending.current === null) return;
    const doc = pending.current;
    pending.current = null;
    setStatus("saving");
    try {
      await saveContent(id, doc);
      setStatus(pending.current === null ? "saved" : "saving");
    } catch {
      setStatus("error");
    }
  }

  // Guarda lo pendiente al salir de la página.
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      void flush();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <div className="-mx-[54px]" data-page-editor>
      <BlockNoteView
        editor={editor}
        theme={scheme}
        editable={!readOnly}
        onChange={() => {
          pending.current = editor.document;
          setStatus("saving");
          clearTimeout(timer.current);
          timer.current = setTimeout(flush, 700);
        }}
      />
      <div className="pointer-events-none fixed right-5 bottom-4 text-xs text-muted-foreground" aria-live="polite">
        {status === "saving" && "Guardando…"}
        {status === "saved" && "Guardado"}
        {status === "error" && <span className="text-destructive">No se pudo guardar</span>}
      </div>
    </div>
  );
}
