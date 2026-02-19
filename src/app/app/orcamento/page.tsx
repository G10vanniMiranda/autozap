import { revalidatePath } from "next/cache";
import { ensureTenantForUser } from "@/lib/tenant";
import { safeJsonParse, validateWhatsAppNumber } from "@/lib/validators";

type FieldConfig = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number";
  required?: boolean;
};

export default async function OrcamentoPage() {
  const { supabase, tenant } = await ensureTenantForUser();

  const { data: quote } = await supabase.from("quote_forms").select("*").eq("tenant_id", tenant.id).maybeSingle();

  async function saveQuoteAction(formData: FormData) {
    "use server";
    const { supabase: scoped, tenant: scopedTenant } = await ensureTenantForUser();

    const whatsappNumber = validateWhatsAppNumber(String(formData.get("whatsapp_number") || ""));
    const fieldsText = String(formData.get("fields") || "[]");
    const fields = safeJsonParse<FieldConfig[]>(fieldsText, []);

    if (!Array.isArray(fields)) {
      throw new Error("JSON de campos invalido.");
    }

    await scoped.from("quote_forms").upsert({
      tenant_id: scopedTenant.id,
      whatsapp_number: whatsappNumber,
      intro_text: String(formData.get("intro_text") || ""),
      fields,
      redirect_mode: "whatsapp",
    });

    revalidatePath("/app/orcamento");
    revalidatePath(`/u/${scopedTenant.slug}/orcamento`);
  }

  return (
    <section className="card space-y-3">
      <h2 className="text-lg font-semibold">Configurar Orcamento</h2>
      <form action={saveQuoteAction} className="space-y-3">
        <div>
          <label>WhatsApp (E.164 sem simbolos)</label>
          <input name="whatsapp_number" defaultValue={quote?.whatsapp_number ?? "5511999999999"} required />
        </div>

        <div>
          <label>Texto introdutorio</label>
          <textarea name="intro_text" rows={2} defaultValue={quote?.intro_text ?? ""} />
        </div>

        <div>
          <label>Campos do formulario (JSON)</label>
          <textarea
            name="fields"
            rows={10}
            defaultValue={JSON.stringify(
              quote?.fields ?? [
                { key: "servico", label: "Servico", type: "text", required: true },
                { key: "descricao", label: "Descricao", type: "textarea", required: false },
              ],
              null,
              2,
            )}
          />
          <p className="text-xs text-slate-500">
            Exemplo: <code>{`[{"key":"nome","label":"Nome","type":"text","required":true}]`}</code>
          </p>
        </div>

        <button type="submit">Salvar configuracao</button>
      </form>
    </section>
  );
}

