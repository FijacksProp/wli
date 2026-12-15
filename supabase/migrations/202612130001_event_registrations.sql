create table if not exists public.wli_event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null check (char_length(trim(event_slug)) between 1 and 120),
  event_name text not null check (char_length(trim(event_name)) between 1 and 200),
  full_name text not null check (char_length(trim(full_name)) between 1 and 100),
  gender text not null check (gender in ('Female', 'Male', 'Prefer not to say')),
  age integer not null check (age between 5 and 99),
  email text not null check (char_length(trim(email)) between 3 and 254),
  phone text not null check (char_length(trim(phone)) between 7 and 30),
  school text not null check (char_length(trim(school)) between 1 and 120),
  class_level text not null check (char_length(trim(class_level)) between 1 and 60),
  address text not null check (char_length(trim(address)) between 5 and 250),
  notes text not null default '' check (char_length(notes) <= 1000),
  status text not null default 'registered' check (status in ('registered', 'confirmed', 'checked_in', 'cancelled')),
  internal_notes text not null default '' check (char_length(internal_notes) <= 5000),
  source text not null default 'website' check (source = 'website'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists wli_event_registrations_created_at_idx
  on public.wli_event_registrations (created_at desc);

create index if not exists wli_event_registrations_event_status_idx
  on public.wli_event_registrations (event_slug, status, created_at desc);

create index if not exists wli_event_registrations_email_idx
  on public.wli_event_registrations (lower(email));

drop trigger if exists wli_event_registrations_set_updated_at on public.wli_event_registrations;
create trigger wli_event_registrations_set_updated_at
before update on public.wli_event_registrations
for each row execute function public.set_updated_at();

alter table public.wli_event_registrations enable row level security;

drop policy if exists "staff can read event registrations" on public.wli_event_registrations;
create policy "staff can read event registrations" on public.wli_event_registrations
for select to authenticated
using ((select public.is_crm_staff()));

drop policy if exists "staff can update event registrations" on public.wli_event_registrations;
create policy "staff can update event registrations" on public.wli_event_registrations
for update to authenticated
using ((select public.is_crm_staff()))
with check ((select public.is_crm_staff()));

drop policy if exists "public can submit event registrations" on public.wli_event_registrations;
create policy "public can submit event registrations" on public.wli_event_registrations
for insert to anon, authenticated
with check (
  status = 'registered'
  and internal_notes = ''
  and source = 'website'
);

grant select, update on public.wli_event_registrations to authenticated;
grant insert on public.wli_event_registrations to anon, authenticated;
revoke delete on public.wli_event_registrations from anon, authenticated;
