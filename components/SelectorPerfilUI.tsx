"use client";

import { useEffect, useRef, useState } from "react";
import { cambiarPerfil, crearPerfil } from "@/app/(shell)/perfil-actions";

export default function SelectorPerfilUI({ actual, perfiles }: { actual: string; perfiles: { id: string; nombre: string }[] }) {
  const [abierto, setAbierto] = useState(false);
  const [nuevo, setNuevo] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const elegido = perfiles.find((p) => p.id === actual);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("mousedown", fuera);
    return () => document.removeEventListener("mousedown", fuera);
  }, [abierto]);

  return (
    <div ref={caja} className="relative mb-5">
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        className="flex w-full items-center gap-2 rounded-md border border-line bg-surface-2 px-3 py-2 text-left text-sm"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-accent text-[11px] font-bold text-white">
          {(elegido?.nombre ?? "?").slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] uppercase tracking-wide text-muted">Perfil</span>
          <span className="block truncate font-semibold">{elegido?.nombre}</span>
        </span>
        <span className="text-xs text-muted">▾</span>
      </button>

      {abierto && (
        <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-md border border-line bg-surface p-1 shadow-lg">
          {perfiles.map((p) => (
            <form key={p.id} action={cambiarPerfil}>
              <input type="hidden" name="id" value={p.id} />
              <button
                type="submit"
                className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm hover:bg-surface-2 ${p.id === actual ? "text-accent" : ""}`}
              >
                <span className="w-3 text-xs">{p.id === actual ? "✓" : ""}</span>
                <span className="truncate">{p.nombre}</span>
              </button>
            </form>
          ))}
          <div className="mt-1 border-t border-line pt-1">
            {nuevo ? (
              <form action={crearPerfil} className="flex gap-1 p-1">
                <input
                  name="nombre"
                  autoFocus
                  required
                  maxLength={60}
                  placeholder="Nombre del perfil"
                  className="min-w-0 flex-1 rounded border border-line bg-surface-2 px-2 py-1 text-sm outline-none focus:border-accent"
                />
                <button type="submit" className="rounded bg-accent px-2 text-sm font-semibold text-white">
                  Crear
                </button>
              </form>
            ) : (
              <button type="button" onClick={() => setNuevo(true)} className="w-full rounded px-2 py-1.5 text-left text-sm text-muted hover:bg-surface-2 hover:text-ink">
                + Nuevo perfil
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
