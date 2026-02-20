# AutoZap Pro MVP (Next.js + Supabase + Asaas)

MVP SaaS multi-tenant para:
- Link na Bio publico
- Formulario de orcamento que gera WhatsApp
- Captura e gestao de leads
- Dashboard logado
- Paywall por assinatura com Asaas

## Stack
- Next.js 16 (App Router) + TypeScript
- TailwindCSS
- Supabase (Auth, Postgres, RLS, Storage-ready)
- Asaas (checkout/assinatura + webhook)

## Estrutura principal
- `supabase/schema.sql`: schema completo com RLS, policies, views publicas e funcao de lead publico
- `src/lib/supabase/*`: clients browser/server/admin/middleware e tipos
- `src/app/auth/page.tsx`: login/cadastro
- `src/app/app/*`: dashboard e modulos logados (bio, orcamento, leads, billing)
- `src/app/u/[slug]/page.tsx`: bio publica
- `src/app/u/[slug]/orcamento/page.tsx`: formulario publico
- `src/app/api/billing/checkout/route.ts`: cria checkout/assinatura no Asaas
- `src/app/api/asaas/webhook/route.ts`: webhook idempotente
- `src/middleware.ts`: protecao de rotas `/app/*`

## Variaveis de ambiente
Copie `.env.example` para `.env.local` e preencha:

```bash
cp .env.example .env.local
```

Campos obrigatorios:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ASAAS_API_KEY`
- `ASAAS_WEBHOOK_SECRET` (recomendado)

## Setup Supabase
1. Crie um projeto no Supabase.
2. Abra SQL Editor.
3. Execute o arquivo `supabase/schema.sql` completo.
4. Em Authentication > URL Configuration, ajuste o site URL para `http://localhost:3000`.

## Rodando local
1. Instale dependencias:

```bash
npm install
```

2. Rode o app:

```bash
npm run dev
```

3. Fluxo MVP:
- Abra `/auth` e crie conta
- No primeiro login, tenant/slug sao criados automaticamente
- Edite `/app/bio` e publique links
- Configure `/app/orcamento`
- Abra `/u/<slug>` e `/u/<slug>/orcamento`
- Envie formulario para gerar lead e redirecionar ao WhatsApp

## Asaas
### Checkout
- Endpoint: `POST /api/billing/checkout`
- Corpo: `{ "plan": "basic" | "pro" | "elite" }`
- Retorno: `{ checkoutUrl }`

### Webhook
- Endpoint: `POST /api/asaas/webhook`
- Idempotencia: tabela `webhook_events` por `external_id` unico
- Mapeamento de status:
  - recebido/confirmado: `active`
  - atraso/falha: `past_due`
  - cancelado: `canceled`

Configure no painel do Asaas a URL de webhook:
- `https://SEU_DOMINIO/api/asaas/webhook`
- com token igual ao `ASAAS_WEBHOOK_SECRET`

## Regras de paywall implementadas
- Se `subscriptions.status != active`, criacao de recursos fica bloqueada
- Limites por plano (quando ativo):
  - basic: ate 5 links e 200 leads/mes
  - pro: ate 15 links e 2.000 leads/mes
  - elite: ilimitado no MVP

## Seguranca
- RLS habilitado nas tabelas multi-tenant
- Policies por `tenant_members` e `auth.uid()`
- Rotas publicas leem apenas views com dados publicaveis
- `whatsapp_number` nao e exposto nas views publicas
- URL de links sanitizada para `http/https`
- Numero WhatsApp validado em formato E.164 sem simbolos (somente digitos)
- Mensagem do WhatsApp codificada uma unica vez

## Placeholders da landing
- Voce pode adicionar as imagens de preview em public/preview-bio.png e public/preview-dashboard.png.
- A landing ja referencia esses nomes como placeholders na secao de demo.

