import type { Metadata } from "next";
import Link from "next/link";
import { Pricing } from "@/components/Pricing";
import { FAQ } from "@/components/FAQ";

export const metadata: Metadata = {
  title: "AutoZap Pro | Link na Bio + Orcamento no WhatsApp",
  description:
    "Link na Bio + Orcamento inteligente que manda direto pro WhatsApp e salva seus leads no painel. Publique sua URL em minutos.",
};

const benefitItems = [
  "Mais pedidos no WhatsApp com mensagem pronta",
  "Leads organizados (new/contacted/won/lost)",
  "URL publica em minutos",
  "Sem complicacao: funciona no celular",
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#0f172a_0%,#020617_55%,#020617_100%)] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-slate-950/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-6">
          <Link href="/" className="text-lg font-semibold tracking-tight text-white">
            AutoZap <span className="text-sky-400">Pro</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <Link href="/#recursos" className="hover:text-white">
              Recursos
            </Link>
            <Link href="/#como-funciona" className="hover:text-white">
              Como funciona
            </Link>
            <Link href="/#demo" className="hover:text-white">
              Demo
            </Link>
            <Link href="/#planos" className="hover:text-white">
              Planos
            </Link>
            <Link href="/#faq" className="hover:text-white">
              FAQ
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/auth?mode=login"
              className="hidden rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:text-white sm:inline-flex"
            >
              Entrar
            </Link>
            <Link href="/auth?mode=signup" className="rounded-lg bg-sky-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-sky-400">
              Criar conta
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 pb-14 pt-14 md:grid-cols-2 md:px-6 md:pt-20">
        <div>
          <div className="mb-5 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1">SaaS Multi-tenant</span>
            <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1">Publicacao em minutos</span>
            <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1">Conversao via WhatsApp</span>
          </div>
          <h1 className="text-4xl font-black leading-tight text-white md:text-5xl">
            Link na Bio + Orcamento inteligente que manda direto pro WhatsApp e salva seus leads no painel.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 md:text-lg">
            Em poucos minutos voce publica sua URL, recebe pedidos no WhatsApp com mensagem pronta e acompanha cada lead no dashboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/auth?mode=signup" className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-400">
              Testar agora
            </Link>
            <Link
              href="/#planos"
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-sky-400"
            >
              Ver planos
            </Link>
          </div>
          <ul className="mt-8 space-y-2 text-sm text-slate-300">
            {benefitItems.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-[#020817]/65 p-6 shadow-[0_40px_100px_-60px_rgba(56,189,248,0.7)]">
          <p className="text-sm text-sky-300">Previsao de resultado</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Mais contato qualificado sem perder tempo no atendimento.</h2>
          <div className="mt-6 grid gap-3 text-sm">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-slate-200">Formulario com campos personalizados e redirecionamento direto para conversa.</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-slate-200">Pipeline de leads no painel para acompanhar cada oportunidade.</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-slate-200">Pagina publica pronta para divulgar no Instagram, bio e campanhas.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-14 md:px-6">
        <div className="rounded-2xl border border-slate-800 bg-[#020817]/50 p-5">
          <p className="text-center text-xs uppercase tracking-[0.2em] text-slate-400">Empresas e profissionais usando o modelo AutoZap Pro</p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center text-sm text-slate-300 md:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">Studio Alfa</div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">Clinica Beta</div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">Agencia Gama</div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">Loja Delta</div>
          </div>
        </div>
      </section>

      <section id="recursos" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pb-14 md:px-6">
        <h2 className="text-3xl font-bold text-white">Recursos que aceleram sua conversao</h2>
        <p className="mt-2 max-w-3xl text-slate-300">Tudo que voce precisa para captar e gerenciar pedidos em um fluxo simples.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {benefitItems.map((item) => (
            <article key={item} className="rounded-2xl border border-slate-800 bg-[#020817]/45 p-5">
              <h3 className="text-base font-semibold text-white">{item}</h3>
            </article>
          ))}
        </div>
      </section>

      <section id="como-funciona" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pb-14 md:px-6">
        <h2 className="text-3xl font-bold text-white">Como funciona em 3 passos</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            "Crie sua conta",
            "Personalize sua pagina e formulario",
            "Compartilhe o link e receba pedidos",
          ].map((step, index) => (
            <article key={step} className="rounded-2xl border border-slate-800 bg-[#020817]/45 p-6">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-sky-500 text-sm font-bold text-white">{index + 1}</span>
              <h3 className="mt-4 text-lg font-semibold text-white">{step}</h3>
            </article>
          ))}
        </div>
      </section>

      <section id="demo" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pb-14 md:px-6">
        <h2 className="text-3xl font-bold text-white">Demo do produto</h2>
        <p className="mt-2 text-slate-300">Preview do que voce publica e do que acompanha no painel.</p>
        <p className="mt-1 text-xs text-slate-400">Troque os placeholders por `public/preview-bio.png` e `public/preview-dashboard.png`.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-800 bg-[#020817]/45 p-5">
            <h3 className="text-lg font-semibold text-white">Bio Page publica</h3>
            <div className="mt-4 rounded-xl border border-slate-700 bg-linear-to-br from-slate-900 to-slate-800 p-6">
              <div className="h-36 rounded-lg border border-slate-700 bg-slate-900/80 p-4 text-sm text-slate-300">Placeholder de preview da bio. Substitua por `public/preview-bio.png`.</div>
            </div>
          </article>
          <article className="rounded-2xl border border-slate-800 bg-[#020817]/45 p-5">
            <h3 className="text-lg font-semibold text-white">Dashboard de leads</h3>
            <div className="mt-4 rounded-xl border border-slate-700 bg-linear-to-br from-slate-900 to-slate-800 p-6">
              <div className="h-36 rounded-lg border border-slate-700 bg-slate-900/80 p-4 text-sm text-slate-300">
                Placeholder de preview do dashboard. Substitua por `public/preview-dashboard.png`.
              </div>
            </div>
          </article>
        </div>
      </section>

      <section id="planos" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pb-14 md:px-6">
        <h2 className="text-3xl font-bold text-white">Planos para cada fase do seu negocio</h2>
        <p className="mt-2 text-slate-300">Comece simples e evolua com seu volume de pedidos.</p>
        <div className="mt-6">
          <Pricing context="landing" />
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-14 md:px-6">
        <article className="rounded-2xl border border-slate-800 bg-[#020817]/45 p-6">
          <h2 className="text-2xl font-bold text-white">Seguranca e privacidade</h2>
          <p className="mt-3 text-slate-300">
            Seus dados e leads ficam protegidos com controles de acesso por conta e estrutura multi-tenant. Voce define o que fica publico na sua pagina e
            mantem o painel sob seu controle.
          </p>
        </article>
      </section>

      <section id="faq" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pb-14 md:px-6">
        <h2 className="text-3xl font-bold text-white">Perguntas frequentes</h2>
        <div className="mt-6">
          <FAQ />
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-20 md:px-6">
        <article className="rounded-3xl border border-sky-500/40 bg-linear-to-r from-sky-600/20 to-slate-900 p-8 text-center">
          <h2 className="text-3xl font-bold text-white">Publique sua URL hoje e comece a receber pedidos no WhatsApp em minutos.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-200">Configure sua pagina, ative o formulario e acompanhe seus leads sem planilhas manuais.</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/auth?mode=signup" className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-400">
              Criar conta
            </Link>
            <Link href="/#demo" className="rounded-xl border border-slate-600 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-400">
              Ver demo
            </Link>
          </div>
        </article>
      </section>

      <footer className="border-t border-slate-800">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-slate-400 md:flex-row md:items-center md:justify-between md:px-6">
          <p>(c) {new Date().getFullYear()} AutoZap Pro. Todos os direitos reservados.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/#planos" className="hover:text-slate-200">
              Planos
            </Link>
            <a href="#" className="hover:text-slate-200">
              Termos
            </a>
            <a href="#" className="hover:text-slate-200">
              Privacidade
            </a>
            <Link href="/auth?mode=login" className="hover:text-slate-200">
              Entrar
            </Link>
          </div>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-700 bg-slate-950/95 p-3 backdrop-blur md:hidden">
        <Link href="/auth?mode=signup" className="block rounded-lg bg-sky-500 px-4 py-3 text-center text-sm font-semibold text-white">
          Criar conta
        </Link>
      </div>
    </main>
  );
}
