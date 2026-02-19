const FAQ_ITEMS = [
  {
    question: "Preciso instalar algo?",
    answer: "Nao. O AutoZap Pro roda no navegador. Basta criar conta e configurar sua pagina.",
  },
  {
    question: "Funciona no celular?",
    answer: "Sim. O painel e a pagina publica foram pensados para uso mobile-first.",
  },
  {
    question: "Posso cancelar quando quiser?",
    answer: "Sim. Voce pode cancelar quando quiser, sem fidelidade obrigatoria.",
  },
  {
    question: "O cliente precisa ter conta para acessar minha pagina?",
    answer: "Nao. Sua URL publica abre para qualquer pessoa sem login.",
  },
  {
    question: "Como o orcamento vai para o WhatsApp?",
    answer: "O formulario monta a mensagem automaticamente e redireciona o cliente para seu WhatsApp.",
  },
  {
    question: "Os leads ficam salvos onde?",
    answer: "Os leads ficam no seu dashboard para acompanhamento por status e historico.",
  },
  {
    question: "Tem teste gratis?",
    answer: "Voce pode criar conta e configurar tudo em minutos antes de decidir o plano ideal.",
  },
  {
    question: "Consigo usar meu dominio?",
    answer: "No MVP, voce usa a URL publica do sistema. Dominio proprio pode ser habilitado em evolucoes.",
  },
];

export function FAQ() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {FAQ_ITEMS.map((item) => (
        <article key={item.question} className="rounded-2xl border border-slate-800 bg-[#020817]/45 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-white">{item.question}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-300">{item.answer}</p>
        </article>
      ))}
    </div>
  );
}
