"use client";

/*!
 * Espacio — menú de clic derecho propio.
 * © Sebastián Tipán · Sebas Dev
 * Sustituye el menú del navegador: copiar, cortar, pegar, enlaces, navegación y tema.
 * Mantén Mayús al hacer clic derecho para ver el menú original del navegador.
 */
import { useState } from "react";
import { useTheme } from "next-themes";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClipboardPasteIcon,
  CopyIcon,
  ExternalLinkIcon,
  LinkIcon,
  MonitorIcon,
  MoonIcon,
  RotateCwIcon,
  ScissorsIcon,
  SearchIcon,
  SquareDashedMousePointerIcon,
  SunIcon,
  SunMoonIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

/** Evento que abre la búsqueda (lo escucha SearchCommand). */
export const OPEN_SEARCH_EVENT = "espacio:abrir-busqueda";

type Target = {
  /** Campo de texto o zona editable bajo el cursor. */
  field: HTMLInputElement | HTMLTextAreaElement | HTMLElement | null;
  text: string;
  range: Range | null;
  inputSel: { start: number; end: number } | null;
  href: string | null;
};

const EMPTY: Target = { field: null, text: "", range: null, inputSel: null, href: null };
const isTextInput = (el: Element | null): el is HTMLInputElement | HTMLTextAreaElement =>
  el instanceof HTMLTextAreaElement ||
  (el instanceof HTMLInputElement && /^(text|search|email|url|tel|password|number|)$/.test(el.type));

function readTarget(el: HTMLElement): Target {
  const input = el.closest("input, textarea");
  const editableRoot = el.isContentEditable ? (el.closest('[contenteditable="true"]') as HTMLElement | null) : null;
  const sel = window.getSelection();
  const anchor = el.closest("a[href]") as HTMLAnchorElement | null;
  if (isTextInput(input) && !input.readOnly && !input.disabled) {
    // Los campos de correo o número no exponen selectionStart: se usa la selección del documento.
    if (input.selectionStart === null || input.selectionEnd === null) {
      return { field: input, text: sel?.toString() ?? "", range: null, inputSel: null, href: anchor?.href ?? null };
    }
    const start = input.selectionStart;
    const end = input.selectionEnd;
    return { field: input, text: input.value.slice(start, end), range: null, inputSel: { start, end }, href: anchor?.href ?? null };
  }
  return {
    field: editableRoot,
    text: sel?.toString() ?? "",
    range: sel && sel.rangeCount > 0 ? sel.getRangeAt(0).cloneRange() : null,
    inputSel: null,
    href: anchor?.href ?? null,
  };
}

/** Devuelve el foco y la selección al sitio donde se hizo clic derecho. */
function restore(t: Target) {
  if (isTextInput(t.field)) {
    t.field.focus();
    if (t.inputSel) t.field.setSelectionRange(t.inputSel.start, t.inputSel.end);
    return;
  }
  t.field?.focus();
  if (t.range) {
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(t.range);
  }
}

export function AppContextMenu({ children }: { children: React.ReactNode }) {
  const { theme, setTheme } = useTheme();
  const [target, setTarget] = useState<Target>(EMPTY);

  // Se ejecuta tras cerrar el menú, para que el foco ya haya vuelto a la página.
  const run = (fn: (t: Target) => void | Promise<void>) => () => {
    const t = target;
    setTimeout(() => {
      Promise.resolve(fn(t)).catch(() => toast.error("El navegador no permitió usar el portapapeles."));
    }, 0);
  };

  const copy = run(async (t) => {
    restore(t);
    if (!document.execCommand("copy")) await navigator.clipboard.writeText(t.text);
  });
  const cut = run((t) => {
    restore(t);
    document.execCommand("cut");
  });
  const paste = run(async (t) => {
    const text = await navigator.clipboard.readText();
    restore(t);
    if (!isTextInput(t.field) && t.field) {
      // Los editores de bloques procesan el pegado como un pegado real (formato, listas…).
      const data = new DataTransfer();
      data.setData("text/plain", text);
      const event = new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true });
      if (!(document.activeElement ?? t.field).dispatchEvent(event)) return;
    }
    document.execCommand("insertText", false, text);
  });
  const selectAll = run((t) => {
    if (isTextInput(t.field)) {
      t.field.focus();
      t.field.select();
      return;
    }
    t.field?.focus();
    document.execCommand("selectAll");
  });
  const copyLink = run(async (t) => {
    if (!t.href) return;
    await navigator.clipboard.writeText(t.href);
    toast.success("Enlace copiado");
  });

  const editable = Boolean(target.field);
  const hasSelection = target.text.length > 0;

  return (
    <ContextMenu>
      <ContextMenuTrigger
        className="contents select-auto"
        onContextMenu={(e) => {
          if (e.shiftKey) {
            // Mayús + clic derecho: menú original del navegador.
            e.preventBaseUIHandler();
            return;
          }
          setTarget(readTarget(e.target as HTMLElement));
        }}
      >
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="glass-strong w-56">
        <ContextMenuGroup>
          {editable && (
            <ContextMenuItem disabled={!hasSelection} onClick={cut}>
              <ScissorsIcon />
              Cortar
              <ContextMenuShortcut>Ctrl X</ContextMenuShortcut>
            </ContextMenuItem>
          )}
          <ContextMenuItem disabled={!hasSelection} onClick={copy}>
            <CopyIcon />
            Copiar
            <ContextMenuShortcut>Ctrl C</ContextMenuShortcut>
          </ContextMenuItem>
          {editable && (
            <ContextMenuItem onClick={paste}>
              <ClipboardPasteIcon />
              Pegar
              <ContextMenuShortcut>Ctrl V</ContextMenuShortcut>
            </ContextMenuItem>
          )}
          <ContextMenuItem onClick={selectAll}>
            <SquareDashedMousePointerIcon />
            Seleccionar todo
            <ContextMenuShortcut>Ctrl A</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>

        {target.href && (
          <>
            <ContextMenuSeparator />
            <ContextMenuGroup>
              <ContextMenuItem onClick={() => target.href && window.open(target.href, "_blank", "noopener")}>
                <ExternalLinkIcon />
                Abrir en pestaña nueva
              </ContextMenuItem>
              <ContextMenuItem onClick={copyLink}>
                <LinkIcon />
                Copiar enlace
              </ContextMenuItem>
            </ContextMenuGroup>
          </>
        )}

        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuItem onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))}>
            <SearchIcon />
            Buscar
            <ContextMenuShortcut>Ctrl K</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={() => history.back()}>
            <ArrowLeftIcon />
            Atrás
          </ContextMenuItem>
          <ContextMenuItem onClick={() => history.forward()}>
            <ArrowRightIcon />
            Adelante
          </ContextMenuItem>
          <ContextMenuItem onClick={() => location.reload()}>
            <RotateCwIcon />
            Recargar
          </ContextMenuItem>
        </ContextMenuGroup>

        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <SunMoonIcon />
            Tema
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className="glass-strong">
            <ContextMenuRadioGroup value={theme ?? "system"} onValueChange={(v) => setTheme(String(v))}>
              <ContextMenuRadioItem value="light">
                <SunIcon />
                Claro
              </ContextMenuRadioItem>
              <ContextMenuRadioItem value="dark">
                <MoonIcon />
                Oscuro
              </ContextMenuRadioItem>
              <ContextMenuRadioItem value="system">
                <MonitorIcon />
                Sistema
              </ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}
