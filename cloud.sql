-- =====================================================================
--  Tiefenzwerg – Cloud-Spielstand
--  In Supabase: SQL Editor → New query → alles einfügen → Run.
--  Kein Passwort nötig, kann gefahrlos mehrmals ausgeführt werden.
-- =====================================================================

create table if not exists public.tz_cloud (
  id           uuid primary key,
  secret_hash  text not null,
  name         text not null,
  pin_hash     text not null,
  data         text not null,
  info         jsonb not null default '{}'::jsonb,
  fails        int not null default 0,
  locked_until timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create unique index if not exists tz_cloud_name_uq on public.tz_cloud (lower(name));
alter table public.tz_cloud enable row level security;
revoke all on public.tz_cloud from anon, authenticated;

-- Spielstand hochladen. Beim ersten Mal wird der Eintrag mit Name + PIN angelegt.
create or replace function public.tz_cloud_put(p_id uuid, p_secret text, p_data text,
  p_name text default null, p_pin text default null, p_info jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.tz_cloud%rowtype; h text; nm text;
begin
  if p_id is null or p_secret is null or length(p_secret) < 16 or length(p_secret) > 128 then
    return jsonb_build_object('ok', false, 'err', 'bad_args'); end if;
  if p_data is null or length(p_data) < 20 or length(p_data) > 3000000 then
    return jsonb_build_object('ok', false, 'err', 'bad_data'); end if;
  h := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  select * into c from public.tz_cloud where id = p_id for update;
  if found then
    if c.secret_hash <> h then return jsonb_build_object('ok', false, 'err', 'bad_secret'); end if;
    if c.updated_at > now() - interval '20 seconds' then return jsonb_build_object('ok', false, 'err', 'too_fast'); end if;
  end if;
  if p_name is not null or not found then
    nm := btrim(coalesce(p_name, ''));
    if length(nm) < 3 or length(nm) > 20 then return jsonb_build_object('ok', false, 'err', 'bad_name'); end if;
    if p_pin is null or length(p_pin) < 4 or length(p_pin) > 32 then return jsonb_build_object('ok', false, 'err', 'bad_pin'); end if;
    if exists (select 1 from public.tz_cloud where lower(name) = lower(nm) and id <> p_id) then
      return jsonb_build_object('ok', false, 'err', 'name_taken'); end if;
    insert into public.tz_cloud (id, secret_hash, name, pin_hash, data, info)
    values (p_id, h, nm, encode(sha256(convert_to(lower(nm) || ':' || p_pin, 'UTF8')), 'hex'), p_data, coalesce(p_info, '{}'::jsonb))
    on conflict (id) do update set name = excluded.name, pin_hash = excluded.pin_hash,
      data = excluded.data, info = excluded.info, updated_at = now(), fails = 0;
  else
    update public.tz_cloud set data = p_data, info = coalesce(p_info, '{}'::jsonb), updated_at = now() where id = p_id;
  end if;
  return jsonb_build_object('ok', true, 'at', now());
end $$;

-- Spielstand mit Name + PIN laden (nach 5 Fehlversuchen 15 Minuten gesperrt)
create or replace function public.tz_cloud_get(p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.tz_cloud%rowtype;
begin
  select * into c from public.tz_cloud where lower(name) = lower(btrim(coalesce(p_name, ''))) for update;
  if not found then return jsonb_build_object('ok', false, 'err', 'not_found'); end if;
  if c.locked_until > now() then return jsonb_build_object('ok', false, 'err', 'locked'); end if;
  if c.pin_hash <> encode(sha256(convert_to(lower(c.name) || ':' || coalesce(p_pin, ''), 'UTF8')), 'hex') then
    update public.tz_cloud set locked_until = case when c.fails + 1 >= 5 then now() + interval '15 minutes' else c.locked_until end,
      fails = case when c.fails + 1 >= 5 then 0 else c.fails + 1 end
    where id = c.id;
    return jsonb_build_object('ok', false, 'err', 'bad_pin');
  end if;
  update public.tz_cloud set fails = 0 where id = c.id;
  return jsonb_build_object('ok', true, 'data', c.data, 'info', c.info, 'at', c.updated_at);
end $$;

revoke all on function public.tz_cloud_put(uuid, text, text, text, text, jsonb) from public;
revoke all on function public.tz_cloud_get(text, text) from public;
grant execute on function public.tz_cloud_put(uuid, text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.tz_cloud_get(text, text) to anon, authenticated;
