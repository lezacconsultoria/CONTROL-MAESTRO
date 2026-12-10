import { PB_URL, pb, pbTodos, type List, type SocialPost, type Cuenta } from "@/lib/pb";
import { aInputLocal } from "@/lib/fecha";
import { perfilActual } from "@/lib/perfil";
import EditorForm, { type PostEditable } from "./EditorForm";

export default async function Editor({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; fecha?: string; aviso?: string }>;
}) {
  const { id, fecha, aviso } = await searchParams;
  const { actual } = await perfilActual();
  const [cuentasRes, usados] = await Promise.all([
    pb<List<Cuenta>>(
      `collections/social_cuentas/records?perPage=50&filter=${encodeURIComponent(
        `plataforma!="tiktok"${actual ? ` && perfil="${actual.id}"` : ""}`,
      )}`,
    ),
    pbTodos<{ campo: string; valor: string }>("social_historial", "", "-ultimo_uso"),
  ]);
  const cuentas = cuentasRes.items;
  const post = id ? await pb<SocialPost>(`collections/social_posts/records/${encodeURIComponent(id)}`) : null;
  // Un post de otro perfil se puede abrir igual: se suma su cuenta a la lista.
  if (post && !cuentas.some((c) => c.id === post.cuenta)) {
    const propia = await pb<Cuenta>(`collections/social_cuentas/records/${encodeURIComponent(post.cuenta)}`).catch(() => null);
    if (propia) cuentas.push(propia);
  }
  const historial = {
    hashtags: usados.filter((u) => u.campo === "hashtags").map((u) => u.valor),
    pilar: usados.filter((u) => u.campo === "pilar").map((u) => u.valor),
  };
  if (!cuentas.length) {
    return (
      <div>
        <h1 className="mb-3 font-display text-2xl font-bold">Nuevo post</h1>
        <p className="text-sm text-muted">Este perfil todavía no tiene cuentas conectadas desde las que publicar.</p>
      </div>
    );
  }
  let p: PostEditable = {
    id: "",
    cuenta: (cuentas.find((c) => c.plataforma === "instagram") ?? cuentas[0])?.id ?? "",
    tipo: "imagen",
    caption: "",
    hashtags: "",
    pilar: "",
    portada: "",
    tapa: "",
    programado_en: fecha ? `${fecha}T10:00` : "",
    estado: "borrador",
    error: "",
    media: [],
  };
  if (post) {
    const r = post;
    p = {
      id: r.id,
      cuenta: r.cuenta,
      tipo: r.tipo,
      caption: r.caption,
      hashtags: r.hashtags,
      pilar: r.pilar ?? "",
      portada: r.portada ? `${PB_URL}/api/files/social_posts/${r.id}/${r.portada}` : "",
      tapa: r.tapa ? `${PB_URL}/api/files/social_posts/${r.id}/${r.tapa}` : "",
      programado_en: aInputLocal(r.programado_en),
      estado: r.estado,
      error: r.error,
      media: (r.media ?? []).map((n) => ({
        nombre: n,
        url: `${PB_URL}/api/files/social_posts/${r.id}/${n}`,
      })),
    };
  }
  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold">{id ? "Editar post" : "Nuevo post"}</h1>
      <EditorForm key={p.id || "nuevo"} post={p} cuentas={cuentas} aviso={aviso} historial={historial} />
    </div>
  );
}
