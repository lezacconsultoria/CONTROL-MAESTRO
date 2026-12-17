import "server-only";
import { cookies } from "next/headers";
import { pbTodos, type Perfil } from "./pb";

export const COOKIE_PERFIL = "perfil";

// Las métricas de Instagram (ig_*) las recolecta n8n solo para esta cuenta.
// Cuentas de Instagram cuyas métricas recolecta n8n (las filas llevan `ig_handle`).
export const IG_CON_METRICAS = ["lezacconsultoria", "clubturnos"];
export const igConMetricas = (cuentas: { plataforma: string; handle: string }[]) =>
  cuentas.find((c) => c.plataforma === "instagram" && IG_CON_METRICAS.includes(c.handle))?.handle;

/** Perfil elegido en el selector (cookie); si no hay o ya no existe, el primero. */
export async function perfilActual() {
  const todos = await pbTodos<Perfil>("social_perfiles", "", "orden");
  const id = (await cookies()).get(COOKIE_PERFIL)?.value;
  const actual = todos.find((p) => p.id === id) ?? todos[0];
  return { actual, todos };
}

/** Filtro de PocketBase para quedarse con lo que pertenece a las cuentas del perfil. */
export const delPerfil = (perfilId: string | undefined, campo = "cuenta.perfil") => (perfilId ? `${campo}="${perfilId}"` : "");
