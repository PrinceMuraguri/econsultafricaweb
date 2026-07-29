-- =========================
-- ENUMS
-- =========================
create type public.pa_app_role as enum ('admin','moderator','user','sponsor','partner');
create type public.pa_org_kind as enum ('sponsor','partner','media','internal');
create type public.pa_org_member_role as enum ('owner','admin','editor','viewer');

-- =========================
-- PROFILES
-- =========================
create table public.pa_profiles (
  id uuid primary key,
  display_name text,
  avatar_url text,
  phone text,
  country text default 'KE',
  region text,
  locale text default 'en',
  persona text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.pa_profiles to authenticated;
grant all on public.pa_profiles to service_role;
alter table public.pa_profiles enable row level security;

create policy "Profiles are viewable by everyone authenticated"
  on public.pa_profiles for select to authenticated using (true);
create policy "Users can insert their own profile"
  on public.pa_profiles for insert to authenticated with check (auth.uid() = id);
create policy "Users can update their own profile"
  on public.pa_profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- =========================
-- USER ROLES (security definer)
-- =========================
create table public.pa_user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.pa_app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.pa_user_roles to authenticated;
grant all on public.pa_user_roles to service_role;
alter table public.pa_user_roles enable row level security;

create policy "Users can view their own roles"
  on public.pa_user_roles for select to authenticated using (auth.uid() = user_id);

-- =========================
-- ORGANIZATIONS
-- =========================
create table public.pa_organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  kind public.pa_org_kind not null default 'sponsor',
  website text,
  logo_url text,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.pa_organizations to authenticated;
grant all on public.pa_organizations to service_role;
alter table public.pa_organizations enable row level security;

create table public.pa_organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.pa_organizations(id) on delete cascade,
  user_id uuid not null,
  role public.pa_org_member_role not null default 'viewer',
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);
grant select, insert, update, delete on public.pa_organization_members to authenticated;
grant all on public.pa_organization_members to service_role;
alter table public.pa_organization_members enable row level security;

create policy "Authenticated users can create organizations"
  on public.pa_organizations for insert to authenticated with check (auth.uid() = created_by);

-- =========================
-- FEATURE FLAGS (public read)
-- =========================
create table public.pa_feature_flags (
  key text primary key,
  enabled boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  description text,
  updated_at timestamptz not null default now()
);
grant select on public.pa_feature_flags to anon, authenticated;
grant all on public.pa_feature_flags to service_role;
alter table public.pa_feature_flags enable row level security;

create policy "Feature flags are publicly readable"
  on public.pa_feature_flags for select to anon, authenticated using (true);

-- =========================
-- updated_at trigger
-- =========================
create or replace function public.pa_tg_set_updated_at()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger pa_profiles_set_updated_at before update on public.pa_profiles
  for each row execute function public.pa_tg_set_updated_at();
create trigger pa_organizations_set_updated_at before update on public.pa_organizations
  for each row execute function public.pa_tg_set_updated_at();
create trigger pa_feature_flags_set_updated_at before update on public.pa_feature_flags
  for each row execute function public.pa_tg_set_updated_at();

-- Seed initial feature flags
insert into public.pa_feature_flags (key, enabled, description) values
  ('arena_live_markets', true, 'Show live prediction markets in The Arena'),
  ('rewards_payouts', true, 'Enable wallet payouts'),
  ('signup_phone_otp', true, 'Allow signup via phone OTP'),
  ('sponsor_portal', false, 'Sponsor self-serve portal (Phase 4+)')
on conflict (key) do nothing;

-- Private schema, not exposed by the Data API
create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;
grant usage on schema app_private to authenticated, service_role;

create or replace function app_private.pa_has_role(_user_id uuid, _role public.pa_app_role)
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$ select exists (select 1 from public.pa_user_roles where user_id=_user_id and role=_role) $$;

create or replace function app_private.pa_is_org_member(_user_id uuid, _org_id uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$ select exists (select 1 from public.pa_organization_members where user_id=_user_id and organization_id=_org_id) $$;

create or replace function app_private.pa_is_org_admin(_user_id uuid, _org_id uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$ select exists (select 1 from public.pa_organization_members where user_id=_user_id and organization_id=_org_id and role in ('owner','admin')) $$;

revoke all on function app_private.pa_has_role(uuid, public.pa_app_role) from public, anon;
revoke all on function app_private.pa_is_org_member(uuid, uuid) from public, anon;
revoke all on function app_private.pa_is_org_admin(uuid, uuid) from public, anon;
grant execute on function app_private.pa_has_role(uuid, public.pa_app_role) to authenticated, service_role;
grant execute on function app_private.pa_is_org_member(uuid, uuid) to authenticated, service_role;
grant execute on function app_private.pa_is_org_admin(uuid, uuid) to authenticated, service_role;

create policy "Admins can view all roles" on public.pa_user_roles
  for select to authenticated using (app_private.pa_has_role(auth.uid(),'admin'));
create policy "Admins can manage roles" on public.pa_user_roles
  for all to authenticated
  using (app_private.pa_has_role(auth.uid(),'admin'))
  with check (app_private.pa_has_role(auth.uid(),'admin'));

create policy "Members can view their organizations" on public.pa_organizations
  for select to authenticated
  using (app_private.pa_is_org_member(auth.uid(), id) or app_private.pa_has_role(auth.uid(),'admin'));
create policy "Org admins can update their organization" on public.pa_organizations
  for update to authenticated
  using (app_private.pa_is_org_admin(auth.uid(), id) or app_private.pa_has_role(auth.uid(),'admin'))
  with check (app_private.pa_is_org_admin(auth.uid(), id) or app_private.pa_has_role(auth.uid(),'admin'));

create policy "Members can view org membership" on public.pa_organization_members
  for select to authenticated
  using (user_id = auth.uid()
         or app_private.pa_is_org_member(auth.uid(), organization_id)
         or app_private.pa_has_role(auth.uid(),'admin'));
create policy "Org admins can manage members" on public.pa_organization_members
  for all to authenticated
  using (app_private.pa_is_org_admin(auth.uid(), organization_id) or app_private.pa_has_role(auth.uid(),'admin'))
  with check (app_private.pa_is_org_admin(auth.uid(), organization_id) or app_private.pa_has_role(auth.uid(),'admin'));

create policy "Only admins can manage feature flags" on public.pa_feature_flags
  for all to authenticated
  using (app_private.pa_has_role(auth.uid(),'admin'))
  with check (app_private.pa_has_role(auth.uid(),'admin'));

-- =========================
-- CONTENT + MARKETS
-- =========================
do $$ begin
  create type public.pa_market_status as enum ('draft','open','closed','resolved','void');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.pa_poll_status as enum ('draft','open','closed');
exception when duplicate_object then null; end $$;

create table if not exists public.pa_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  color text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.pa_categories to anon, authenticated;
grant all on public.pa_categories to service_role;
alter table public.pa_categories enable row level security;
create policy "categories are public" on public.pa_categories for select using (true);
create policy "admins manage categories" on public.pa_categories for all
  to authenticated
  using (app_private.pa_has_role(auth.uid(),'admin'))
  with check (app_private.pa_has_role(auth.uid(),'admin'));
create trigger pa_trg_categories_updated before update on public.pa_categories
  for each row execute function public.pa_tg_set_updated_at();

create table if not exists public.pa_polls (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.pa_categories(id) on delete set null,
  slug text not null unique,
  title text not null,
  summary text,
  question text not null,
  status public.pa_poll_status not null default 'draft',
  opens_at timestamptz,
  closes_at timestamptz,
  sponsor_name text,
  sponsor_logo_url text,
  reward_kes numeric(10,2) not null default 50,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.pa_polls to anon, authenticated;
grant all on public.pa_polls to service_role;
alter table public.pa_polls enable row level security;
create policy "open or closed polls are public" on public.pa_polls for select
  using (status in ('open','closed'));
create policy "admins manage polls" on public.pa_polls for all
  to authenticated
  using (app_private.pa_has_role(auth.uid(),'admin'))
  with check (app_private.pa_has_role(auth.uid(),'admin'));
create trigger pa_trg_polls_updated before update on public.pa_polls
  for each row execute function public.pa_tg_set_updated_at();

create table if not exists public.pa_markets (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.pa_categories(id) on delete set null,
  slug text not null unique,
  title text not null,
  summary text,
  question text not null,
  status public.pa_market_status not null default 'draft',
  opens_at timestamptz,
  closes_at timestamptz,
  resolves_at timestamptz,
  resolution_source text,
  resolution_notes text,
  sponsor_name text,
  sponsor_logo_url text,
  prize_pool_kes numeric(14,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists pa_idx_markets_status on public.pa_markets(status);
create index if not exists pa_idx_markets_category on public.pa_markets(category_id);
grant select on public.pa_markets to anon, authenticated;
grant all on public.pa_markets to service_role;
alter table public.pa_markets enable row level security;
create policy "visible markets are public" on public.pa_markets for select
  using (status in ('open','closed','resolved','void'));
create policy "admins manage markets" on public.pa_markets for all
  to authenticated
  using (app_private.pa_has_role(auth.uid(),'admin'))
  with check (app_private.pa_has_role(auth.uid(),'admin'));
create trigger pa_trg_markets_updated before update on public.pa_markets
  for each row execute function public.pa_tg_set_updated_at();

create table if not exists public.pa_market_outcomes (
  id uuid primary key default gen_random_uuid(),
  market_id uuid not null references public.pa_markets(id) on delete cascade,
  label text not null,
  sort_order int not null default 0,
  implied_probability numeric(5,4) not null default 0.5,
  is_winning boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(market_id, label)
);
create index if not exists pa_idx_outcomes_market on public.pa_market_outcomes(market_id);
grant select on public.pa_market_outcomes to anon, authenticated;
grant all on public.pa_market_outcomes to service_role;
alter table public.pa_market_outcomes enable row level security;
create policy "outcomes visible with market" on public.pa_market_outcomes for select
  using (exists (select 1 from public.pa_markets m
                 where m.id = market_id
                   and m.status in ('open','closed','resolved','void')));
create policy "admins manage outcomes" on public.pa_market_outcomes for all
  to authenticated
  using (app_private.pa_has_role(auth.uid(),'admin'))
  with check (app_private.pa_has_role(auth.uid(),'admin'));
create trigger pa_trg_outcomes_updated before update on public.pa_market_outcomes
  for each row execute function public.pa_tg_set_updated_at();

create table if not exists public.pa_predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  market_id uuid not null references public.pa_markets(id) on delete cascade,
  outcome_id uuid not null references public.pa_market_outcomes(id) on delete restrict,
  confidence int not null check (confidence between 1 and 100),
  stake numeric(12,2) not null default 0,
  is_resolved boolean not null default false,
  points_awarded numeric(12,4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, market_id)
);
create index if not exists pa_idx_predictions_user on public.pa_predictions(user_id);
create index if not exists pa_idx_predictions_market on public.pa_predictions(market_id);
grant select, insert, update on public.pa_predictions to authenticated;
grant all on public.pa_predictions to service_role;
alter table public.pa_predictions enable row level security;

create policy "users view own predictions" on public.pa_predictions for select
  to authenticated using (user_id = auth.uid());
create policy "admins view all predictions" on public.pa_predictions for select
  to authenticated using (app_private.pa_has_role(auth.uid(),'admin'));
create policy "users insert own prediction on open market"
  on public.pa_predictions for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.pa_markets m
                where m.id = market_id and m.status = 'open')
  );
create policy "users update own prediction while market open"
  on public.pa_predictions for update to authenticated
  using (
    user_id = auth.uid()
    and exists (select 1 from public.pa_markets m
                where m.id = market_id and m.status = 'open')
  )
  with check (user_id = auth.uid());
create trigger pa_trg_predictions_updated before update on public.pa_predictions
  for each row execute function public.pa_tg_set_updated_at();

create or replace function app_private.pa_recompute_market_probabilities(_market_id uuid)
returns void language plpgsql security definer set search_path = public
as $$
declare
  total numeric;
begin
  select coalesce(sum(confidence), 0) into total
  from public.pa_predictions where market_id = _market_id;

  if total = 0 then
    update public.pa_market_outcomes mo
       set implied_probability = 1.0 / nullif((select count(*) from public.pa_market_outcomes where market_id = _market_id), 0)
     where mo.market_id = _market_id;
    return;
  end if;

  update public.pa_market_outcomes mo
     set implied_probability = coalesce(sub.sum_conf, 0) / total
    from (
      select outcome_id, sum(confidence)::numeric as sum_conf
      from public.pa_predictions
      where market_id = _market_id
      group by outcome_id
    ) sub
   where mo.id = sub.outcome_id
     and mo.market_id = _market_id;

  update public.pa_market_outcomes mo
     set implied_probability = 0
   where mo.market_id = _market_id
     and not exists (
       select 1 from public.pa_predictions p
       where p.market_id = _market_id and p.outcome_id = mo.id
     );
end;
$$;
revoke all on function app_private.pa_recompute_market_probabilities(uuid) from public;

create or replace function app_private.pa_tg_predictions_recompute()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if TG_OP = 'DELETE' then
    perform app_private.pa_recompute_market_probabilities(OLD.market_id);
    return OLD;
  else
    perform app_private.pa_recompute_market_probabilities(NEW.market_id);
    return NEW;
  end if;
end;
$$;

create trigger pa_predictions_recompute
after insert or update or delete on public.pa_predictions
for each row execute function app_private.pa_tg_predictions_recompute();

-- =========================
-- WALLET + PAYOUTS
-- =========================
create table public.pa_wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  amount_kes numeric(12,2) not null,
  kind text not null check (kind in ('reward','bonus','adjustment','payout','refund')),
  market_id uuid references public.pa_markets(id) on delete set null,
  payout_request_id uuid,
  memo text,
  created_at timestamptz not null default now()
);
create index pa_wallet_tx_user_idx on public.pa_wallet_transactions(user_id, created_at desc);
grant select on public.pa_wallet_transactions to authenticated;
grant all on public.pa_wallet_transactions to service_role;
alter table public.pa_wallet_transactions enable row level security;
create policy "Users view own wallet tx"
  on public.pa_wallet_transactions for select to authenticated
  using (auth.uid() = user_id);
create policy "Admins manage wallet tx"
  on public.pa_wallet_transactions for all to authenticated
  using (app_private.pa_has_role(auth.uid(),'admin'))
  with check (app_private.pa_has_role(auth.uid(),'admin'));

create table public.pa_payout_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  amount_kes numeric(12,2) not null check (amount_kes > 0),
  mpesa_phone text not null,
  status text not null default 'pending' check (status in ('pending','approved','paid','rejected')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index pa_payout_req_user_idx on public.pa_payout_requests(user_id, created_at desc);
grant select, insert on public.pa_payout_requests to authenticated;
grant all on public.pa_payout_requests to service_role;
alter table public.pa_payout_requests enable row level security;
create policy "Users view own payouts"
  on public.pa_payout_requests for select to authenticated
  using (auth.uid() = user_id);
create policy "Users create own payouts"
  on public.pa_payout_requests for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending');
create policy "Admins manage payouts"
  on public.pa_payout_requests for all to authenticated
  using (app_private.pa_has_role(auth.uid(),'admin'))
  with check (app_private.pa_has_role(auth.uid(),'admin'));
create trigger pa_payout_requests_set_updated_at
  before update on public.pa_payout_requests
  for each row execute function public.pa_tg_set_updated_at();

create or replace function app_private.pa_user_wallet_balance(uid uuid)
returns numeric language sql stable security definer set search_path = public
as $$
  select coalesce((
    select sum(case when kind in ('payout') then -amount_kes else amount_kes end)
    from public.pa_wallet_transactions where user_id = uid
  ),0)
  - coalesce((
    select sum(amount_kes) from public.pa_payout_requests
    where user_id = uid and status in ('pending','approved')
  ),0);
$$;
revoke all on function app_private.pa_user_wallet_balance(uuid) from public;
grant execute on function app_private.pa_user_wallet_balance(uuid) to authenticated, service_role;