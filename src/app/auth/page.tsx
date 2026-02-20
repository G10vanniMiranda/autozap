"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowserClient } from "@/lib/supabase/browser";
import { isValidSlug, slugify } from "@/lib/validators";

export default function AuthPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[radial-gradient(circle_at_10%_10%,#dbeafe_0%,#f8fafc_42%,#ffffff_100%)] p-4 md:p-8" />}>
      <AuthPageContent />
    </Suspense>
  );
}

function AuthPageContent() {
  const router = useRouter();
  const search = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [slug, setSlug] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizedSlug = useMemo(() => slugify(slug), [slug]);
  const requestedMode = search.get("mode");

  useEffect(() => {
    if (requestedMode === "login" || requestedMode === "signup") {
      setMode(requestedMode);
    }
  }, [requestedMode]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = supabaseBrowserClient();

      if (mode === "login") {
        const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
        if (loginError) throw loginError;
        router.push("/app");
        router.refresh();
        return;
      }

      if (normalizedSlug && !isValidSlug(normalizedSlug)) {
        throw new Error("Slug invalido. Use letras minusculas, numeros e hifen.");
      }

      const { error: signupError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            desired_slug: normalizedSlug || undefined,
          },
        },
      });

      if (signupError) throw signupError;

      const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
      if (loginError) throw loginError;

      router.push("/app");
      router.refresh();
    } catch (err) {
      if (err instanceof TypeError && err.message.includes("Failed to fetch")) {
        setError("Falha de conexão com Supabase. Confira NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.");
      } else {
        setError(err instanceof Error ? err.message : "Falha na autenticacao.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_10%_10%,#dbeafe_0%,#f8fafc_42%,#ffffff_100%)] p-4 md:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] w-full max-w-6xl items-center gap-6 md:grid-cols-2 md:gap-10">
        <section className="rounded-3xl border border-sky-100 bg-white/70 p-6 shadow-[0_30px_80px_-50px_rgba(2,132,199,0.45)] backdrop-blur md:p-10">
          <p className="mb-4 inline-flex rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
            SaaS Multi-tenant
          </p>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 md:text-5xl">AutoZap Pro</h1>
          <p className="mt-4 max-w-md text-base text-slate-600 md:text-lg">
            Link na Bio com formulario de orcamento, captura de leads e redirecionamento inteligente para WhatsApp.
          </p>
          <div className="mt-8 grid gap-3 text-sm text-slate-700">
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">Publicacao em minutos com sua URL publica</div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">Leads centralizados no dashboard</div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">Planos e paywall com assinaturas</div>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl md:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900">{mode === "login" ? "Bem-vindo de volta" : "Criar conta"}</h2>
            <p className="mt-1 text-sm text-slate-600">
              {mode === "login" ? "Acesse sua area de gestao." : "Comece agora e publique sua pagina em poucos minutos."}
            </p>
          </div>

          {search.get("error") ? <div className="error mb-4">{search.get("error")}</div> : null}
          {error ? <div className="error mb-4">{error}</div> : null}

          <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              className={mode === "login" ? "!bg-slate-900" : "secondary !border-0 !bg-transparent !text-slate-700"}
              onClick={() => setMode("login")}
            >
              Entrar
            </button>
            <button
              type="button"
              className={mode === "signup" ? "!bg-slate-900" : "secondary !border-0 !bg-transparent !text-slate-700"}
              onClick={() => setMode("signup")}
            >
              Criar conta
            </button>
          </div>

          <form className="space-y-4" onSubmit={onSubmit}>
            {mode === "signup" ? (
              <>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Nome</label>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Slug publico (opcional)</label>
                  <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="minha-marca" />
                  <p className="mt-1 text-xs text-slate-500">Resultado: {normalizedSlug || "-"}</p>
                </div>
              </>
            ) : null}

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Senha</label>
              <input type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            <button className="w-full !rounded-xl !bg-slate-900 py-3 text-base hover:!bg-slate-800" disabled={loading} type="submit">
              {loading ? "Processando..." : mode === "login" ? "Entrar" : "Criar conta"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
