'use strict';
/* ================= v3.9: Cheat-Menü – „Alles freischalten & maxen“ und zwei Arten Zurücksetzen ================= */
function cheatMaxAll() {
  // Kapitel & Tiefe
  save.unlocked = CHAPTERS.length; save.cleared = save.cleared || {};
  CHAPTERS.forEach((_, i) => { save.cleared[i + 1] = true; });
  // Outfits & Skins (persönliche Skins bleiben persönlich)
  save.outfits = [...new Set(save.outfits.concat(OUTFITS.map(o => o.id)))];
  if (typeof COSM !== 'undefined') save.cosm = [...new Set((save.cosm || []).concat(Object.keys(COSM)))];
  // jede Waffe in jeder Variante: alle Seltenheiten, ab Legendär in jedem Element (Feuer, Frost, Blitz)
  let n = 0;
  const has = (k, r, e) => save.inv.some(i => i.type === k && i.rar === r && (e === undefined || i.elem === e));
  for (const k of Object.keys(WTYPES)) {
    if (save.slotSeen && WTYPES[k].slot) save.slotSeen[k] = true;
    for (let r = 0; r <= 4; r++) {
      const els = r >= 3 ? ['fire', 'ice', 'bolt'] : [undefined];
      for (const e of els) {
        if (has(k, r, e)) continue;
        const it = { uid: save.nextUid++, type: k, rar: r, lvl: WMAX[r] };
        if (e) it.elem = e;
        save.inv.push(it); n++;
      }
    }
  }
  save.pxFound = true;
  for (const it of save.inv) it.lvl = WMAX[it.rar];
  if (save.bshards && typeof BW !== 'undefined') for (const k of Object.keys(BW)) save.bshards[k] = Math.max(save.bshards[k] || 0, 99);
  // Talente, Veredelung, Rüstung, Minenstufe, Runen
  for (const [k, u] of Object.entries(UPG)) save.up[k] = u.max;
  save.forge.weapon = WEAPONS.length - 1; save.forge.armor = ARMORS.length - 1;
  save.mineLv = MINE_MAX; save.mineXp = 0;
  save.runeLv = save.runeLv || {}; for (const s of SKILLS) save.runeLv[s.id] = RUNE_MAX;
  // Währungen
  save.gold = Math.max(save.gold, 9999999); save.gems = Math.max(save.gems, 99999); save.parts = Math.max(save.parts, 99999);
  save.runes = Math.max(save.runes, 9999); save.slotCoins = Math.max(save.slotCoins || 0, 99);
  // beste Waffe ausrüsten, falls noch eine schwache getragen wird
  const eq = equippedItem(); if (eq.rar < 4) { const best = save.inv.find(i => i.type === eq.type && i.rar === 4); if (best) save.equip = best.uid; }
  persist(); if (typeof p !== 'undefined' && p) recalc(); updateMenu();
  return n;
}

/* Neustart: alles weg, aber Ranglisten-Eintrag, Name und Einstellungen bleiben */
function cheatResetKeep() {
  const keep = {}; for (const k of ['rl', 'rlCfg', 'devUnlocked', 'updateUrl', 'updSeen', 'updChecked', 'sound']) if (save[k] !== undefined) keep[k] = save[k];
  if (keep.rl) keep.rl = { id: keep.rl.id, secret: keep.rl.secret, name: keep.rl.name, seen: keep.rl.seen };
  save = Object.assign(defSave(), keep);
  persist(); location.reload();
}
/* Komplett löschen: auch den Ranglisten-Eintrag samt Namen auf dem Server */
async function cheatResetAll(btn) {
  const me = save.rl;
  if (me && me.id && me.secret && me.name) {
    btn.disabled = true; btn.textContent = 'Lösche Ranglisten-Eintrag…';
    let ok = false, why = '';
    try { const r = await rlRpc('tz_delete', { p_id: me.id, p_secret: me.secret }); ok = !!(r && r.ok); why = r && r.err; }
    catch (e) { why = e && e.http === 404 ? 'nofn' : 'net'; }
    if (!ok) {
      btn.disabled = false; btn.innerHTML = rich('{warn} Alles löschen (inkl. Rangliste)');
      const msg = why === 'nofn' ? 'Die Rangliste kann Einträge noch nicht löschen – auf dem Server fehlt die Funktion tz_delete.' : why === 'net' ? 'Keine Verbindung zur Rangliste.' : 'Der Eintrag konnte nicht gelöscht werden (' + (why || 'Fehler') + ').';
      if (!confirm(msg + '\n\nTrotzdem nur das Gerät zurücksetzen? Dein Name bleibt dann in der Rangliste stehen.')) return;
    }
  }
  const keep = {}; for (const k of ['rlCfg', 'devUnlocked', 'updateUrl', 'sound']) if (save[k] !== undefined) keep[k] = save[k];
  save = Object.assign(defSave(), keep);
  persist(); location.reload();
}

{
  const _oc = openCheat;
  openCheat = function () {
    _oc.apply(this, arguments);
    const box = $('cheatBox'); if (!box) return;
    const inRun = !!(run && p);
    const all = $('c_all');
    if (all) {
      all.textContent = '{lock} Alles freischalten & maxen';
      const hint = all.closest('.btnrow') && all.closest('.btnrow').nextElementSibling;
      if (hint && hint.classList.contains('small')) hint.textContent = 'Alle Kapitel, Outfits, Skins, jede Waffe als Mythisch auf Max-Stufe, alle Talente, Veredelung, Rüstung, Minenstufe 30, alle Runen auf Stufe 5 und viele Währungen.';
      all.onclick = () => {
        const n = cheatMaxAll(); sfx('level');
        closeCheat(); openCheat(); // Eingabefelder neu befüllen, damit „Übernehmen“ nichts zurückdreht
        const b = $('c_all'); if (b) { b.textContent = `{check} Alles frei & maximal! (+${n} Waffen)`; b.disabled = true; }
      };
    }
    const rs = $('c_reset');
    if (rs) {
      const row = rs.closest('.btnrow');
      row.innerHTML = `<button class="btn red" id="c_reset1">{recycle} Neu anfangen (Rangliste & Name bleiben)</button>
        <button class="btn red" id="c_reset2">{warn} Alles löschen (inkl. Rangliste)</button>`;
      row.insertAdjacentHTML('afterend', `<div class="small center cResetNote">„Neu anfangen“ löscht deinen Fortschritt, dein Ranglisten-Eintrag und dein Name bleiben. „Alles löschen“ entfernt zusätzlich deinen Eintrag und Namen aus der Rangliste – der Name wird wieder frei.</div>`);
      const guard = () => { if (inRun) { toast('Erst den Lauf beenden', '#ff8a6a'); return false; } return true; };
      $('c_reset1').onclick = () => { if (!guard()) return; if (!confirm('Fortschritt komplett zurücksetzen?\nRanglisten-Eintrag und Name bleiben erhalten.')) return; cheatResetKeep(); };
      $('c_reset2').onclick = e => { if (!guard()) return; if (!confirm('ALLES löschen?\nFortschritt, Ranglisten-Eintrag und Name werden entfernt. Das kann nicht rückgängig gemacht werden.')) return; cheatResetAll(e.currentTarget); };
    }
  };
}
