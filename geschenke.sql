-- =====================================================================
--  Tiefenzwerg – Geschenke an Spieler (Cheat-Menü → Geschenke)
--  1. Unten bei HIER_DEIN_PASSWORT dein eigenes Admin-Passwort eintragen
--     (mind. 10 Zeichen, nirgends sonst benutzen).
--  2. In Supabase: SQL Editor → New query → alles einfügen → Run.
--  Kann gefahrlos mehrmals ausgeführt werden (setzt dann das Passwort neu).
-- =====================================================================

create table if not exists public.tz_admin (
  id        int primary key default 1 check (id = 1),
  pw_hash   text not null,
  fails     int not null default 0,
  locked_until timestamptz not null default now()
);
alter table public.tz_admin enable row level security;
revoke all on public.tz_admin from anon, authenticated;

insert into public.tz_admin (id, pw_hash)
values (1, encode(sha256(convert_to('HIER_DEIN_PASSWORT', 'UTF8')), 'hex'))
on conflict (id) do update set pw_hash = excluded.pw_hash, fails = 0, locked_until = now();

create table if not exists public.tz_gifts (
  id         bigserial primary key,
  to_id      uuid not null references public.tz_players (id) on delete cascade,
  items      jsonb not null,
  wrap       text not null default 'geode',
  msg        text not null default '',
  created_at timestamptz not null default now(),
  claimed_at timestamptz
);
create index if not exists tz_gifts_open on public.tz_gifts (to_id) where claimed_at is null;
alter table public.tz_gifts enable row level security;
revoke all on public.tz_gifts from anon, authenticated;

-- Admin-Passwort prüfen (nach 5 Fehlversuchen 10 Minuten gesperrt)
create or replace function public.tz_admin_ok(p_pw text)
returns boolean language plpgsql security definer set search_path = public as $$
declare a public.tz_admin%rowtype;
begin
  select * into a from public.tz_admin where id = 1 for update;
  if not found or a.pw_hash = encode(sha256(convert_to('HIER_DEIN_PASSWORT', 'UTF8')), 'hex') then return false; end if;
  if a.locked_until > now() then return false; end if;
  if p_pw is not null and encode(sha256(convert_to(p_pw, 'UTF8')), 'hex') = a.pw_hash then
    update public.tz_admin set fails = 0 where id = 1; return true;
  end if;
  update public.tz_admin set
    locked_until = case when a.fails + 1 >= 5 then now() + interval '10 minutes' else a.locked_until end,
    fails = case when a.fails + 1 >= 5 then 0 else a.fails + 1 end
  where id = 1;
  return false;
end $$;
revoke all on function public.tz_admin_ok(text) from public, anon, authenticated;

-- Spieler suchen (nur mit Admin-Passwort)
create or replace function public.tz_admin_find(p_pw text, p_query text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not tz_admin_ok(p_pw) then return jsonb_build_object('ok', false, 'err', 'pw'); end if;
  return jsonb_build_object('ok', true, 'players', coalesce((
    select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'ver', app_ver, 'ch', chapters, 'seen', updated_at) order by updated_at desc)
    from (select * from public.tz_players
          where coalesce(p_query, '') = '' or lower(name) like '%' || lower(p_query) || '%'
          order by updated_at desc limit 40) q), '[]'::jsonb));
end $$;

-- Paket verschicken: an einen Spieler (p_to) oder an alle (p_to = null)
create or replace function public.tz_gift_send(p_pw text, p_to uuid, p_items jsonb, p_wrap text default 'geode', p_msg text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not tz_admin_ok(p_pw) then return jsonb_build_object('ok', false, 'err', 'pw'); end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 60
     or length(p_items::text) > 20000 then
    return jsonb_build_object('ok', false, 'err', 'items');
  end if;
  insert into public.tz_gifts (to_id, items, wrap, msg)
  select id, p_items, case when p_wrap in ('geode', 'box') then p_wrap else 'geode' end, left(coalesce(p_msg, ''), 240)
  from public.tz_players where (p_to is null and not hidden) or id = p_to;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n > 0, 'sent', n, 'err', case when n = 0 then 'noplayer' end);
end $$;

-- Gesendete Pakete ansehen (letzte 30)
create or replace function public.tz_admin_gifts(p_pw text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not tz_admin_ok(p_pw) then return jsonb_build_object('ok', false, 'err', 'pw'); end if;
  return jsonb_build_object('ok', true, 'gifts', coalesce((
    select jsonb_agg(jsonb_build_object('id', g.id, 'to', p.name, 'n', jsonb_array_length(g.items), 'at', g.created_at, 'claimed', g.claimed_at) order by g.id desc)
    from (select * from public.tz_gifts order by id desc limit 30) g join public.tz_players p on p.id = g.to_id), '[]'::jsonb));
end $$;

-- Spieler holt seine Pakete ab (braucht seine eigene geheime ID aus dem Spiel)
create or replace function public.tz_gift_claim(p_id uuid, p_secret text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare h text; res jsonb;
begin
  if p_id is null or p_secret is null or length(p_secret) < 16 then return jsonb_build_object('ok', false, 'err', 'bad_id'); end if;
  h := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  if not exists (select 1 from public.tz_players where id = p_id and secret_hash = h) then
    return jsonb_build_object('ok', true, 'gifts', '[]'::jsonb);
  end if;
  with c as (update public.tz_gifts set claimed_at = now()
             where to_id = p_id and claimed_at is null
             returning id, items, wrap, msg)
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'items', items, 'wrap', wrap, 'msg', msg) order by id), '[]'::jsonb) into res from c;
  return jsonb_build_object('ok', true, 'gifts', res);
end $$;

revoke all on function public.tz_admin_find(text, text) from public;
revoke all on function public.tz_gift_send(text, uuid, jsonb, text, text) from public;
revoke all on function public.tz_admin_gifts(text) from public;
revoke all on function public.tz_gift_claim(uuid, text) from public;
grant execute on function public.tz_admin_find(text, text) to anon, authenticated;
grant execute on function public.tz_gift_send(text, uuid, jsonb, text, text) to anon, authenticated;
grant execute on function public.tz_admin_gifts(text) to anon, authenticated;
grant execute on function public.tz_gift_claim(uuid, text) to anon, authenticated;

notify pgrst, 'reload schema';
