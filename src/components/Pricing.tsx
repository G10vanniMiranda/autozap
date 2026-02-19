import Link from "next/link";
import { CheckoutButton } from "@/components/checkout-button";

type PlanId = "basic" | "pro" | "elite";
type PricingContext = "landing" | "billing";

type PricingProps = {
  context?: PricingContext;
  currentPlan?: PlanId | null;
  currentStatus?: string | null;
};

const PLANS: Array<{
  id: PlanId;
  name: string;
  price: string;
  description: string;
  features: string[];
  highlight?: boolean;
}> = [
  {
    id: "basic",
    name: "Basico",
    price: "R$47",
    description: "Ideal para comecar rapido",
    features: ["Ate 5 links", "Ate 200 leads/mes", "Formulario de orcamento e WhatsApp"],
  },
  {
    id: "pro",
    name: "Pro",
    price: "R$97",
    description: "Para quem quer escalar com previsibilidade",
    features: ["Ate 15 links", "Ate 2.000 leads/mes", "Campos avancados e melhor conversao"],
    highlight: true,
  },
  {
    id: "elite",
    name: "Elite",
    price: "R$147",
    description: "Operacao sem travas no MVP",
    features: ["Links ilimitados no MVP", "Leads ilimitados no MVP", "Prioridade na evolucao de recursos"],
  },
];

export function Pricing({ context = "landing", currentPlan, currentStatus }: PricingProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {PLANS.map((plan) => {
        const isCurrent = context === "billing" && currentPlan === plan.id;

        return (
          <article
            key={plan.id}
            className={[
              "relative rounded-2xl border bg-[#020817]/40 p-6 shadow-[0_20px_50px_-32px_rgba(14,165,233,0.6)]",
              plan.highlight ? "border-sky-400/80 ring-1 ring-sky-400/80" : "border-slate-800",
            ].join(" ")}
          >
            {plan.highlight ? (
              <span className="absolute -top-3 right-4 rounded-full bg-sky-500 px-3 py-1 text-xs font-semibold text-white">Mais vendido</span>
            ) : null}

            <h3 className="text-xl font-semibold text-white">{plan.name}</h3>
            <p className="mt-1 text-sm text-slate-300">{plan.description}</p>

            <p className="mt-5 text-3xl font-bold text-white">
              {plan.price}
              <span className="ml-1 text-base font-medium text-slate-300">/mes</span>
            </p>

            <ul className="mt-5 space-y-2 text-sm text-slate-200">
              {plan.features.map((feature) => (
                <li key={feature}>- {feature}</li>
              ))}
            </ul>

            <div className="mt-6">
              {context === "landing" ? (
                <Link
                  href={`/auth?mode=signup&plan=${plan.id}`}
                  className={[
                    "inline-flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition",
                    plan.highlight ? "bg-sky-500 text-white hover:bg-sky-400" : "bg-slate-100 text-slate-900 hover:bg-white",
                  ].join(" ")}
                >
                  {plan.highlight ? "Comecar no Pro" : "Criar conta"}
                </Link>
              ) : (
                <div className="space-y-3">
                  {isCurrent ? (
                    <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300">
                      Plano atual {currentStatus ? `(${currentStatus})` : ""}
                    </p>
                  ) : null}
                  <CheckoutButton plan={plan.id} />
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
