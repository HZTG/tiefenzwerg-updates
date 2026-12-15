'use strict';
/* ================= v4.8: Begleiter – eigener Platz neben Outfit & Skin =================
   Begleiter folgen dem Zwerg im Kampf und stehen im Lager neben ihm. Nur Aussehen, keine Boni. */
if (!Array.isArray(save.pets)) save.pets = [];
if (save.petOn === undefined) save.petOn = null;
// Manu war in 4.7 ein Kosmetik-Skin – jetzt ist er ein echter Begleiter
if ((save.cosm || []).includes('manubegleiter')) { save.cosm = save.cosm.filter(i => i !== 'manubegleiter'); if (!save.pets.includes('manubegleiter')) save.pets.push('manubegleiter'); }
if (save.cosmOn === 'manubegleiter') { save.cosmOn = null; save.petOn = 'manubegleiter'; }
delete COSM.manubegleiter;

if (typeof UI !== 'undefined' && !UI.paw) UI.paw = g => { // Pfoten-Symbol
  g.beginPath(); g.ellipse(0, 7, 10, 8.5, 0, 0, TAU); g.lineWidth = 2.2; fs(g, '#f3c78a', OL);
  for (const [x, y, r] of [[-12, -4, 4.4], [-5, -12, 4.6], [5, -12, 4.6], [12, -4, 4.4]]) { g.beginPath(); g.ellipse(x, y, r, r * 1.2, x * 0.03, 0, TAU); fs(g, '#f3c78a', OL); }
};
/* --- Zeichnungen (Ursprung = Bodenpunkt des Begleiters, Blick nach rechts bei face 1) --- */
function petCat(g, t, f, mv) {
  const w = mv ? Math.sin(t * 14) : 0, tail = Math.sin(t * 2.6) * 0.35, bob = mv ? Math.abs(Math.cos(t * 14)) * 0.8 : Math.sin(t * 2.2) * 0.35;
  const FUR = '#3d3846', FUR2 = '#56505f', BEL = '#f4ece4', PINK = '#ff9fbf';
  g.save(); g.scale(f, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, 0, 9, 2.4, 0, 0, TAU); g.fill();
  // Ringelschwanz
  g.strokeStyle = OL; g.lineWidth = 4.4; g.beginPath(); g.moveTo(-5.5, -4.5); g.bezierCurveTo(-11, -5, -12, -12 + tail * 3, -8.5, -14 + tail * 2); g.quadraticCurveTo(-6, -15.5 + tail, -7, -12.5); g.stroke();
  g.strokeStyle = FUR; g.lineWidth = 2.8; g.stroke();
  // Pfötchen mit weißen Söckchen
  for (const [x, k] of [[-4, 1], [-1, -1], [2.5, 1], [5.5, -1]]) { const fx = x + w * k * 1.2; g.fillStyle = FUR; g.strokeStyle = OL; g.lineWidth = 1.1; g.beginPath(); g.ellipse(fx, -2.2, 1.7, 2.4, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = BEL; g.beginPath(); g.ellipse(fx, -0.9, 1.6, 1.1, 0, 0, TAU); g.fill(); g.stroke(); }
  g.translate(0, -bob);
  // Körper (rund)
  g.fillStyle = FUR; g.strokeStyle = OL; g.lineWidth = 1.3; g.beginPath(); g.ellipse(0, -5.5, 7.2, 4.6, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = FUR2; g.beginPath(); g.ellipse(-1.5, -7.5, 4, 1.4, 0, 0, TAU); g.fill();
  // Kopf (groß, chibi)
  const hx = 5.5, hy = -12.5;
  for (const sd of [-1, 1]) { // große, runde Öhrchen, die seitlich unter dem Helm hervorschauen
    const bx = hx + sd * 4.6, by = hy - 3;
    g.save(); g.translate(bx, by); g.rotate(sd * 0.55);
    g.fillStyle = FUR; g.strokeStyle = OL; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-3.2, 1); g.quadraticCurveTo(-2.6, -6.5, 0, -7.6); g.quadraticCurveTo(2.6, -6.5, 3.2, 1); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = PINK; g.beginPath(); g.moveTo(-1.7, 0); g.quadraticCurveTo(-1.3, -4.6, 0, -5.4); g.quadraticCurveTo(1.3, -4.6, 1.7, 0); g.closePath(); g.fill();
    g.restore();
  }
  g.fillStyle = FUR; g.strokeStyle = OL; g.lineWidth = 1.3; g.beginPath(); g.ellipse(hx, hy, 7, 6.2, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = BEL; g.beginPath(); g.ellipse(hx + 0.8, hy + 3, 4, 2.6, 0, 0, TAU); g.fill(); // helle Schnauze
  // Mini-Helm mit Lampe
  g.fillStyle = '#ffd34d'; g.strokeStyle = OL; g.lineWidth = 1; g.beginPath(); g.ellipse(hx, hy - 4.6, 4.6, 2.6, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e8b830'; g.fillRect(hx - 5, hy - 4.8, 10, 1.1);
  g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(hx + 2.2, hy - 5.6, 1.1, 0, TAU); g.fill(); g.stroke();
  g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,240,170,${0.16 + Math.sin(t * 2) * 0.05})`; g.beginPath(); g.moveTo(hx + 3, hy - 5.6); g.lineTo(hx + 17, hy - 10); g.lineTo(hx + 17, hy - 1); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
  // große Glanzaugen
  const bl = (t % 3.4) < 0.13;
  for (const ex of [hx - 2.6, hx + 2.9]) {
    if (bl) { g.strokeStyle = '#111'; g.lineWidth = 0.9; g.beginPath(); g.arc(ex, hy - 0.2, 1.5, 0.2, Math.PI - 0.2); g.stroke(); continue; }
    g.fillStyle = '#1a1420'; g.beginPath(); g.ellipse(ex, hy - 0.4, 1.9, 2.3, 0, 0, TAU); g.fill();
    g.fillStyle = '#7ad84a'; g.beginPath(); g.ellipse(ex, hy + 0.4, 1.4, 1.2, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 0.6, hy - 1.2, 0.8, 0, TAU); g.fill(); g.beginPath(); g.arc(ex - 0.7, hy + 0.5, 0.4, 0, TAU); g.fill();
  }
  // Bäckchen, Näschen, w-Mund, Schnurrhaare
  g.fillStyle = 'rgba(255,130,170,.55)'; for (const ex of [hx - 4.4, hx + 4.8]) { g.beginPath(); g.ellipse(ex, hy + 2, 1.4, 0.8, 0, 0, TAU); g.fill(); }
  g.fillStyle = PINK; g.beginPath(); g.moveTo(hx - 0.1, hy + 1.6); g.lineTo(hx + 1.3, hy + 1.6); g.lineTo(hx + 0.6, hy + 2.5); g.closePath(); g.fill();
  g.strokeStyle = '#2a2030'; g.lineWidth = 0.6; g.beginPath(); g.arc(hx, hy + 2.7, 0.6, 0, Math.PI); g.arc(hx + 1.2, hy + 2.7, 0.6, 0, Math.PI); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 0.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + 4.5, hy + 2 + s * 0.4); g.lineTo(hx + 8.5, hy + 1.5 + s * 1.2); g.moveTo(hx - 3.8, hy + 2 + s * 0.4); g.lineTo(hx - 7.6, hy + 1.5 + s * 1.2); g.stroke(); }
  g.restore();
}
function petMiniMax(g, t, f, mv) {
  const st = mv ? Math.sin(t * 14) : 0, bob = mv ? Math.abs(Math.cos(t * 14)) * 1.5 : Math.sin(t * 2.5) * 0.6;
  g.save(); g.scale(f, 1);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 0, 8, 2.4, 0, 0, TAU); g.fill();
  g.strokeStyle = OL; g.lineWidth = 3; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 2.5, -6); g.lineTo(s * 2.5 + st * s * 1.5, -1); g.stroke(); }
  g.fillStyle = '#111'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 2.5 + st * s * 1.5 + 0.8, -0.6, 2.4, 1.3, 0, 0, TAU); g.fill(); }
  g.translate(0, -bob);
  g.fillStyle = '#232328'; g.strokeStyle = OL; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-5, -6); g.lineTo(-5.5, -12); g.lineTo(5.5, -12); g.lineTo(5, -6); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.moveTo(-5, -11); g.lineTo(-8, -7 - Math.sin(t * 5) * 2); g.moveTo(5, -11); g.lineTo(8, -14 - Math.sin(t * 5 + 1) * 2); g.stroke();
  g.strokeStyle = '#f1c7a3'; g.lineWidth = 1.8; g.stroke();
  // Bananenkopf
  g.fillStyle = '#f6dc3a'; g.strokeStyle = OL; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-0.5, -28); g.bezierCurveTo(-8, -25, -7.5, -14, 0.5, -9); g.bezierCurveTo(6, -14, 6, -24, 1.5, -28.5); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = OL; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0.5, -28); g.quadraticCurveTo(1, -32, 3.5, -33); g.stroke(); g.strokeStyle = '#7aa83a'; g.lineWidth = 1.4; g.stroke();
  g.fillStyle = '#fff'; g.strokeStyle = OL; g.lineWidth = 0.9; for (const [x, r] of [[-1.6, 2.1], [2.4, 2.4]]) { g.beginPath(); g.arc(x, -21, r, 0, TAU); g.fill(); g.stroke(); }
  g.fillStyle = '#111'; g.beginPath(); g.arc(-1.1, -21, 1, 0, TAU); g.arc(3, -21, 1.1, 0, TAU); g.fill();
  g.strokeStyle = OL; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-3.5, -24.5); g.lineTo(4.5, -25); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-2.5, -17); g.quadraticCurveTo(1, -14, 4, -17.2); g.closePath(); g.fill(); g.lineWidth = 0.9; g.stroke();
  g.restore();
}
function petManu(g, t, f) { g.save(); g.translate(0, -30 + Math.sin(t * 3.5) * 3); g.scale(0.62, 0.62); drawManuFig(g, { t, face: f }); g.restore(); }

const PETS = {
  manubegleiter: { name: 'Manu die Mücke', rar: 4, fly: true, cs: 2.4, desc: 'Summt um dich herum und kichert, wenn du triffst.', boss: 3, draw: petManu },
  minimax: { name: 'Mini-Max', rar: 4, cs: 2.9, desc: 'Ein kleiner Bananen-Brecher. Will auch kuscheln.', boss: 12, draw: petMiniMax },
  russ: { name: 'Ruß die Grubenkatze', rar: 3, cs: 3.6, cx: 12, desc: 'Kleine Minenkatze mit Mini-Helm und Lampe. Schnurrt bei Truhen.', price: { gems: 560, runes: 5 }, draw: petCat },
};
const PET_ORDER = ['russ', 'manubegleiter', 'minimax'];
const PET_SOON = 3; // Platz für neue Begleiter
// Mini-Max als neuer Meilenstein beim Boss (12. Sieg); Manu ist jetzt ein Begleiter
{ const m = BX_TRACK.find(x => x.id === 'manubegleiter'); if (m) { m.k = 'pet'; m.name = 'Manu (Begleiter)'; }
  if (!BX_TRACK.find(x => x.id === 'minimax')) BX_TRACK.push({ n: 12, k: 'pet', id: 'minimax', name: 'Mini-Max (Begleiter)' }); }
function petOwned(id) { return save.pets.includes(id); }
function petGive(id) { if (!petOwned(id)) save.pets.push(id); }

/* --- Zeichnen am Zwerg: im Lager daneben, im Kampf folgt der Begleiter --- */
let PET_SHOW = false, PET_FORCE = undefined;
function petDrawAt(g, id, x, y, sc, face, t, mv) { const P = PETS[id]; if (!P) return; g.save(); g.translate(x, y); g.scale(sc, sc); g.lineJoin = 'round'; g.lineCap = 'round'; try { P.draw(g, t, face, mv); } catch (e) { } g.restore(); }
{
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o, st) {
    const id = PET_FORCE !== undefined ? PET_FORCE : (PET_SHOW && o && o.id === save.outfit ? save.petOn : null);
    if (!id || !PETS[id]) return _dd(g, x, y, face, sc, o, st);
    const t = (st && st.t) || time, px = x + face * 27 * sc, py = y + 5 * sc;
    _dd(g, x, y, face, sc, o, st);
    petDrawAt(g, id, px, py, sc * 1.1 * (PETS[id].menuSc || 1), face, t, false);
  };
  const _hh = drawHomeHero;
  drawHomeHero = function () { PET_SHOW = true; try { _hh(); } finally { PET_SHOW = false; } };
  // Im Kampf: eigener Begleiter, der hinterherläuft bzw. -fliegt
  const PF = { x: 0, y: 0, face: 1, t: 0, init: false, mv: false };
  const _dp = drawPlayer;
  drawPlayer = function () {
    const id = save.petOn, P = id && PETS[id];
    if (P && state !== 'menu') {
      if (!PF.init || Math.hypot(PF.x - p.x, PF.y - p.y) > 400) { PF.x = p.x - 30; PF.y = p.y; PF.init = true; }
      const tx = p.x - p.face * 30, ty = p.y + 4, dx = tx - PF.x, dy = ty - PF.y, d = Math.hypot(dx, dy);
      const k = Math.min(1, (P.fly ? 4 : 6) * (1 / 60)); PF.mv = d > 6;
      if (d > 4) { PF.x += dx * k; PF.y += dy * k; if (Math.abs(dx) > 2) PF.face = dx > 0 ? 1 : -1; }
      if (Math.abs(p.x - PF.x) < 10 && !PF.mv) PF.face = p.face;
      const behind = PF.y < p.y;
      if (behind) petDrawAt(ctx, id, PF.x, PF.y, 1.4, PF.face, time, PF.mv);
      _dp();
      if (!behind) petDrawAt(ctx, id, PF.x, PF.y, 1.4, PF.face, time, PF.mv);
      return;
    }
    PF.init = false;
    _dp();
  };
}

/* --- Garderobe: Unter-Tabs Outfits · Skins · Begleiter --- */
if (!save.wardTab) save.wardTab = 'outfits';
function petCard(id) {
  const P = PETS[id], own = petOwned(id), on = save.petOn === id, col = RARITY[P.rar].col;
  let act;
  if (own) act = `<button class="btn ${on ? '' : 'green'}" data-pet="${id}">${on ? 'Ablegen' : 'Mitnehmen'}</button>`;
  else if (P.boss) act = `<span class="small dq petDq" data-petboss="1">{skull} Boss-Belohnung: Max (${P.boss}. Sieg)</span>`;
  else { const can = save.gems >= P.price.gems && save.runes >= (P.price.runes || 0); act = `<button class="btn blue" data-buypet="${id}" ${can ? '' : 'disabled'}>{gem} ${fmt(P.price.gems)}${P.price.runes ? ` · {rune} ${P.price.runes}` : ''}</button>`; }
  return `<div class="ocard petCard r${P.rar}${on ? ' eq' : ''}${own ? '' : ' notown'}" style="--rc:${col}"><span class="orar" style="color:${col}">${RARITY[P.rar].name}</span><canvas class="petv" width="120" height="120" data-p="${id}"></canvas><b style="color:${col}">${P.name}</b><span class="small">${P.desc}</span>${act}</div>`;
}
function petPaint(root) {
  (root || document).querySelectorAll('canvas.petv').forEach(c => {
    if (typeof cvVisible === 'function' && c._vis !== undefined && !cvVisible(c)) return; if (typeof cvVisible === 'function') cvVisible(c);
    const g = c.getContext('2d'), id = c.dataset.p, P = PETS[id]; if (!P) return;
    g.clearRect(0, 0, c.width, c.height);
    const s = c.width / 120; g.save(); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(c.width / 2, c.height * 0.8, 30 * s, 7 * s, 0, 0, TAU); g.fill(); g.restore();
    petDrawAt(g, id, c.width / 2 - (P.cx || 0) * s, c.height * (P.fly ? 0.95 : 0.8), (P.cs || (P.fly ? 3 : 3.8)) * s, 1, time, Math.sin(time * 0.7) > 0.3);
  });
}
setInterval(() => { if (state === 'menu' && (curTab === 'wardrobe' || curTab === 'boss')) petPaint($('pageBody')); }, 70);
{
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw();
    $('pageTitle').innerHTML = rich('{helmet} Garderobe');
    const pb = $('pageBody'), kids = [...pb.children];
    const cos = pb.querySelector('.cosGrid'), cosSec = cos ? cos.parentElement : null;
    const gOut = document.createElement('div'), gSkin = document.createElement('div'), gPet = document.createElement('div');
    gOut.className = 'wGroup'; gSkin.className = 'wGroup'; gPet.className = 'wGroup';
    for (const k of kids) (k === cosSec ? gSkin : gOut).appendChild(k);
    const nPet = PET_ORDER.filter(petOwned).length;
    gPet.innerHTML = rich(`<div class="hint center">Begleiter laufen oder fliegen im Kampf hinter dir her und stehen im Lager neben dir. Du kannst einen Begleiter zusätzlich zu Outfit und Skin mitnehmen – jeder Begleiter hat eine eigene Fähigkeit, die dich im Kampf stärkt.</div>
      <div class="petHave">{star} ${nPet} / ${PET_ORDER.length} Begleiter gesammelt</div>
      <div class="ogrid petGrid">${PET_ORDER.map(petCard).join('')}${'<div class="ocard petCard petSoon"><b class="petQ">?</b><span class="small">Neuer Begleiter – bald</span></div>'.repeat(PET_SOON)}</div>`);
    const nSkin = cos ? cos.querySelectorAll('.cosCard:not(.miss)').length : 0;
    const tabs = document.createElement('div'); tabs.className = 'seg wTabs';
    tabs.innerHTML = rich(`<button data-wt="outfits">{helmet} Outfits</button><button data-wt="skins">{star} Skins${nSkin ? ` <small>${nSkin}</small>` : ''}</button><button data-wt="pets">{paw} Begleiter${nPet ? ` <small>${nPet}</small>` : ''}</button>`);
    pb.append(tabs, gOut, gSkin, gPet);
    const show = () => { const w = save.wardTab; gOut.style.display = w === 'outfits' ? '' : 'none'; gSkin.style.display = w === 'skins' ? '' : 'none'; gPet.style.display = w === 'pets' ? '' : 'none'; tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.wt === w)); if (w === 'skins' && typeof gmPaintCosm === 'function') gmPaintCosm(gSkin); if (w === 'pets') petPaint(gPet); };
    tabs.querySelectorAll('button').forEach(b => b.onclick = () => { save.wardTab = b.dataset.wt; persist(); sfx('click'); show(); pb.scrollTop = 0; });
    if (!cosSec) tabs.querySelector('[data-wt="skins"]').style.display = 'none';
    gPet.querySelectorAll('[data-pet]').forEach(b => b.onclick = () => { const id = b.dataset.pet; save.petOn = save.petOn === id ? null : id; persist(); sfx('buy'); updateMenu(); renderPage(); });
    gPet.querySelectorAll('[data-buypet]').forEach(b => b.onclick = () => {
      const id = b.dataset.buypet, P = PETS[id]; if (!P || petOwned(id) || save.gems < P.price.gems || save.runes < (P.price.runes || 0)) return;
      save.gems -= P.price.gems; save.runes -= P.price.runes || 0; petGive(id); save.petOn = id; persist(); sfx('loot'); updateMenu(); renderPage();
      if (typeof toast === 'function') toast(`{paw} ${P.name} begleitet dich jetzt!`);
    });
    gPet.querySelectorAll('[data-petboss]').forEach(b => b.onclick = () => setTab('boss'));
    if (typeof fixIcons === 'function') fixIcons(pb);
    show();
  };
}
/* Cheat „Alles maxen“: auch alle Begleiter */
if (typeof cheatMaxAll === 'function') { const _cm = cheatMaxAll; cheatMaxAll = function () { const r = _cm.apply(this, arguments); for (const id of PET_ORDER) petGive(id); persist(); return r; }; }
