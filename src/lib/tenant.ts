import { redirect } from "next/navigation";
import { slugify, isValidSlug } from "@/lib/validators";
import { supabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

type Tenant = Database["public"]["Tables"]["tenants"]["Row"];
type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];

export async function requireUser() {
  const supabase = await supabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  return { supabase, user };
}

async function generateUniqueSlug(base: string, check: (slug: string) => Promise<boolean>) {
  const normalized = slugify(base) || `tenant-${Math.floor(Math.random() * 10000)}`;
  let candidate = normalized;
  let index = 1;

  while (await check(candidate)) {
    candidate = `${normalized}-${index}`;
    index += 1;
  }

  return candidate;
}

export async function ensureTenantForUser() {
  const { supabase, user } = await requireUser();

  const { data: membership } = await supabase
    .from("tenant_members")
    .select("tenant_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (membership?.tenant_id) {
    const { data: existingTenant } = await supabase.from("tenants").select("*").eq("id", membership.tenant_id).maybeSingle();

    if (existingTenant) {
      return {
        supabase,
        user,
        tenant: existingTenant as Tenant,
        role: membership.role,
      };
    }
  }

  const preferredSlug = user.user_metadata?.desired_slug as string | undefined;
  const emailPrefix = user.email?.split("@")[0] ?? `tenant-${user.id.slice(0, 8)}`;
  const baseSlug = preferredSlug && isValidSlug(preferredSlug) ? preferredSlug : emailPrefix;

  const slug = await generateUniqueSlug(baseSlug, async (candidate) => {
    const { data } = await supabase.from("tenants").select("id").eq("slug", candidate).maybeSingle();
    return Boolean(data);
  });

  const tenantName = user.user_metadata?.full_name || emailPrefix;

  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .insert({ name: tenantName, slug })
    .select("*")
    .single();

  if (tenantError || !tenant) {
    throw new Error(tenantError?.message ?? "Nao foi possivel criar tenant.");
  }

  await supabase.from("tenant_members").insert({ tenant_id: tenant.id, user_id: user.id, role: "owner" });

  await supabase.from("profiles").upsert({
    user_id: user.id,
    full_name: (user.user_metadata?.full_name as string | undefined) ?? null,
    email: user.email ?? null,
  });

  await supabase.from("bio_pages").upsert({
    tenant_id: tenant.id,
    title: tenantName,
    bio: "Escreva uma bio curta para seus visitantes.",
  });

  await supabase.from("quote_forms").upsert({
    tenant_id: tenant.id,
    whatsapp_number: "5511999999999",
    intro_text: "Preencha os dados para receber seu orcamento.",
    fields: [
      { key: "servico", label: "Servico", type: "text", required: true },
      { key: "prazo", label: "Prazo", type: "text", required: false },
      { key: "orcamento", label: "Faixa de valor", type: "text", required: false },
    ],
  });

  await supabase.from("subscriptions").upsert({
    tenant_id: tenant.id,
    provider: "asaas",
    plan: "basic",
    status: "inactive",
  });

  return {
    supabase,
    user,
    tenant,
    role: "owner",
  };
}

export async function getCurrentSubscription(tenantId: string): Promise<Subscription | null> {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("subscriptions").select("*").eq("tenant_id", tenantId).maybeSingle();
  return data;
}

