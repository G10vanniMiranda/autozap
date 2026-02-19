import Link from "next/link";
import { redirect } from "next/navigation";
import { ensureTenantForUser } from "@/lib/tenant";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { supabase, tenant } = await ensureTenantForUser();
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("status, plan")
    .eq("tenant_id", tenant.id)
    .maybeSingle();

  async function signOutAction() {
    "use server";
    const { supabase: scoped } = await ensureTenantForUser();
    await scoped.auth.signOut();
    redirect("/auth");
  }

  const subStatus = subscription?.status ?? "inactive";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-4 p-4">
      <header className="card flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Tenant</p>
          <h1 className="text-xl font-bold">{tenant.name}</h1>
          <p className="text-sm text-slate-600">Slug publico: /u/{tenant.slug}</p>
        </div>

        <nav className="flex flex-wrap items-center gap-2 text-sm">
          <Link className="secondary rounded-md px-3 py-2" href="/app">
            Dashboard
          </Link>
          <Link className="secondary rounded-md px-3 py-2" href="/app/bio">
            Bio
          </Link>
          <Link className="secondary rounded-md px-3 py-2" href="/app/orcamento">
            Orcamento
          </Link>
          <Link className="secondary rounded-md px-3 py-2" href="/app/leads">
            Leads
          </Link>
          <Link className="secondary rounded-md px-3 py-2" href="/app/billing">
            Billing
          </Link>
          <form action={signOutAction}>
            <button className="secondary" type="submit">
              Sair
            </button>
          </form>
        </nav>
      </header>

      {subStatus !== "active" ? (
        <div className="notice">
          Sua assinatura esta <strong>{subStatus}</strong>. Recursos de criacao ficam limitados ate ativacao.
          <Link href="/app/billing" className="ml-2 underline">
            Ir para upgrade
          </Link>
        </div>
      ) : null}

      {children}
    </main>
  );
}

