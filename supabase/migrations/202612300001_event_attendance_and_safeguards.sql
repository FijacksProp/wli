-- Adds physical/virtual attendance mode with an atomic 50-seat physical cap,
-- duplicate registration checks per event, a public availability boolean RPC,
-- and staff-only DELETE access for cleaning up test/spam entries.

alter table public.wli_event_registrations
  add column if not exists attendance_mode text not null default 'virtual'
  check (attendance_mode in ('physical', 'virtual'));

create index if not exists wli_event_registrations_event_mode_status_idx
  on public.wli_event_registrations (event_slug, attendance_mode, status);

create or replace function public.is_event_physical_available(
  p_event_slug text,
  p_limit integer default 50
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    select count(*)
    from public.wli_event_registrations
    where event_slug = p_event_slug
      and attendance_mode = 'physical'
      and status <> 'cancelled'
  ) < p_limit;
$$;

revoke all on function public.is_event_physical_available(text, integer) from public;
grant execute on function public.is_event_physical_available(text, integer) to anon, authenticated;

create or replace function public.enforce_event_registration_rules()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_email text;
  normalized_phone text;
  physical_count integer;
  physical_limit integer := 50;
begin
  -- Serialize concurrent submissions for the same event to enforce cap & duplicate checks atomically.
  perform pg_advisory_xact_lock(hashtext('wli_event_reg:' || new.event_slug));

  new.full_name := trim(new.full_name);
  new.email := lower(trim(new.email));
  new.phone := trim(new.phone);
  new.school := trim(new.school);
  new.address := trim(new.address);
  new.notes := trim(coalesce(new.notes, ''));

  normalized_email := new.email;
  normalized_phone := regexp_replace(new.phone, '[^0-9]', '', 'g');

  if exists (
    select 1
    from public.wli_event_registrations
    where event_slug = new.event_slug
      and status <> 'cancelled'
      and lower(trim(email)) = normalized_email
  ) then
    raise exception 'A registration with this email address already exists for this event.'
      using errcode = '23505';
  end if;

  if normalized_phone <> '' and exists (
    select 1
    from public.wli_event_registrations
    where event_slug = new.event_slug
      and status <> 'cancelled'
      and regexp_replace(phone, '[^0-9]', '', 'g') = normalized_phone
  ) then
    raise exception 'A registration with this phone number already exists for this event.'
      using errcode = '23505';
  end if;

  if new.event_slug = 'next-gen-leadership-conference'
     and new.attendance_mode = 'physical' then
    select count(*)
      into physical_count
    from public.wli_event_registrations
    where event_slug = new.event_slug
      and attendance_mode = 'physical'
      and status <> 'cancelled';

    if physical_count >= physical_limit then
      -- Quietly switch overflow submissions to virtual once all physical seats are taken.
      new.attendance_mode := 'virtual';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists wli_event_registrations_enforce_rules on public.wli_event_registrations;
create trigger wli_event_registrations_enforce_rules
before insert on public.wli_event_registrations
for each row execute function public.enforce_event_registration_rules();

drop policy if exists "staff can delete event registrations" on public.wli_event_registrations;
create policy "staff can delete event registrations" on public.wli_event_registrations
for delete to authenticated
using ((select public.is_crm_staff()));

grant delete on public.wli_event_registrations to authenticated;
