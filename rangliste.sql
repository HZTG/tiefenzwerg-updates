-- =====================================================================
--  Tiefenzwerg – Online-Rangliste
--  In Supabase einfügen: SQL Editor → New query → alles einfügen → Run.
--  Kann gefahrlos mehrmals ausgeführt werden.
-- =====================================================================

create table if not exists public.tz_players (
  id          uuid primary key,
  secret_hash text not null,
  name        text not null,
  outfit      text not null default 'miner',
  wtype       text not null default 'pick',
  wrar        int  not null default 0,
  chapters    int  not null default 0,
  mine_lv     int  not null default 1,
  depth       int  not null default 0,
  gold        bigint not null default 0,
  gems        bigint not null default 0,
  kills       bigint not null default 0,
  bosses      bigint not null default 0,
  daily_wins  int  not null default 0,
  daily_best  int  not null default 0,
  best_hit    bigint not null default 0,
  play_time   bigint not null default 0,
  wins        int  not null default 0,
  legend      int  not null default 0,
  app_ver     text not null default '',
  hidden      boolean not null default false,   -- auf true setzen, um jemanden auszublenden
  submits     int  not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index if not exists tz_players_name_uq on public.tz_players (lower(name));

-- Niemand darf direkt auf die Tabelle zugreifen – nur über die zwei Funktionen unten.
alter table public.tz_players enable row level security;
revoke all on public.tz_players from anon, authenticated;

-- Zahl sicher aus dem JSON lesen und auf einen erlaubten Bereich begrenzen
create or replace function public.tz_num(s jsonb, k text, mx numeric)
returns bigint language sql immutable as $$
  select case when jsonb_typeof(s -> k) = 'number'
              then floor(least(greatest((s ->> k)::numeric, 0), mx))::bigint
              else 0 end
$$;

-- ---------------------------------------------------------------------
--  Ergebnis eintragen / aktualisieren
-- ---------------------------------------------------------------------
create or replace function public.tz_submit(p_id uuid, p_secret text, p_name text, p_stats jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  h   text;
  nm  text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
  low text;
  old public.tz_players%rowtype;
  s   jsonb := coalesce(p_stats, '{}'::jsonb);
  bad text;
begin
  if p_id is null or p_secret is null or length(p_secret) < 16 or length(p_secret) > 128 then
    return jsonb_build_object('ok', false, 'err', 'bad_id');
  end if;
  if jsonb_typeof(s) <> 'object' then return jsonb_build_object('ok', false, 'err', 'bad_data'); end if;
  if char_length(nm) < 3 or char_length(nm) > 16 or nm !~ '^[A-Za-z0-9ÄÖÜäöüß _.\-]+$' then
    return jsonb_build_object('ok', false, 'err', 'bad_name');
  end if;
  low := lower(translate(nm, ' _.-013457', '    oieast'));
  foreach bad in array array['hitler','nazi','fick','fuck','hure','nigg','neger','schlampe','wichs','fotze','porn'] loop
    if position(bad in replace(low, ' ', '')) > 0 then return jsonb_build_object('ok', false, 'err', 'bad_name'); end if;
  end loop;

  h := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  select * into old from public.tz_players where id = p_id;

  if found then
    if old.secret_hash <> h then return jsonb_build_object('ok', false, 'err', 'bad_secret'); end if;
    if old.updated_at > now() - interval '10 seconds' then return jsonb_build_object('ok', false, 'err', 'too_fast'); end if;
  end if;
  if exists (select 1 from public.tz_players where lower(name) = lower(nm) and id <> p_id) then
    return jsonb_build_object('ok', false, 'err', 'name_taken');
  end if;

  insert into public.tz_players as t (id, secret_hash, name, outfit, wtype, wrar, chapters, mine_lv, depth, gold, gems, kills,
                                      bosses, daily_wins, daily_best, best_hit, play_time, wins, legend, app_ver, submits)
  values (p_id, h, nm,
          coalesce(nullif(substring(coalesce(s ->> 'outfit', '') from '^[a-z0-9_]{1,24}$'), ''), 'miner'),
          coalesce(nullif(substring(coalesce(s ->> 'wtype', '') from '^[a-z0-9_]{1,24}$'), ''), 'pick'),
          tz_num(s, 'wrar', 4), tz_num(s, 'chapters', 100), greatest(1, tz_num(s, 'mine', 1000)), tz_num(s, 'depth', 100000),
          tz_num(s, 'gold', 1e12), tz_num(s, 'gems', 1e10), tz_num(s, 'kills', 1e9), tz_num(s, 'bosses', 1e8),
          tz_num(s, 'dwins', 1e6), tz_num(s, 'dbest', 1e6), tz_num(s, 'hit', 1e12), tz_num(s, 'time', 1e9),
          tz_num(s, 'wins', 1e7), tz_num(s, 'legend', 1e7), left(coalesce(s ->> 'ver', ''), 12), 1)
  on conflict (id) do update set
    name = excluded.name, outfit = excluded.outfit, wtype = excluded.wtype, wrar = excluded.wrar,
    chapters   = greatest(t.chapters, excluded.chapters),     mine_lv   = greatest(t.mine_lv, excluded.mine_lv),
    depth      = greatest(t.depth, excluded.depth),           gold      = greatest(t.gold, excluded.gold),
    gems       = greatest(t.gems, excluded.gems),             kills     = greatest(t.kills, excluded.kills),
    bosses     = greatest(t.bosses, excluded.bosses),         daily_wins = greatest(t.daily_wins, excluded.daily_wins),
    daily_best = greatest(t.daily_best, excluded.daily_best), best_hit  = greatest(t.best_hit, excluded.best_hit),
    play_time  = greatest(t.play_time, excluded.play_time),   wins      = greatest(t.wins, excluded.wins),
    legend     = greatest(t.legend, excluded.legend),         app_ver   = excluded.app_ver,
    submits    = t.submits + 1,                               updated_at = now();
  return jsonb_build_object('ok', true);
exception when others then
  return jsonb_build_object('ok', false, 'err', 'server');
end $$;

-- ---------------------------------------------------------------------
--  Rangliste lesen (Kategorie, nur aktive der letzten X Tage, eigener Rang)
-- ---------------------------------------------------------------------
create or replace function public.tz_board(p_cat text, p_days int default 0, p_limit int default 50, p_me uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare res jsonb; lim int := least(greatest(coalesce(p_limit, 50), 1), 100);
begin
  with b as (
    select p.*,
      case p_cat when 'kapitel' then p.chapters::numeric when 'tiefe' then p.depth when 'gold' then p.gold
                 when 'gems' then p.gems when 'kills' then p.kills when 'bosse' then p.bosses
                 when 'tagesboss' then p.daily_wins when 'treffer' then p.best_hit when 'zeit' then p.play_time
                 when 'legend' then p.legend when 'mine' then p.mine_lv else p.chapters end as v,
      case p_cat when 'kapitel' then p.mine_lv::numeric when 'tagesboss' then p.daily_best else 0 end as v2
    from public.tz_players p
    where not p.hidden and (coalesce(p_days, 0) <= 0 or p.updated_at > now() - make_interval(days => p_days))
  ), r as (
    select b.*, rank() over (order by v desc, v2 desc) as rk,
           row_number() over (order by v desc, v2 desc, created_at) as rn from b
  )
  select jsonb_build_object(
    'total', (select count(*) from b),
    'top', coalesce((select jsonb_agg(jsonb_build_object('rank', rk, 'name', name, 'outfit', outfit, 'wtype', wtype, 'wrar', wrar,
                       'v', v, 'v2', v2, 'chapters', chapters, 'mine', mine_lv, 'me', id = p_me, 'seen', updated_at) order by rn)
                     from r where rn <= lim), '[]'::jsonb),
    'me', (select jsonb_build_object('rank', rk, 'v', v, 'v2', v2) from r where id = p_me))
  into res;
  return res;
end $$;

revoke all on function public.tz_submit(uuid, text, text, jsonb) from public;
revoke all on function public.tz_board(text, int, int, uuid) from public;
grant execute on function public.tz_submit(uuid, text, text, jsonb) to anon, authenticated;
grant execute on function public.tz_board(text, int, int, uuid) to anon, authenticated;

-- ---------------------------------------------------------------------
--  Eigenen Eintrag löschen (nur mit dem Geheimschlüssel des Geräts).
--  Der Name wird dadurch wieder frei. Es gibt keine Namens-Historie.
-- ---------------------------------------------------------------------
create or replace function public.tz_delete(p_id uuid, p_secret text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare h text; n int;
begin
  if p_id is null or p_secret is null or length(p_secret) < 16 or length(p_secret) > 128 then
    return jsonb_build_object('ok', false, 'err', 'bad_id');
  end if;
  h := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  delete from public.tz_players where id = p_id and secret_hash = h;
  get diagnostics n = row_count;
  if n = 0 and exists (select 1 from public.tz_players where id = p_id) then
    return jsonb_build_object('ok', false, 'err', 'bad_secret');
  end if;
  return jsonb_build_object('ok', true, 'deleted', n);
exception when others then
  return jsonb_build_object('ok', false, 'err', 'server');
end $$;
revoke all on function public.tz_delete(uuid, text) from public;
grant execute on function public.tz_delete(uuid, text) to anon, authenticated;
