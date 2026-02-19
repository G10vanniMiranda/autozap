import { Pricing } from "@/components/Pricing";
import { ensureTenantForUser } from "@/lib/tenant";

export default async function BillingPage() {
  const { supabase, tenant } = await ensureTenantForUser();
  const { data: sub } = await supabase.from("subscriptions").select("*").eq("tenant_id", tenant.id).maybeSingle();

  return (
    <section className="space-y-4">
      <article className="card">
        <h2 className="text-lg font-semibold">Status da assinatura</h2>
        <p className="text-sm text-slate-700">Plano atual: {sub?.plan ?? "basic"}</p>
        <p className="text-sm text-slate-700">Status: {sub?.status ?? "inactive"}</p>
        <p className="text-sm text-slate-700">
          Proximo ciclo: {sub?.current_period_end ? new Date(sub.current_period_end).toLocaleDateString("pt-BR") : "-"}
        </p>
      </article>

      <Pricing context="billing" currentPlan={sub?.plan as "basic" | "pro" | "elite" | null | undefined} currentStatus={sub?.status ?? null} />
    </section>
  );
}

