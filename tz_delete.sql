-- Tiefenzwerg: eigenen Ranglisten-Eintrag löschen
-- Diesen GANZEN Block in Supabase → SQL Editor → "New query" einfügen und "Run" drücken.
-- (Nur diesen Block – nicht die ganze rangliste.sql noch einmal.)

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
end $$;

revoke all on function public.tz_delete(uuid, text) from public;
grant execute on function public.tz_delete(uuid, text) to anon, authenticated;

-- Supabase-API sofort von der neuen Funktion erfahren lassen
notify pgrst, 'reload schema';
