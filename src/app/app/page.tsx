import Link from "next/link";
import { ensureTenantForUser } from "@/lib/tenant";

export default async function DashboardPage() {
  const { supabase, tenant } = await ensureTenantForUser();

  const [{ count: linksCount }, { count: leadsCount }, { data: sub }] = await Promise.all([
    supabase.from("bio_links").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id),
    supabase.from("subscriptions").select("plan, status").eq("tenant_id", tenant.id).maybeSingle(),
  ]);

  return (
    <section className="grid-cards">
      <article className="card">
        <h2 className="font-semibold">Bio</h2>
        <p className="text-sm text-slate-600">{linksCount ?? 0} links cadastrados</p>
        <Link className="underline" href="/app/bio">
          Editar bio
        </Link>
      </article>

      <article className="card">
        <h2 className="font-semibold">Orcamento</h2>
        <p className="text-sm text-slate-600">Configure campos e WhatsApp</p>
        <Link className="underline" href="/app/orcamento">
          Editar formulario
        </Link>
      </article>

      <article className="card">
        <h2 className="font-semibold">Leads</h2>
        <p className="text-sm text-slate-600">{leadsCount ?? 0} leads totais</p>
        <Link className="underline" href="/app/leads">
          Ver leads
        </Link>
      </article>

      <article className="card">
        <h2 className="font-semibold">Billing</h2>
        <p className="text-sm text-slate-600">
          Plano {sub?.plan ?? "basic"} - status {sub?.status ?? "inactive"}
        </p>
        <Link className="underline" href="/app/billing">
          Gerenciar assinatura
        </Link>
      </article>

      <article className="card col-span-full">
        <h2 className="font-semibold">Publicacao</h2>
        <p className="text-sm text-slate-600">Link publico: /u/{tenant.slug}</p>
        <p className="text-sm text-slate-600">Formulario: /u/{tenant.slug}/orcamento</p>
      </article>
    </section>
  );
}

