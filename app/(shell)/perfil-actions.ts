"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { pbJson, type Perfil } from "@/lib/pb";
import { COOKIE_PERFIL } from "@/lib/perfil";

async function elegir(id: string) {
  (await cookies()).set(COOKIE_PERFIL, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  revalidatePath("/", "layout");
}

export async function cambiarPerfil(form: FormData) {
  const id = String(form.get("id") ?? "");
  if (/^[a-z0-9]{15}$/.test(id)) await elegir(id);
}

export async function crearPerfil(form: FormData) {
  const nombre = String(form.get("nombre") ?? "").trim().slice(0, 60);
  if (!nombre) return;
  const p = (await pbJson("POST", "collections/social_perfiles/records", { nombre, orden: Date.now() })) as Perfil;
  await elegir(p.id);
}
