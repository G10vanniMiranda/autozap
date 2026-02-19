create extension if not exists pgcrypto;

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.tenant_members (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.bio_pages (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  title text not null default 'Minha Bio',
  bio text,
  avatar_url text,
  updated_at timestamptz not null default now()
);

create table if not exists public.bio_links (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  label text not null,
  url text not null,
  position int not null default 0 check (position >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.quote_forms (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  whatsapp_number text not null,
  intro_text text,
  fields jsonb not null default '[]'::jsonb,
  redirect_mode text not null default 'whatsapp',
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  source text,
  name text not null,
  phone text,
  message text,
  meta jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new', 'contacted', 'won', 'lost')),
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  provider text not null default 'asaas',
  provider_customer_id text,
  provider_subscription_id text,
  plan text not null default 'basic' check (plan in ('basic', 'pro', 'elite')),
  status text not null default 'inactive' check (status in ('active', 'past_due', 'canceled', 'inactive', 'pending')),
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  external_id text not null unique,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_tenant_members_user_id on public.tenant_members (user_id);
create index if not exists idx_bio_links_tenant_position on public.bio_links (tenant_id, position);
create index if not exists idx_leads_tenant_created_at on public.leads (tenant_id, created_at desc);
create index if not exists idx_leads_tenant_status on public.leads (tenant_id, status);
create index if not exists idx_subscriptions_status on public.subscriptions (status);
create index if not exists idx_subscriptions_provider_sub on public.subscriptions (provider_subscription_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_bio_pages_updated_at on public.bio_pages;
create trigger trg_bio_pages_updated_at
before update on public.bio_pages
for each row execute function public.set_updated_at();

drop trigger if exists trg_quote_forms_updated_at on public.quote_forms;
create trigger trg_quote_forms_updated_at
before update on public.quote_forms
for each row execute function public.set_updated_at();

drop trigger if exists trg_subscriptions_updated_at on public.subscriptions;
create trigger trg_subscriptions_updated_at
before update on public.subscriptions
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute procedure public.handle_new_user_profile();

create or replace function public.is_tenant_member(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tenant_members tm
    where tm.tenant_id = p_tenant_id
      and tm.user_id = auth.uid()
  );
$$;

create or replace function public.plan_leads_limit(p_plan text)
returns integer
language sql
immutable
as $$
  select case
    when p_plan = 'basic' then 200
    when p_plan = 'pro' then 2000
    when p_plan = 'elite' then null
    else 0
  end;
$$;

create or replace function public.create_public_lead(
  p_slug text,
  p_name text,
  p_phone text,
  p_message text,
  p_meta jsonb
)
returns table(whatsapp_number text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant_id uuid;
  v_whatsapp text;
  v_plan text;
  v_status text;
  v_limit integer;
  v_month_count integer;
begin
  select t.id into v_tenant_id
  from public.tenants t
  where t.slug = p_slug;

  if v_tenant_id is null then
    raise exception 'tenant_not_found';
  end if;

  select qf.whatsapp_number into v_whatsapp
  from public.quote_forms qf
  where qf.tenant_id = v_tenant_id;

  if v_whatsapp is null then
    raise exception 'quote_form_not_found';
  end if;

  select s.plan, s.status into v_plan, v_status
  from public.subscriptions s
  where s.tenant_id = v_tenant_id;

  if coalesce(v_status, 'inactive') <> 'active' then
    raise exception 'subscription_inactive';
  end if;

  v_limit := public.plan_leads_limit(v_plan);

  if v_limit is not null then
    select count(*)::int into v_month_count
    from public.leads l
    where l.tenant_id = v_tenant_id
      and date_trunc('month', l.created_at) = date_trunc('month', now());

    if v_month_count >= v_limit then
      raise exception 'lead_limit_exceeded';
    end if;
  end if;

  insert into public.leads (tenant_id, source, name, phone, message, meta)
  values (v_tenant_id, 'public_quote', p_name, p_phone, p_message, coalesce(p_meta, '{}'::jsonb));

  return query select v_whatsapp;
end;
$$;

alter table public.tenants enable row level security;
alter table public.tenant_members enable row level security;
alter table public.profiles enable row level security;
alter table public.bio_pages enable row level security;
alter table public.bio_links enable row level security;
alter table public.quote_forms enable row level security;
alter table public.leads enable row level security;
alter table public.subscriptions enable row level security;
alter table public.webhook_events enable row level security;

alter table public.tenants force row level security;
alter table public.tenant_members force row level security;
alter table public.profiles force row level security;
alter table public.bio_pages force row level security;
alter table public.bio_links force row level security;
alter table public.quote_forms force row level security;
alter table public.leads force row level security;
alter table public.subscriptions force row level security;
alter table public.webhook_events force row level security;

drop policy if exists tenants_select on public.tenants;
create policy tenants_select on public.tenants
for select using (public.is_tenant_member(id));

drop policy if exists tenants_insert on public.tenants;
create policy tenants_insert on public.tenants
for insert to authenticated
with check (true);

drop policy if exists tenants_update on public.tenants;
create policy tenants_update on public.tenants
for update using (public.is_tenant_member(id))
with check (public.is_tenant_member(id));

drop policy if exists tenants_delete on public.tenants;
create policy tenants_delete on public.tenants
for delete using (public.is_tenant_member(id));

drop policy if exists tenant_members_select on public.tenant_members;
create policy tenant_members_select on public.tenant_members
for select using (public.is_tenant_member(tenant_id));

drop policy if exists tenant_members_insert on public.tenant_members;
create policy tenant_members_insert on public.tenant_members
for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists tenant_members_update on public.tenant_members;
create policy tenant_members_update on public.tenant_members
for update using (public.is_tenant_member(tenant_id))
with check (public.is_tenant_member(tenant_id));

drop policy if exists tenant_members_delete on public.tenant_members;
create policy tenant_members_delete on public.tenant_members
for delete using (public.is_tenant_member(tenant_id));

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
for select using (user_id = auth.uid());

drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles
for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
for update using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists profiles_delete on public.profiles;
create policy profiles_delete on public.profiles
for delete using (user_id = auth.uid());

drop policy if exists bio_pages_select on public.bio_pages;
create policy bio_pages_select on public.bio_pages
for select using (public.is_tenant_member(tenant_id));

drop policy if exists bio_pages_insert on public.bio_pages;
create policy bio_pages_insert on public.bio_pages
for insert with check (public.is_tenant_member(tenant_id));

drop policy if exists bio_pages_update on public.bio_pages;
create policy bio_pages_update on public.bio_pages
for update using (public.is_tenant_member(tenant_id))
with check (public.is_tenant_member(tenant_id));

drop policy if exists bio_pages_delete on public.bio_pages;
create policy bio_pages_delete on public.bio_pages
for delete using (public.is_tenant_member(tenant_id));

drop policy if exists bio_links_select on public.bio_links;
create policy bio_links_select on public.bio_links
for select using (public.is_tenant_member(tenant_id));

drop policy if exists bio_links_insert on public.bio_links;
create policy bio_links_insert on public.bio_links
for insert with check (public.is_tenant_member(tenant_id));

drop policy if exists bio_links_update on public.bio_links;
create policy bio_links_update on public.bio_links
for update using (public.is_tenant_member(tenant_id))
with check (public.is_tenant_member(tenant_id));

drop policy if exists bio_links_delete on public.bio_links;
create policy bio_links_delete on public.bio_links
for delete using (public.is_tenant_member(tenant_id));

drop policy if exists quote_forms_select on public.quote_forms;
create policy quote_forms_select on public.quote_forms
for select using (public.is_tenant_member(tenant_id));

drop policy if exists quote_forms_insert on public.quote_forms;
create policy quote_forms_insert on public.quote_forms
for insert with check (public.is_tenant_member(tenant_id));

drop policy if exists quote_forms_update on public.quote_forms;
create policy quote_forms_update on public.quote_forms
for update using (public.is_tenant_member(tenant_id))
with check (public.is_tenant_member(tenant_id));

drop policy if exists quote_forms_delete on public.quote_forms;
create policy quote_forms_delete on public.quote_forms
for delete using (public.is_tenant_member(tenant_id));

drop policy if exists leads_select on public.leads;
create policy leads_select on public.leads
for select using (public.is_tenant_member(tenant_id));

drop policy if exists leads_insert on public.leads;
create policy leads_insert on public.leads
for insert with check (public.is_tenant_member(tenant_id));

drop policy if exists leads_update on public.leads;
create policy leads_update on public.leads
for update using (public.is_tenant_member(tenant_id))
with check (public.is_tenant_member(tenant_id));

drop policy if exists leads_delete on public.leads;
create policy leads_delete on public.leads
for delete using (public.is_tenant_member(tenant_id));

drop policy if exists subscriptions_select on public.subscriptions;
create policy subscriptions_select on public.subscriptions
for select using (public.is_tenant_member(tenant_id));

drop policy if exists subscriptions_insert on public.subscriptions;
create policy subscriptions_insert on public.subscriptions
for insert with check (public.is_tenant_member(tenant_id));

drop policy if exists subscriptions_update on public.subscriptions;
create policy subscriptions_update on public.subscriptions
for update using (public.is_tenant_member(tenant_id))
with check (public.is_tenant_member(tenant_id));

drop policy if exists subscriptions_delete on public.subscriptions;
create policy subscriptions_delete on public.subscriptions
for delete using (public.is_tenant_member(tenant_id));

-- webhook_events intencionalmente sem policies de usuario; somente service role.

drop view if exists public.public_bio;
create view public.public_bio as
select
  t.slug,
  bp.title,
  bp.bio,
  bp.avatar_url
from public.tenants t
join public.bio_pages bp on bp.tenant_id = t.id;

drop view if exists public.public_links;
create view public.public_links as
select
  t.slug,
  bl.label,
  bl.url,
  bl.position
from public.tenants t
join public.bio_links bl on bl.tenant_id = t.id
where bl.is_active = true;

drop view if exists public.public_quote_forms;
create view public.public_quote_forms as
select
  t.slug,
  qf.intro_text,
  qf.fields
from public.tenants t
join public.quote_forms qf on qf.tenant_id = t.id;

revoke all on public.tenants from anon, authenticated;
revoke all on public.tenant_members from anon, authenticated;
revoke all on public.profiles from anon, authenticated;
revoke all on public.bio_pages from anon, authenticated;
revoke all on public.bio_links from anon, authenticated;
revoke all on public.quote_forms from anon, authenticated;
revoke all on public.leads from anon, authenticated;
revoke all on public.subscriptions from anon, authenticated;
revoke all on public.webhook_events from anon, authenticated;

grant select, insert, update, delete on public.tenants to authenticated;
grant select, insert, update, delete on public.tenant_members to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.bio_pages to authenticated;
grant select, insert, update, delete on public.bio_links to authenticated;
grant select, insert, update, delete on public.quote_forms to authenticated;
grant select, insert, update, delete on public.leads to authenticated;
grant select, insert, update, delete on public.subscriptions to authenticated;

grant select on public.public_bio to anon, authenticated;
grant select on public.public_links to anon, authenticated;
grant select on public.public_quote_forms to anon, authenticated;
grant execute on function public.create_public_lead(text, text, text, text, jsonb) to anon, authenticated;

