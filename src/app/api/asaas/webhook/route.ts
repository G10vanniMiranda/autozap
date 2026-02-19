import { NextResponse } from "next/server";
import { supabaseAdminClient } from "@/lib/supabase/admin";

type AsaasWebhookPayload = {
  id?: string;
  event?: string;
  externalReference?: string;
  payment?: {
    id?: string;
    dueDate?: string;
    subscription?: string;
    externalReference?: string;
  };
  subscription?: {
    id?: string;
    nextDueDate?: string;
    externalReference?: string;
  };
};

function normalizeEventStatus(eventName: string) {
  const normalized = eventName.toUpperCase();

  if (["PAYMENT_CONFIRMED", "PAYMENT_RECEIVED", "SUBSCRIPTION_CREATED", "SUBSCRIPTION_RENEWED"].includes(normalized)) {
    return "active" as const;
  }

  if (["PAYMENT_OVERDUE", "PAYMENT_DELETED", "PAYMENT_AWAITING_RISK_ANALYSIS"].includes(normalized)) {
    return "past_due" as const;
  }

  if (["SUBSCRIPTION_DELETED", "PAYMENT_REFUNDED"].includes(normalized)) {
    return "canceled" as const;
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const expectedToken = process.env.ASAAS_WEBHOOK_SECRET;
    const providedToken = request.headers.get("asaas-access-token");

    if (expectedToken && providedToken !== expectedToken) {
      return NextResponse.json({ error: "Webhook nao autorizado." }, { status: 401 });
    }

    const payload = (await request.json()) as AsaasWebhookPayload;
    const eventName = String(payload.event ?? "UNKNOWN");
    const externalId = String(payload.id ?? `${eventName}-${payload.payment?.id ?? payload.subscription?.id ?? Date.now()}`);

    const { error: eventError } = await supabaseAdminClient.from("webhook_events").insert({
      provider: "asaas",
      external_id: externalId,
      payload,
    });

    if (eventError && eventError.code === "23505") {
      return NextResponse.json({ ok: true, duplicated: true });
    }

    if (eventError) {
      return NextResponse.json({ error: eventError.message }, { status: 500 });
    }

    const mappedStatus = normalizeEventStatus(eventName);
    if (!mappedStatus) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const tenantId =
      payload.payment?.externalReference ?? payload.subscription?.externalReference ?? payload.externalReference ?? null;

    const providerSubscriptionId = payload.payment?.subscription ?? payload.subscription?.id ?? null;
    const dueDate = payload.payment?.dueDate ?? payload.subscription?.nextDueDate ?? null;

    const updatePayload = {
      status: mappedStatus,
      current_period_end: dueDate ? new Date(dueDate).toISOString() : null,
      updated_at: new Date().toISOString(),
      provider: "asaas",
      provider_subscription_id: providerSubscriptionId,
    };

    if (tenantId) {
      await supabaseAdminClient.from("subscriptions").update(updatePayload).eq("tenant_id", String(tenantId));
    } else if (providerSubscriptionId) {
      await supabaseAdminClient
        .from("subscriptions")
        .update(updatePayload)
        .eq("provider_subscription_id", String(providerSubscriptionId));
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Falha no webhook." },
      { status: 500 },
    );
  }
}

