'use strict';
/* =====================================================================
   Paket F (Rest):
   · Sets antippen zum Ausrüsten (Boss-/Ritual-Waffe + Outfit)
   · Rüstungs-Look in der Schmiede frei wählbar (nur Aussehen)
   · Runen-Fusionen & Runenkern: sichtbarer Schuss-Effekt
   · Begleiter: Anzeige beim Erhalt (Feier-Animation, Bild im Ergebnis-Fenster)
   ===================================================================== */

/* ---------- Sets: antippen = Waffe + Outfit anlegen ---------- */
function pfBestOf(type) {
  let best = null;
  for (const it of save.inv) if (it.type === type && (!best || it.rar * 1000 + (it.lvl || 0) > best.rar * 1000 + (best.lvl || 0))) best = it;
  return best;
}
function pfSetReady(k) { const B = BW[k]; return !!(B && pfBestOf(k) && save.outfits.includes(B.outfit)); }
function pfEquipSet(k) {
  const B = BW[k], it = pfBestOf(k); if (!B || !it || !save.outfits.includes(B.outfit)) return false;
  save.equip = it.uid; save.outfit = B.outfit; persist();
  if (typeof p !== 'undefined' && p && state !== 'menu') try { recalc(); } catch (e) { /* ignore */ }
  sfx('buy'); toast(`{set} Set „${B.setName}“ angelegt`, RARITY[B.rar].col);
  if (typeof updateMenu === 'function') updateMenu();
  return true;
}
{
  const _os = openSets;
  openSets = function () {
    const r = _os.apply(this, arguments);
    try {
      const keys = BW_KEYS.concat(typeof RIT_KEYS !== 'undefined' ? RIT_KEYS : [], typeof ALN_KEYS !== 'undefined' ? ALN_KEYS : []);
      $('panelBody').querySelectorAll('.setLine').forEach((row, i) => {
        const k = keys[i], B = k && BW[k]; if (!B) return;
        const on = activeSet() === B, ready = pfSetReady(k), info = row.querySelector('.setInfo');
        if (on) return;
        if (ready) {
          row.classList.add('pfTap');
          const b = document.createElement('button'); b.className = 'btn green mini pfSetBtn'; b.innerHTML = rich('{set} Set anlegen');
          if (info) info.appendChild(b); else row.appendChild(b);
          row.onclick = () => { if (pfEquipSet(k)) openSets(); };
        }
      });
      const h = $('panelBody').querySelector('.hint');
      if (h) h.insertAdjacentHTML('beforeend', rich(' <b>Hast du beide Teile, tippe das Set an</b> – Waffe und Outfit werden zusammen angelegt.'));
    } catch (e) { /* ignore */ }
    return r;
  };
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    const r = _rw.apply(this, arguments);
    try {
      $('pageBody').querySelectorAll('.ocard').forEach(c => {
        const tag = c.querySelector('.setTag'); if (!tag || tag.classList.contains('on')) return;
        const cv_ = c.querySelector('canvas.ocv'), B = cv_ && setOfOutfit(cv_.dataset.o); if (!B || !pfSetReady(B.key)) return;
        tag.classList.add('pfTap'); tag.innerHTML = rich(`{set} Set mit ${WTYPES[B.key].name} · <b>antippen</b>`);
        tag.onclick = e => { e.stopPropagation(); e.preventDefault(); if (pfEquipSet(B.key)) renderPage(); };
      });
    } catch (e) { /* ignore */ }
    return r;
  };
}

/* ---------- Rüstungs-Look: freigeschaltete Rüstungen frei wählbar (nur Aussehen) ---------- */
function pfArmLook() { const L = save.armLook; return L != null && L >= 0 && L <= pdArmT() ? L : null; }
{
  const _ab = pdArmorBody, _ao = pdArmorOver;
  const pick = (k, o) => { if (o && o._arm == null) { const L = pfArmLook(); if (L != null) return L; } return k; };
  pdArmorBody = function (g, k, t, o) { return _ab.call(this, g, pick(k, o), t, o); };
  pdArmorOver = function (g, k, t, o) { return _ao.call(this, g, pick(k, o), t, o); };
  const _rf = renderForge;
  renderForge = function () {
    const r = _rf.apply(this, arguments);
    try {
      const gal = $('pageBody').querySelector('.pdArmGal'); if (!gal) return r;
      const cur = pdArmT(), look = pfArmLook() != null ? pfArmLook() : cur;
      const hint = gal.previousElementSibling;
      if (hint && hint.classList.contains('hint')) hint.innerHTML = rich('Jede Rüstungsstufe hat ein eigenes Design und schaltet einen Set-Effekt frei – frühere Effekte bleiben erhalten. <b>Tippe eine freigeschaltete Rüstung an, um ihr Aussehen zu tragen</b> – deine Effekte bleiben die der höchsten Stufe.');
      gal.querySelectorAll('.pdArm').forEach(card => {
        const cv_ = card.querySelector('canvas[data-arm]'); if (!cv_) return; const i = +cv_.dataset.arm;
        card.classList.toggle('cur', i === look);
        if (i > cur) return;
        card.classList.add('pfTap');
        if (i === look) { const t = document.createElement('i'); t.className = 'pfWorn'; t.innerHTML = rich('{check} Getragen'); card.appendChild(t); }
        card.onclick = () => {
          if (i === look) return;
          if (i === cur) delete save.armLook; else save.armLook = i;
          persist(); sfx('buy'); toast(`{shield} Rüstungs-Look: ${ARMORS[i].name}`); renderPage();
        };
      });
    } catch (e) { /* ignore */ }
    return r;
  };
}

/* ---------- Runen-Fusionen: sichtbarer Schuss-Effekt ---------- */
const PF_FUS = {
  muspel: { c: '255,120,40', c2: '255,220,90' },
  fimbul: { c: '140,220,255', c2: '235,250,255' },
  mjolnir: { c: '120,170,255', c2: '230,240,255' },
  gefolge: { c: '170,120,255', c2: '60,40,90' },
  sturmhorn: { c: '90,240,210', c2: '220,255,245' },
  core: { c: '255,216,106', c2: '255,245,200' },
};
let PF_FX = [], PF_FXT = -1;
function pfFx() {
  if (PF_FXT === time) return PF_FX; PF_FXT = time; PF_FX = [];
  if (typeof p === 'undefined' || !p || !p.skills) return PF_FX;
  for (const id of ['muspel', 'fimbul', 'mjolnir', 'gefolge', 'sturmhorn']) if (p.skills[id] > 0) PF_FX.push(id);
  if (p.core) PF_FX.push('core');
  return PF_FX;
}
function pfShotFx(s) {
  const L = pfFx(); if (!L.length || s.shard) return;
  const sp = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / sp, uy = s.vy / sp, q = GFX.quality;
  const id = L[(s.pfI != null ? s.pfI : (s.pfI = Math.floor(Math.random() * L.length))) % L.length], F = PF_FUS[id];
  const len = 34 + s.r * 3, tx = s.x - ux * len, ty = s.y - uy * len;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // leuchtende Schweif-Spur
  const gr = ctx.createLinearGradient(s.x, s.y, tx, ty); gr.addColorStop(0, `rgba(${F.c},.75)`); gr.addColorStop(1, `rgba(${F.c},0)`);
  ctx.strokeStyle = gr; ctx.lineCap = 'round'; ctx.lineWidth = s.r * 1.8; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.lineWidth = s.r * 0.5; ctx.strokeStyle = `rgba(${F.c2},.55)`; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - ux * len * 0.6, s.y - uy * len * 0.6); ctx.stroke();
  // Halo
  const hr = s.r * 2.4 + Math.sin(time * 14 + s.spin) * 1.5, hg = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, hr);
  hg.addColorStop(0, `rgba(${F.c2},.55)`); hg.addColorStop(1, `rgba(${F.c},0)`); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(s.x, s.y, hr, 0, TAU); ctx.fill();
  if (q) {
    const a0 = time * 9 + s.spin, nx = -uy, ny = ux;
    if (id === 'muspel') { // Flammenzungen
      for (let i = 0; i < 4; i++) { const k = (i + (time * 6 % 1)) / 4, w = Math.sin(time * 20 + i * 2) * s.r * 0.7;
        ctx.fillStyle = `rgba(${i % 2 ? F.c : F.c2},${0.5 * (1 - k)})`; ctx.beginPath(); ctx.arc(s.x - ux * len * k + nx * w, s.y - uy * len * k + ny * w, s.r * (0.9 - k * 0.6), 0, TAU); ctx.fill(); }
      if (Math.random() < 0.12) spark(s.x, s.y, '#ffb040', 1, 60, 2, 0.35);
    } else if (id === 'fimbul') { // kreisende Eiskristalle
      ctx.strokeStyle = `rgba(${F.c2},.85)`; ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) { const a = a0 * 0.6 + i * TAU / 3, cx = s.x + Math.cos(a) * s.r * 1.9, cy = s.y + Math.sin(a) * s.r * 1.9;
        for (let j = 0; j < 3; j++) { const b = j * Math.PI / 3 + a; ctx.beginPath(); ctx.moveTo(cx - Math.cos(b) * 3, cy - Math.sin(b) * 3); ctx.lineTo(cx + Math.cos(b) * 3, cy + Math.sin(b) * 3); ctx.stroke(); } }
    } else if (id === 'mjolnir') { // zuckender Blitz entlang der Spur
      ctx.strokeStyle = `rgba(${F.c2},.9)`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(s.x, s.y);
      for (let i = 1; i <= 5; i++) { const k = i / 5, j = (Math.random() - 0.5) * s.r * 2.2; ctx.lineTo(s.x - ux * len * 1.2 * k + nx * j, s.y - uy * len * 1.2 * k + ny * j); }
      ctx.stroke();
      if (Math.random() < 0.1) { ctx.strokeStyle = `rgba(${F.c},.8)`; const a = Math.random() * TAU; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(a) * s.r * 3, s.y + Math.sin(a) * s.r * 3); ctx.stroke(); }
    } else if (id === 'gefolge') { // zwei Schattenfedern umkreisen den Schuss
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 2; i++) { const a = a0 * 0.8 + i * Math.PI, cx = s.x + Math.cos(a) * s.r * 1.8, cy = s.y + Math.sin(a) * s.r * 1.8;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(a + 1.2); ctx.fillStyle = 'rgba(40,24,70,.85)'; ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 1.6, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = `rgba(${F.c},.9)`; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.stroke(); ctx.restore(); }
    } else if (id === 'sturmhorn') { // Wirbel-Ringe
      ctx.strokeStyle = `rgba(${F.c},.7)`; ctx.lineWidth = 1.3;
      for (let i = 0; i < 2; i++) { const k = ((time * 3 + i * 0.5) % 1), cx = s.x - ux * len * k, cy = s.y - uy * len * k;
        ctx.beginPath(); ctx.ellipse(cx, cy, s.r * (0.8 + k * 1.3), s.r * (0.35 + k * 0.5), Math.atan2(uy, ux) + Math.PI / 2, a0 % TAU, a0 % TAU + 4.4); ctx.stroke(); }
    } else { // Runenkern: goldene Rune kreist mit
      const a = a0 * 0.5; ctx.strokeStyle = `rgba(${F.c2},.95)`; ctx.lineWidth = 1.3;
      drawRune(ctx, (s.spin * 10 | 0) % 8, s.x + Math.cos(a) * s.r * 1.8, s.y + Math.sin(a) * s.r * 1.8, 4);
    }
  }
  ctx.restore();
}
{
  const _ds = drawShot;
  drawShot = function (s) { try { pfShotFx(s); } catch (e) { /* ignore */ } return _ds.apply(this, arguments); };
  const _fv = fireVolley;
  fireVolley = function (t) {
    const r = _fv.apply(this, arguments);
    if (!fireVolley.mir) { const L = pfFx(); if (L.length) { const F = PF_FUS[L[Math.floor(Math.random() * L.length)]];
      effects.push({ type: 'ring', x: p.x, y: p.y - 4, r: 22, life: 0.22, max: 0.22, col: F.c }); } }
    return r;
  };
}

/* ---------- Begleiter: beim Erhalt richtig zeigen ---------- */
let PF_PETSIL = false;
function pfPetSprite(id) {
  const P = PETS[id], c = document.createElement('canvas'); c.width = c.height = 240;
  try { petDrawAt(c.getContext('2d'), id, 120 - (P.cx || 0) * 2, P.fly ? 200 : 175, (P.cs || (P.fly ? 3 : 3.8)) * 2, 1, 0.4, false); } catch (e) { /* ignore */ }
  return c;
}
{
  const _pg = petGive;
  petGive = function (id) {
    const had = petOwned(id); const r = _pg.apply(this, arguments);
    if (!had && petOwned(id) && !PF_PETSIL && PETS[id]) {
      const P = PETS[id];
      if (!save.petOn) save.petOn = id;
      persist();
      try { celebrate({ kind: 'pet', id, rar: Math.max(3, P.rar), name: P.name, sub: 'Neuer Begleiter · Garderobe → Begleiter', sprite: pfPetSprite(id) }); }
      catch (e) { toast(`{paw} Neuer Begleiter: ${P.name}!`); }
    }
    return r;
  };
  if (typeof cheatMaxAll === 'function') { const _cm = cheatMaxAll; cheatMaxAll = function () { PF_PETSIL = true; try { return _cm.apply(this, arguments); } finally { PF_PETSIL = false; } }; }
  // Begleiter-Bilder in Fenstern (z. B. Boss-Belohnung) auch malen
  setInterval(() => { const pn = $('panel'); if (pn && !pn.classList.contains('hidden') && pn.querySelector('canvas.petv')) petPaint($('panelBody')); }, 70);
  // Kosmetik-Funde: echte Feier mit Vorschau statt nur Hinweis
  const _bs = blessShow;
  blessShow = function (E) {
    if (E && E.kind === 'kosm' && typeof KSX !== 'undefined' && KSX[E.id]) {
      const C = KSX[E.id], c = document.createElement('canvas'); c.width = c.height = 240;
      const eq = equippedItem(); KS_FORCE = E.id;
      try { drawDwarf(c.getContext('2d'), 120, 165, 1, 4.2, outfitObj(), { t: 0.5, weapon: eq.type, metal: RARITY[eq.rar].metal }); } catch (e) { /* ignore */ }
      KS_FORCE = undefined;
      const slot = { aura: 'Aura', back: 'Rücken-Schmuck', head: 'Kopf-Schmuck' }[C.slot] || 'Kosmetik';
      return _bs.call(this, Object.assign({}, E, { kind: 'kosmB', name: C.name, sub: `${slot} · Garderobe → Skins`, sprite: c }));
    }
    return _bs.apply(this, arguments);
  };
}
