import { revalidatePath } from "next/cache";
import { ensureTenantForUser } from "@/lib/tenant";
import type { LeadStatus } from "@/lib/supabase/types";

const LEAD_STATUSES: LeadStatus[] = ["new", "contacted", "won", "lost"];

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const params = await searchParams;
  const { supabase, tenant } = await ensureTenantForUser();

  const selectedStatus = LEAD_STATUSES.includes(params.status as LeadStatus)
    ? (params.status as LeadStatus)
    : "all";

  let query = supabase
    .from("leads")
    .select("id, name, phone, source, status, created_at, message")
    .eq("tenant_id", tenant.id)
    .order("created_at", { ascending: false })
    .limit(200);

  if (selectedStatus !== "all") {
    query = query.eq("status", selectedStatus);
  }

  const { data: leads } = await query;

  async function updateStatusAction(formData: FormData) {
    "use server";
    const { supabase: scoped, tenant: scopedTenant } = await ensureTenantForUser();
    const id = String(formData.get("id") || "");
    const status = String(formData.get("status") || "new") as LeadStatus;

    if (!LEAD_STATUSES.includes(status)) {
      throw new Error("Status invalido.");
    }

    await scoped.from("leads").update({ status }).eq("tenant_id", scopedTenant.id).eq("id", id);
    revalidatePath("/app/leads");
  }

  return (
    <section className="card space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold">Leads</h2>
        {(["all", ...LEAD_STATUSES] as const).map((status) => (
          <a
            key={status}
            className={`rounded-md border px-2 py-1 text-xs ${selectedStatus === status ? "bg-slate-900 text-white" : ""}`}
            href={`/app/leads${status === "all" ? "" : `?status=${status}`}`}
          >
            {status}
          </a>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-2">Data</th>
              <th className="p-2">Nome</th>
              <th className="p-2">Telefone</th>
              <th className="p-2">Mensagem</th>
              <th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {leads?.map((lead) => (
              <tr key={lead.id} className="border-b align-top">
                <td className="p-2">{new Date(lead.created_at).toLocaleString("pt-BR")}</td>
                <td className="p-2">{lead.name}</td>
                <td className="p-2">{lead.phone ?? "-"}</td>
                <td className="p-2">{lead.message ?? "-"}</td>
                <td className="p-2">
                  <form action={updateStatusAction} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={lead.id} />
                    <select name="status" defaultValue={lead.status}>
                      {LEAD_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <button type="submit">Salvar</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!leads?.length ? <p className="text-sm text-slate-600">Nenhum lead encontrado.</p> : null}
    </section>
  );
}

