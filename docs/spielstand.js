'use strict';
/* ================= v3.9: Spielstand-Absicherung =================
   Beim Start wird der Spielstand geladen, bevor alle Waffen/Outfits registriert sind.
   Unbekannte Waffen und das getragene Outfit wurden dabei geparkt – hier kommen sie zurück. */
(function () {
  window.TZ_READY = true;
  let changed = false;
  if (Array.isArray(save._pendInv)) {
    const have = new Set(save.inv.map(i => i.uid)), keep = [];
    for (const it of save._pendInv) {
      if (!it || have.has(it.uid)) continue;
      if (WTYPES[it.type] && RARITY[it.rar]) { it.lvl = clamp((it.lvl | 0) || 1, 1, WMAX[it.rar]); save.inv.push(it); have.add(it.uid); changed = true; }
      else keep.push(it); // Typ existiert (noch) nicht – weiter aufheben
    }
    if (keep.length) save._pendInv = keep; else delete save._pendInv;
    save.nextUid = Math.max(save.nextUid || 2, ...save.inv.map(i => i.uid + 1));
  }
  if (save._pendEquip != null) { if (save.inv.some(i => i.uid === save._pendEquip)) { save.equip = save._pendEquip; changed = true; } delete save._pendEquip; }
  if (save._pendOutfit != null) { if (OUTFIT[save._pendOutfit] && save.outfits.includes(save._pendOutfit)) { save.outfit = save._pendOutfit; changed = true; } delete save._pendOutfit; }
  if (changed) { persist(); try { if (typeof recalc === 'function' && p) recalc(); updateMenu(); } catch (e) { } }
  else persist();
})();
