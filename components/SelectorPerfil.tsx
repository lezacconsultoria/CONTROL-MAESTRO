import { perfilActual } from "@/lib/perfil";
import SelectorPerfilUI from "./SelectorPerfilUI";

export default async function SelectorPerfil() {
  const { actual, todos } = await perfilActual();
  if (!actual) return null;
  return <SelectorPerfilUI key={actual.id} actual={actual.id} perfiles={todos.map((p) => ({ id: p.id, nombre: p.nombre }))} />;
}
