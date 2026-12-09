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
drop policy if exists privacy_notice_acknowledgements_read_own on public.privacy_notice_acknowledgements;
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
grant select on public.privacy_requests to authenticated;
grant insert (user_id, request_type, description) on public.privacy_requests to authenticated;

drop policy if exists privacy_requests_read_own on public.privacy_requests;
create policy privacy_requests_read_own
  on public.privacy_requests for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists privacy_requests_submit_own on public.privacy_requests;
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

-- Close a role-escalation path in the existing self-update policies.
-- Browser users may edit their own contact fields, never their role or account identity.
revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

create or replace function public.guard_profile_identity_changes()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.role() = 'authenticated' then
    if new.id is distinct from old.id
       or new.role is distinct from old.role
       or new.email is distinct from old.email then
      raise exception 'Account identity and role fields cannot be changed from the client.';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.guard_profile_identity_changes() from public, anon, authenticated;
drop trigger if exists supplydesk_guard_profile_identity on public.profiles;
create trigger supplydesk_guard_profile_identity
  before update on public.profiles
  for each row execute function public.guard_profile_identity_changes();

-- Dealers may edit their own contact/business details. Only their assigned distributor
-- may change review status. Neither party may reassign the dealer to another tenant.
revoke update on public.dealer_profiles from authenticated;
grant update (store_name, contact_name, address, city, pin_code, gst_number, billing_address, review_status, reviewed_at)
  on public.dealer_profiles to authenticated;

create or replace function public.guard_dealer_profile_tenant_fields()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.role() = 'authenticated' then
    if new.user_id is distinct from old.user_id
       or new.distributor_id is distinct from old.distributor_id then
      raise exception 'Dealer account identity and distributor assignment cannot be changed from the client.';
    end if;

    if auth.uid() = old.user_id then
      if new.review_status is distinct from old.review_status
         or new.reviewed_at is distinct from old.reviewed_at then
        raise exception 'Only the assigned distributor may change dealer approval status.';
      end if;
    elsif auth.uid() is not null
       and public.current_distributor_id() = old.distributor_id then
      if new.store_name is distinct from old.store_name
         or new.contact_name is distinct from old.contact_name
         or new.address is distinct from old.address
         or new.city is distinct from old.city
         or new.pin_code is distinct from old.pin_code
         or new.gst_number is distinct from old.gst_number
         or new.billing_address is distinct from old.billing_address then
        raise exception 'Distributors may only review dealer approval status.';
      end if;
    else
      raise exception 'Not authorised to update this dealer profile.';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.guard_dealer_profile_tenant_fields() from public, anon, authenticated;
drop trigger if exists supplydesk_guard_dealer_profile_tenant_fields on public.dealer_profiles;
create trigger supplydesk_guard_dealer_profile_tenant_fields
  before update on public.dealer_profiles
  for each row execute function public.guard_dealer_profile_tenant_fields();
