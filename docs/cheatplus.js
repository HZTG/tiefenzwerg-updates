'use strict';
/* ================= v3.9: Cheat-Menü – „Alles freischalten & maxen“ und zwei Arten Zurücksetzen ================= */
function cheatMaxAll() {
  // Kapitel & Tiefe
  save.unlocked = CHAPTERS.length; save.cleared = save.cleared || {};
  CHAPTERS.forEach((_, i) => { save.cleared[i + 1] = true; });
  // Outfits & Skins (persönliche Skins bleiben persönlich)
  save.outfits = [...new Set(save.outfits.concat(OUTFITS.map(o => o.id)))];
  if (typeof COSM !== 'undefined') save.cosm = [...new Set((save.cosm || []).concat(Object.keys(COSM)))];
  // jede Waffe als Mythisch, alles auf Maximalstufe
  let n = 0;
  for (const k of Object.keys(WTYPES)) {
    if (save.slotSeen && WTYPES[k].slot) save.slotSeen[k] = true;
    if (save.inv.some(i => i.type === k && i.rar === 4)) continue;
    const it = { uid: save.nextUid++, type: k, rar: 4, lvl: WMAX[4] };
    if (WTYPES[k].elem) it.elem = WTYPES[k].elem;
    save.inv.push(it); n++;
  }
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
/* Komplett löschen: Fortschritt, Name und Ranglisten-Zugang auf diesem Gerät (ohne Server-Funktion) */
function cheatResetAll() {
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
        <button class="btn red" id="c_reset2">{warn} Alles löschen (inkl. Name)</button>`;
      row.insertAdjacentHTML('afterend', `<div class="small center cResetNote">„Neu anfangen“ löscht deinen Fortschritt, dein Ranglisten-Eintrag und dein Name bleiben. „Alles löschen“ vergisst zusätzlich Namen und Ranglisten-Zugang auf diesem Gerät – du startest als neuer Spieler. Der alte Eintrag bleibt in der Rangliste stehen.</div>`);
      const guard = () => { if (inRun) { toast('Erst den Lauf beenden', '#ff8a6a'); return false; } return true; };
      $('c_reset1').onclick = () => { if (!guard()) return; if (!confirm('Fortschritt komplett zurücksetzen?\nRanglisten-Eintrag und Name bleiben erhalten.')) return; cheatResetKeep(); };
      $('c_reset2').onclick = e => { if (!guard()) return; if (!confirm('ALLES löschen?\nFortschritt und Name werden entfernt, du startest als neuer Spieler. Der alte Ranglisten-Eintrag bleibt stehen. Das kann nicht rückgängig gemacht werden.')) return; cheatResetAll(); };
    }
  };
}
