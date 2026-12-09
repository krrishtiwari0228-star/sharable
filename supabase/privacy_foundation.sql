-- SupplyDesk privacy engineering foundation.
-- Apply to the EXISTING Supabase project after reviewing the live schema.
-- This migration adds privacy records without changing or deleting business data.

create table if not exists public.privacy_notice_acknowledgements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  notice_version text not null,
  terms_version text not null,
  acknowledged_at timestamptz not null default now(),
  source text not null default 'signup',
  unique (user_id, notice_version)
);

alter table public.privacy_notice_acknowledgements enable row level security;
revoke all on public.privacy_notice_acknowledgements from anon, authenticated;
grant select on public.privacy_notice_acknowledgements to authenticated;
create policy privacy_notice_acknowledgements_read_own
  on public.privacy_notice_acknowledgements for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.record_signup_privacy_acknowledgement()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_notice_version text;
  v_terms_version text;
begin
  v_notice_version := nullif(btrim(new.raw_user_meta_data->>'privacy_notice_version'), '');
  v_terms_version := nullif(btrim(new.raw_user_meta_data->>'terms_version'), '');

  if coalesce(new.raw_user_meta_data->>'privacy_notice_acknowledged', 'false') = 'true'
     and coalesce(new.raw_user_meta_data->>'terms_accepted', 'false') = 'true'
     and v_notice_version is not null
     and v_terms_version is not null then
    insert into public.privacy_notice_acknowledgements
      (user_id, notice_version, terms_version, source)
    values (new.id, v_notice_version, v_terms_version, 'signup')
    on conflict (user_id, notice_version) do nothing;
  end if;

  return new;
end;
$$;

revoke all on function public.record_signup_privacy_acknowledgement() from public, anon, authenticated;
drop trigger if exists supplydesk_record_privacy_acknowledgement on auth.users;
create trigger supplydesk_record_privacy_acknowledgement
  after insert on auth.users
  for each row execute function public.record_signup_privacy_acknowledgement();

create table if not exists public.privacy_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  request_type text not null check (
    request_type in ('access', 'correction', 'erasure', 'withdrawal', 'grievance')
  ),
  description text not null default '',
  status text not null default 'received' check (
    status in ('received', 'in_review', 'action_required', 'completed', 'declined')
  ),
  response_to_user text,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists privacy_requests_user_submitted_idx
  on public.privacy_requests(user_id, submitted_at desc);

alter table public.privacy_requests enable row level security;
revoke all on public.privacy_requests from anon, authenticated;
grant select, insert on public.privacy_requests to authenticated;

create policy privacy_requests_read_own
  on public.privacy_requests for select to authenticated
  using (user_id = (select auth.uid()));

create policy privacy_requests_submit_own
  on public.privacy_requests for insert to authenticated
  with check (user_id = (select auth.uid()));

-- Authenticated users cannot change their request status or erase the audit trail.
-- Process and resolve requests through a restricted operator workflow.

create table if not exists public.privacy_processor_register (
  id uuid primary key default gen_random_uuid(),
  provider_name text not null,
  service_purpose text not null,
  data_categories text[] not null default '{}',
  processing_region text,
  contract_review_status text not null default 'not_reviewed'
    check (contract_review_status in ('not_reviewed', 'in_review', 'approved', 'rejected')),
  transfer_review_status text not null default 'not_reviewed'
    check (transfer_review_status in ('not_reviewed', 'in_review', 'approved', 'rejected')),
  reviewed_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.privacy_processor_register enable row level security;
revoke all on public.privacy_processor_register from anon, authenticated;
-- No client-facing policy: processor inventory is an internal governance record.

comment on table public.privacy_notice_acknowledgements is
  'Server-recorded signup acknowledgement of a versioned privacy notice and terms; not a substitute for purpose-specific consent where consent is the lawful basis.';
comment on table public.privacy_requests is
  'Authenticated Data Principal access, correction, erasure, consent-withdrawal and grievance requests. Operator processing is manual until a verified admin workflow exists.';
comment on table public.privacy_processor_register is
  'Internal register of vendors processing personal data on SupplyDesk behalf; complete with actual provider contracts and data locations.';
