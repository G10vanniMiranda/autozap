import { revalidatePath } from "next/cache";
import { ensureTenantForUser } from "@/lib/tenant";
import { canCreateWithLimit, getPlanConfig } from "@/lib/plans";
import { sanitizeUrl } from "@/lib/validators";

async function getLimits(tenantId: string) {
  const { supabase } = await ensureTenantForUser();
  const { data: sub } = await supabase.from("subscriptions").select("plan, status").eq("tenant_id", tenantId).maybeSingle();
  const config = getPlanConfig(sub?.plan);
  const { count } = await supabase
    .from("bio_links")
    .select("id", { count: "exact", head: true })
    .eq("tenant_id", tenantId);

  return {
    currentLinks: count ?? 0,
    linkLimit: sub?.status === "active" ? config.linksLimit : 0,
    status: sub?.status ?? "inactive",
    plan: sub?.plan ?? "basic",
  };
}

export default async function BioPage() {
  const { supabase, tenant } = await ensureTenantForUser();

  const [{ data: bio }, { data: links }, limits] = await Promise.all([
    supabase.from("bio_pages").select("*").eq("tenant_id", tenant.id).maybeSingle(),
    supabase.from("bio_links").select("*").eq("tenant_id", tenant.id).order("position", { ascending: true }),
    getLimits(tenant.id),
  ]);

  async function saveBioAction(formData: FormData) {
    "use server";
    const { supabase: scoped, tenant: scopedTenant } = await ensureTenantForUser();
    await scoped
      .from("bio_pages")
      .upsert({
        tenant_id: scopedTenant.id,
        title: String(formData.get("title") || "Minha Bio"),
        bio: String(formData.get("bio") || ""),
        avatar_url: String(formData.get("avatar_url") || "") || null,
      });
    revalidatePath("/app/bio");
    revalidatePath(`/u/${scopedTenant.slug}`);
  }

  async function addLinkAction(formData: FormData) {
    "use server";
    const { supabase: scoped, tenant: scopedTenant } = await ensureTenantForUser();
    const state = await getLimits(scopedTenant.id);

    if (!canCreateWithLimit(state.currentLinks, state.linkLimit)) {
      throw new Error("Limite de links atingido para seu plano/assinatura.");
    }

    const cleanUrl = sanitizeUrl(String(formData.get("url") || ""));
    const label = String(formData.get("label") || "").trim();

    if (!label) throw new Error("Informe um rotulo para o link.");

    const nextPosition = (links?.[links.length - 1]?.position ?? 0) + 1;

    await scoped.from("bio_links").insert({
      tenant_id: scopedTenant.id,
      label,
      url: cleanUrl,
      position: nextPosition,
      is_active: true,
    });

    revalidatePath("/app/bio");
    revalidatePath(`/u/${scopedTenant.slug}`);
  }

  async function updateLinkAction(formData: FormData) {
    "use server";
    const { supabase: scoped, tenant: scopedTenant } = await ensureTenantForUser();
    const id = String(formData.get("id") || "");
    const payload: { label?: string; url?: string; position?: number; is_active?: boolean } = {};

    if (formData.get("label") !== null) payload.label = String(formData.get("label") || "").trim();
    if (formData.get("url") !== null) payload.url = sanitizeUrl(String(formData.get("url") || ""));
    if (formData.get("position") !== null) payload.position = Number(formData.get("position") || 0);
    payload.is_active = formData.get("is_active") === "on";

    await scoped.from("bio_links").update(payload).eq("id", id).eq("tenant_id", scopedTenant.id);

    revalidatePath("/app/bio");
    revalidatePath(`/u/${scopedTenant.slug}`);
  }

  async function deleteLinkAction(formData: FormData) {
    "use server";
    const { supabase: scoped, tenant: scopedTenant } = await ensureTenantForUser();
    const id = String(formData.get("id") || "");
    await scoped.from("bio_links").delete().eq("id", id).eq("tenant_id", scopedTenant.id);
    revalidatePath("/app/bio");
    revalidatePath(`/u/${scopedTenant.slug}`);
  }

  return (
    <section className="space-y-4">
      <article className="card space-y-3">
        <h2 className="text-lg font-semibold">Bio page</h2>
        <p className="text-sm text-slate-600">Plano: {limits.plan} | Status: {limits.status}</p>
        <form action={saveBioAction} className="space-y-2">
          <div>
            <label>Titulo</label>
            <input name="title" defaultValue={bio?.title ?? ""} required />
          </div>
          <div>
            <label>Bio</label>
            <textarea name="bio" defaultValue={bio?.bio ?? ""} rows={3} />
          </div>
          <div>
            <label>Avatar URL</label>
            <input name="avatar_url" defaultValue={bio?.avatar_url ?? ""} placeholder="https://..." />
          </div>
          <button type="submit">Salvar bio</button>
        </form>
      </article>

      <article className="card space-y-3">
        <h2 className="text-lg font-semibold">Adicionar link</h2>
        <p className="text-sm text-slate-600">
          Uso atual: {limits.currentLinks}/{limits.linkLimit ?? "ilimitado"}
        </p>
        <form action={addLinkAction} className="grid gap-2 md:grid-cols-[1fr_2fr_auto]">
          <input name="label" placeholder="Instagram" required />
          <input name="url" placeholder="https://instagram.com/voce" required />
          <button type="submit">Adicionar</button>
        </form>
      </article>

      <article className="card space-y-3">
        <h2 className="text-lg font-semibold">Links cadastrados</h2>
        <div className="space-y-3">
          {links?.map((link) => (
            <form key={link.id} action={updateLinkAction} className="grid gap-2 rounded-lg border border-slate-200 p-3 md:grid-cols-6">
              <input type="hidden" name="id" value={link.id} />
              <div className="md:col-span-2">
                <label>Label</label>
                <input name="label" defaultValue={link.label} required />
              </div>
              <div className="md:col-span-2">
                <label>URL</label>
                <input name="url" defaultValue={link.url} required />
              </div>
              <div>
                <label>Posicao</label>
                <input name="position" type="number" defaultValue={link.position} min={0} required />
              </div>
              <label className="flex items-center gap-2 self-end pb-2 text-sm">
                <input className="w-auto" type="checkbox" name="is_active" defaultChecked={link.is_active} /> Ativo
              </label>
              <div className="md:col-span-6 flex gap-2">
                <button type="submit">Salvar</button>
                <button formAction={deleteLinkAction} className="secondary" type="submit" name="id" value={link.id}>
                  Excluir
                </button>
              </div>
            </form>
          ))}
          {!links?.length ? <p className="text-sm text-slate-600">Nenhum link cadastrado.</p> : null}
        </div>
      </article>
    </section>
  );
}

