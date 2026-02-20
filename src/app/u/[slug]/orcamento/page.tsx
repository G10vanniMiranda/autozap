import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { supabaseServerClient } from "@/lib/supabase/server";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type QuoteField = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number";
  required?: boolean;
};

export default async function PublicQuotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await supabaseServerClient();

  const [{ data: bio }, { data: quote }] = await Promise.all([
    supabase.from("public_bio").select("slug, title").eq("slug", slug).maybeSingle(),
    supabase.from("public_quote_forms").select("*").eq("slug", slug).maybeSingle(),
  ]);

  if (!bio || !quote) {
    notFound();
  }

  const bioTitle = bio.title;
  const fields = Array.isArray(quote.fields) ? (quote.fields as unknown as QuoteField[]) : [];

  async function submitAction(formData: FormData) {
    "use server";

    const scopedSupabase = await supabaseServerClient();
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();

    if (!name) {
      throw new Error("Informe seu nome.");
    }

    const entries = fields.map((field) => {
      const value = String(formData.get(field.key) || "").trim();
      return { ...field, value };
    });

    const itemsText = entries.filter((item) => item.value).map((item) => `- ${item.label}: ${item.value}`);

    const messageLines = [
      `Novo pedido de orcamento (${bioTitle})`,
      `Nome: ${name}`,
      phone ? `Telefone: ${phone}` : "",
      ...itemsText,
    ].filter(Boolean);

    const message = messageLines.join("\n");

    const { data, error } = await scopedSupabase.rpc("create_public_lead", {
      p_slug: slug,
      p_name: name,
      p_phone: phone || null,
      p_message: message,
      p_meta: {
        items: entries,
      },
    });

    if (error || !data?.length) {
      throw new Error(error?.message || "Nao foi possivel enviar o lead.");
    }

    const whatsappNumber = data[0].whatsapp_number;
    const waUrl = buildWhatsAppUrl(whatsappNumber, message);

    redirect(waUrl);
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-xl p-4">
      <section className="card space-y-4">
        <h1 className="text-2xl font-bold">Orcamento - {bioTitle}</h1>
        <p className="text-sm text-slate-600">{quote.intro_text ?? "Preencha para continuar no WhatsApp."}</p>

        <form action={submitAction} className="space-y-3">
          <div>
            <label>Nome</label>
            <input name="name" required />
          </div>
          <div>
            <label>Telefone</label>
            <input name="phone" />
          </div>

          {fields.map((field) => (
            <div key={field.key}>
              <label>{field.label}</label>
              {field.type === "textarea" ? (
                <textarea name={field.key} required={field.required} rows={3} />
              ) : (
                <input type={field.type === "number" ? "number" : "text"} name={field.key} required={field.required} />
              )}
            </div>
          ))}

          <button type="submit">Enviar e abrir WhatsApp</button>
        </form>
      </section>
    </main>
  );
}

