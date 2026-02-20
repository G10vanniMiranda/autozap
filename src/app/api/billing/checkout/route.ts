import { NextResponse } from "next/server";
import { supabaseServerClient } from "@/lib/supabase/server";
import { createAsaasCustomer, createAsaasSubscription } from "@/lib/asaas";

const PLAN_PRICE: Record<"basic" | "pro" | "elite", number> = {
  basic: Number(process.env.ASAAS_PLAN_BASIC_VALUE ?? 49),
  pro: Number(process.env.ASAAS_PLAN_PRO_VALUE ?? 99),
  elite: Number(process.env.ASAAS_PLAN_ELITE_VALUE ?? 199),
};

export async function POST(request: Request) {
  try {
    const supabase = await supabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Nao autenticado." }, { status: 401 });
    }

    const body = (await request.json()) as { plan?: "basic" | "pro" | "elite" };
    const plan = body.plan;

    if (!plan || !(plan in PLAN_PRICE)) {
      return NextResponse.json({ error: "Plano invalido." }, { status: 400 });
    }

    const { data: membership } = await supabase.from("tenant_members").select("tenant_id").eq("user_id", user.id).limit(1).maybeSingle();

    if (!membership) {
      return NextResponse.json({ error: "Tenant nao encontrado." }, { status: 404 });
    }

    const tenantId = membership.tenant_id;
    const [{ data: tenant }, { data: profile }] = await Promise.all([
      supabase.from("tenants").select("name").eq("id", tenantId).maybeSingle(),
      supabase.from("profiles").select("full_name, email").eq("user_id", user.id).maybeSingle(),
    ]);

    const { data: existingSub } = await supabase.from("subscriptions").select("*").eq("tenant_id", tenantId).maybeSingle();

    let customerId = existingSub?.provider_customer_id || null;

    if (!customerId) {
      const customer = await createAsaasCustomer({
        name: tenant?.name ?? profile?.full_name ?? "Cliente",
        email: profile?.email ?? user.email ?? "cliente@example.com",
        externalReference: tenantId,
      });
      customerId = customer.id;
    }

    const nextDueDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const subscription = await createAsaasSubscription({
      customer: customerId,
      value: PLAN_PRICE[plan],
      nextDueDate,
      description: `Plano ${plan.toUpperCase()} - AutoZap Pro`,
      externalReference: tenantId,
    });

    await supabase.from("subscriptions").upsert({
      tenant_id: tenantId,
      provider: "asaas",
      provider_customer_id: customerId,
      provider_subscription_id: subscription.id,
      plan,
      status: "pending",
      updated_at: new Date().toISOString(),
    });

    const checkoutUrl = subscription.invoiceUrl ?? `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/app/billing`;

    return NextResponse.json({ checkoutUrl });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Falha ao criar checkout." },
      { status: 500 },
    );
  }
}
