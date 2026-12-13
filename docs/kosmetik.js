'use strict';
/* ================= 6.5 · Paket F: Kosmetik in getrennten Slots =================
   Skin (Kuku/Atze – ersetzt das Aussehen) · Aura · Rücken · Kopf. Alles ist frei kombinierbar,
   auch mit den persönlichen Skins (z. B. Svea mit Midgard-Reif und Rabenschwingen).
   Neue Teile (Hüte, Flügel, Rucksack, Auren) gibt es selten aus Truhen. */
const KS_SLOTS = [['skin', 'Skin', '{star}'], ['aura', 'Aura', '{bolt}'], ['back', 'Rücken', '{shield}'], ['head', 'Kopf', '{crown}']];
const KS_SLOT = { schlangenreif: 'aura', trugschatten: 'aura', runenkreis: 'aura', lichtfunken: 'aura', flammenaura: 'aura', farbspritzer: 'aura', herzensglanz: 'aura',
  rabenschwingen: 'back', kriegsbanner: 'back', falkenmantel: 'back', sonnenkranz: 'head', bananenkostuem: 'head' };
let KS_FORCE, KS_HIDEHELM = false;
const ksGlow = (g, x, y, r, col, a = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.drawImage(glowSpr(col), x - r, y - r, r * 2, r * 2); g.restore(); };
const ksLin = (g, y0, y1, a, b) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
const ksFx = () => typeof GFX === 'undefined' || GFX.particles !== 0;
/* Neue Teile – Kopfteile werden am Scheitel verankert (0,0 = Oberkante des Kopfes) */
const KSX = {
  federhut: { slot: 'head', anchor: true, rar: 2, name: 'Wanderhut', desc: 'Breiter Filzhut mit roter Feder',
    front(g, t) {
      g.beginPath(); g.ellipse(0, 3.6, 15.5, 3.6, -0.04, 0, TAU); fs(g, ksLin(g, 0, 7, '#8a5a32', '#5a3418'), OL);
      g.beginPath(); g.moveTo(-9, 3); g.quadraticCurveTo(-9.6, -6, -5, -8.6); g.quadraticCurveTo(0, -10.4, 5.4, -8.8); g.quadraticCurveTo(9.8, -6, 9.2, 3); g.closePath(); fs(g, ksLin(g, -10, 3, '#a06a3a', '#6a4220'), OL);
      g.beginPath(); g.moveTo(-9.2, 0.4); g.quadraticCurveTo(0, -1.6, 9.3, 0.4); g.lineTo(9.2, 2.8); g.quadraticCurveTo(0, 1, -9, 2.8); g.closePath(); g.lineWidth = 1; fs(g, '#3a2010', OL);
      const w = Math.sin(t * 3) * 0.08; g.save(); g.translate(-6, -1); g.rotate(-0.5 + w);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4, -8, -3, -17); g.quadraticCurveTo(2, -9, 0, 0); g.closePath(); g.lineWidth = 1; fs(g, ksLin(g, -17, 0, '#ff6a4a', '#b01e1e'), OL);
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-0.4, -1); g.quadraticCurveTo(-2.4, -8, -2.8, -15); g.stroke(); g.restore();
      g.fillStyle = 'rgba(255,255,255,.18)'; ell(g, -3, -6, 3, 1.2); } },
  pilzkappe: { slot: 'head', anchor: true, rar: 3, name: 'Fliegenpilz-Kappe', desc: 'Rote Pilzkappe mit weißen Tupfen – wippt beim Laufen',
    front(g, t) { const b = Math.sin(t * 4) * 0.5; g.save(); g.translate(0, b * 0.4);
      g.beginPath(); g.ellipse(0, 4.4, 13.5, 2.6, 0, 0, TAU); fs(g, '#f4e6c8', OL);
      g.strokeStyle = 'rgba(150,110,60,.5)'; g.lineWidth = 0.5; for (let i = -10; i <= 10; i += 2.5) ln(g, i * 0.5, 4.4, i, 5.8);
      g.beginPath(); g.moveTo(-14, 4); g.bezierCurveTo(-14, -11, 14, -11, 14, 4); g.quadraticCurveTo(0, 1.4, -14, 4); g.closePath(); fs(g, ksLin(g, -9, 4, '#ff5a4a', '#b81e1a'), OL);
      g.fillStyle = '#fff8ee'; for (const [x, y, r] of [[-7, -2, 2], [1, -5.4, 2.4], [8, -1.4, 1.8], [-2, 0.6, 1.3], [4.6, 1.2, 1.1], [-10.4, 1.6, 1]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.3)'; ell(g, -4, -5, 4, 1.4); g.restore(); } },
  hoernerreif: { slot: 'head', anchor: true, rar: 2, name: 'Hörnerreif', desc: 'Ein Stirnreif mit zwei geschwungenen Hörnern',
    front(g, t) {
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 6, 3); g.quadraticCurveTo(s * 15, 0, s * 15.5, -11); g.quadraticCurveTo(s * 12, -3, s * 3, 0); g.closePath(); g.lineWidth = 1.2; fs(g, ksLin(g, -11, 3, '#fff6e0', '#c8a878'), OL);
        g.strokeStyle = 'rgba(120,90,50,.45)'; g.lineWidth = 0.6; for (const k of [0.35, 0.6]) { g.beginPath(); g.moveTo(s * (6 + 8 * k), 2 - 6 * k); g.lineTo(s * (4 + 8 * k), -1 - 6 * k); g.stroke(); } }
      g.beginPath(); g.moveTo(-10.4, 5); g.quadraticCurveTo(0, -1.2, 10.4, 5); g.strokeStyle = OL; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#c9a24a'; g.lineWidth = 1.8; g.stroke();
      g.fillStyle = '#d03a3a'; circ(g, 0, 1.9, 1.2); } },
  runenkrone: { slot: 'head', anchor: true, keepHelm: true, rar: 4, name: 'Schwebende Runenkrone', desc: 'Ein Ring aus Runenlicht kreist über deinem Kopf',
    back(g, t) { this.ring(g, t, false); }, front(g, t) { this.ring(g, t, true); },
    ring(g, t, front) { const y = -7 + Math.sin(t * 2) * 1.2;
      g.save(); g.globalCompositeOperation = 'lighter';
      g.strokeStyle = `rgba(120,230,255,${front ? 0.9 : 0.45})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, y, 12, 3.2, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); g.stroke();
      for (let i = 0; i < 6; i++) { const a = t * 1.4 + i * TAU / 6, s = Math.sin(a); if ((s >= 0) !== front) continue; const x = Math.cos(a) * 12, yy = y + s * 3.2;
        g.strokeStyle = '#bff8ff'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, yy - 2.4); g.lineTo(x, yy + 2.4); g.moveTo(x, yy - 1.2); g.lineTo(x + (i % 2 ? 1.6 : -1.6), yy - 2.6); g.moveTo(x, yy + 0.4); g.lineTo(x + (i % 2 ? -1.6 : 1.6), yy - 1); g.stroke();
        ksGlow(g, x, yy, 4, '#6ae0ff', 0.7); }
      if (front) ksGlow(g, 0, y, 16, '#6ae0ff', 0.25 + Math.sin(t * 3) * 0.08);
      g.restore(); } },
  feenfluegel: { slot: 'back', rar: 3, name: 'Libellenflügel', desc: 'Schillernde, durchscheinende Flügel – flattern unermüdlich',
    back(g, t) { const fl = Math.sin(t * 18) * 0.22;
      for (const [a, L, w, k] of [[-1.0, 28, 7, 1], [-0.45, 25, 6.2, 0.85], [0.15, 20, 5.2, 0.7], [0.6, 16, 4.4, 0.6]]) { g.save(); g.translate(-6, -5); g.rotate(Math.PI + a + fl * k); g.scale(1, 1 - Math.abs(fl) * 0.6);
        const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(150,255,230,.9)'); gr.addColorStop(0.5, `hsla(${(t * 60) % 360},90%,72%,.7)`); gr.addColorStop(1, 'rgba(170,200,255,.55)');
        g.beginPath(); g.ellipse(L / 2, 0, L / 2, w, 0, 0, TAU); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(40,60,80,.7)'; g.lineWidth = 0.7; g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(1, 0); g.lineTo(L - 2, 0); for (let i = 1; i < 4; i++) { g.moveTo(L * i / 4, 0); g.lineTo(L * i / 4 + 2, -w * 0.8); g.moveTo(L * i / 4, 0); g.lineTo(L * i / 4 + 2, w * 0.8); } g.stroke(); g.restore(); }
      if (ksFx()) ksGlow(g, -20, -12, 14, '#9affe8', 0.3); } },
  grubenrucksack: { slot: 'back', rar: 2, name: 'Grubenrucksack', desc: 'Prall gepackt – mit Schlafrolle, Spitzhacke und Laterne',
    back(g, t) {
      g.save(); g.translate(-15, -1); g.scale(1.25, 1.25); g.rotate(-0.12);
      g.save(); g.translate(1, -10); g.rotate(-0.5); rr(g, -0.8, -9, 1.8, 16, 0.6); fs(g, '#8a5a2a', OL); g.beginPath(); g.moveTo(-6, -9); g.quadraticCurveTo(1, -12, 7, -8); g.lineTo(6.4, -6.6); g.quadraticCurveTo(1, -9.6, -5.6, -7.6); g.closePath(); g.lineWidth = 1; fs(g, '#c8ccd2', OL); g.restore();
      rr(g, -5.5, -8, 11, 15, 3); fs(g, ksLin(g, -8, 7, '#a07040', '#6a4422'), OL);
      rr(g, -5.8, -8.6, 11.6, 5.4, 2.4); fs(g, '#7a5030', OL); g.fillStyle = '#d8b04a'; circ(g, 0, -3.6, 0.9);
      g.beginPath(); g.ellipse(0, -10.4, 6.6, 2.4, 0, 0, TAU); fs(g, '#3a6a9a', OL); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.6; for (const x of [-3, 0, 3]) ln(g, x, -12.4, x, -8.6);
      const sw = Math.sin(t * 3) * 0.25; g.save(); g.translate(-4, 6); g.rotate(sw); g.strokeStyle = OL; g.lineWidth = 0.9; ln(g, 0, 0, 0, 3);
      rr(g, -2.2, 3, 4.4, 5, 1); fs(g, '#4a4a52', OL); g.fillStyle = '#ffd86a'; rr(g, -1.4, 4, 2.8, 3, 0.8); g.fill(); ksGlow(g, 0, 5.5, 8, '#ffb84a', 0.6 + Math.sin(t * 9) * 0.1); g.restore();
      g.restore(); } },
  sternenumhang: { slot: 'back', rar: 4, name: 'Sternenumhang', desc: 'Ein Umhang aus Nachthimmel – die Sterne darin funkeln',
    back(g, t) { const w = Math.sin(t * 4) * 1.6;
      const P = () => { g.beginPath(); g.moveTo(-8, -7); g.lineTo(6, -7); g.quadraticCurveTo(5, 8, 3, 18); g.quadraticCurveTo(-8, 20.4 + w * 0.4, -23 - w, 15 + w * 0.6); g.quadraticCurveTo(-21, 1, -8, -7); g.closePath(); };
      P(); fs(g, ksLin(g, -6, 17, '#2a2a6a', '#0a0a24'), OL);
      g.save(); P(); g.clip(); for (let i = 0; i < 12; i++) { const x = -21 + ((i * 37) % 22), y = -3 + ((i * 53) % 20), tw = 0.5 + Math.sin(t * 3 + i * 1.7) * 0.5; g.fillStyle = `rgba(255,255,230,${0.35 + tw * 0.6})`; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? 0.35 : 1 + tw * 0.6; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } g.restore();
      g.strokeStyle = '#e8c860'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(3, 18); g.quadraticCurveTo(-8, 20.4 + w * 0.4, -23 - w, 15 + w * 0.6); g.stroke(); } },
  gluehwuermchen: { slot: 'aura', rar: 2, name: 'Glühwürmchen', desc: 'Kleine Lichter tanzen um dich herum',
    back(g, t) { this.fly(g, t, false); }, front(g, t) { this.fly(g, t, true); },
    fly(g, t, front) { if (!ksFx()) return; for (let i = 0; i < 6; i++) { const a = t * (0.7 + i * 0.07) + i * 1.05, s = Math.sin(a); if ((s >= 0) !== front) continue;
      const x = Math.cos(a) * (15 + Math.sin(t * 2 + i) * 3), y = -6 + Math.sin(t * 1.3 + i * 2) * 10 + s * 4, b = 0.55 + Math.sin(t * 6 + i * 3) * 0.45;
      ksGlow(g, x, y, 5, '#d8ff6a', b); g.fillStyle = `rgba(250,255,200,${b})`; circ(g, x, y, 0.9); } } },
  schneegestoeber: { slot: 'aura', rar: 3, name: 'Schneegestöber', desc: 'Ein eisiger Wirbel aus Schneeflocken',
    back(g, t) { this.snow(g, t, false); }, front(g, t) { this.snow(g, t, true); },
    snow(g, t, front) { if (!ksFx()) return; for (let i = 0; i < 9; i++) { const ph = (t * 0.35 + i / 9) % 1, a = ph * TAU * 1.5 + i, s = Math.sin(a); if ((s >= 0) !== front) continue;
      const x = Math.cos(a) * (17 - ph * 4), y = 14 - ph * 40, r = 1.2 + (i % 3) * 0.5; g.save(); g.globalAlpha = Math.sin(ph * Math.PI); g.translate(x, y); g.rotate(t + i);
      g.strokeStyle = '#eaf8ff'; g.lineWidth = 0.55; for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); ln(g, -r, 0, r, 0); } g.restore(); }
      if (front) ksGlow(g, 0, -4, 22, '#bfefff', 0.12); } },
};
function ksItem(id) { return KSX[id] || (typeof COSM !== 'undefined' && COSM[id] && KS_SLOT[id] ? COSM[id] : null); }
function ksSlotOf(id) { return KSX[id] ? KSX[id].slot : KS_SLOT[id] || null; }
function ksS() {
  const s = save.cosmSlots || (save.cosmSlots = { aura: null, back: null, head: null });
  // Umzug: früher teilte sich alles den einen Skin-Platz
  if (save.cosmOn && ksSlotOf(save.cosmOn)) { s[ksSlotOf(save.cosmOn)] = save.cosmOn; save.cosmOn = null; }
  for (const k of ['aura', 'back', 'head']) if (s[k] && (!ksItem(s[k]) || !save.cosm.includes(s[k]))) s[k] = null;
  return s;
}
function ksIsOn(id) { const sl = ksSlotOf(id); return sl ? ksS()[sl] === id : save.cosmOn === id; }
function ksToggle(id, force) {
  const sl = ksSlotOf(id); if (!sl) return; const S = ksS();
  S[sl] = force ? id : S[sl] === id ? null : id; persist(); sfx('buy'); if (typeof updateMenu === 'function') updateMenu();
}
function ksHeadY(o, keep) {
  if (keep && !(o && o.fem) && !(typeof svActive === 'function' && svActive(o)) && !(typeof ttActive === 'function' && ttActive(o))) return -27;
  if (typeof svActive === 'function' && svActive(o)) return -24.5;
  if (typeof ttActive === 'function' && ttActive(o)) return -23;
  if (o && o.fem) return -24;
  return -19.5;
}
function ksSource(id) {
  if (KSX[id]) return '{chest} Seltener Fund aus Truhen';
  const C = COSM[id]; if (!C) return '';
  if (C.boss) return '{skull} Belohnung vom Max-Boss';
  return typeof MACH !== 'undefined' && MACH[C.m] ? `{slot} ${MACH[C.m].god}-Truhe im Glücksspiel` : '';
}
ksS();
/* ---------- Zeichnen: äußerste Ebene, damit Teile auch über Kuku/Atze passen ---------- */
{
  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o, st) {
    let ids;
    if (KS_FORCE !== undefined) ids = KS_FORCE ? [KS_FORCE] : [];
    else if (typeof COSM_FORCE !== 'undefined' && COSM_FORCE !== undefined) ids = [];
    else if (o && o.id === save.outfit) { const S = ksS(); ids = [S.back, S.aura, S.body, S.head].filter(Boolean); }
    else ids = [];
    if (!ids.length) return _dd(g, x, y, face, sc, o, st);
    const s = st || {}, t = s.t || time;
    const items = ids.map(id => [id, ksItem(id)]).filter(e => e[1]);
    const layer = (I, f) => { if (!f) return; g.save(); g.translate(x, y); g.scale(face * sc, sc); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.3; if (I.anchor) g.translate(0, ksHeadY(o, I.keepHelm)); try { f.call(I, g, t); } catch (e) { } g.restore(); };
    for (const [, I] of items) layer(I, I.back);
    for (const [, I] of items) if (I.clones) for (const k of [-1, 1]) { g.save(); g.globalAlpha *= 0.28 + Math.sin(t * 3 + k) * 0.06; _dd(g, x + k * (11 + Math.sin(t * 2.4 + k) * 2) * sc, y - sc, face, sc, o, Object.assign({}, s, { t: t - 0.15 })); g.restore(); }
    const hide = items.some(([id, I]) => ksSlotOf(id) === 'head' && !I.keepHelm);
    const was = KS_HIDEHELM; KS_HIDEHELM = hide;
    try { _dd(g, x, y, face, sc, o, st); } finally { KS_HIDEHELM = was; }
    for (const [, I] of items) layer(I, I.front);
  };
  const _dh = drawHelmet;
  drawHelmet = function () { if (KS_HIDEHELM) return; return _dh.apply(this, arguments); };
}
/* ---------- Andere Knöpfe (Glücksspiel, Gewinn-Fenster, Boss-Seite) legen in den passenden Slot ---------- */
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-cos],[data-wearc],[data-bxc]'); if (!b) return;
  const id = b.dataset.cos || b.dataset.wearc || b.dataset.bxc; if (!ksSlotOf(id)) return;
  ev.stopPropagation(); ev.preventDefault();
  if (b.dataset.wearc) { ksToggle(id, true); b.textContent = 'Angelegt'; b.disabled = true; return; }
  ksToggle(id); renderPage();
}, true);
function ksFixButtons(root) {
  (root || document).querySelectorAll('[data-cos],[data-bxc]').forEach(b => { const id = b.dataset.cos || b.dataset.bxc; if (!ksSlotOf(id)) return; const on = ksIsOn(id);
    b.textContent = on ? 'Ablegen' : 'Anlegen'; b.classList.toggle('green', !on); const c = b.closest('.cosCard,.soCard'); if (c) c.classList.toggle('eq', on); });
}
{ const _rp = renderPage; renderPage = function () { const r = _rp.apply(this, arguments); try { if (typeof curTab !== 'undefined' && curTab !== 'wardrobe') ksFixButtons($('pageBody')); } catch (e) { } return r; }; }

/* ---------- Garderobe → Skins: „Dein Look“ + Slot-Reiter ---------- */
if (!save.ksTab) save.ksTab = 'aura';
function ksCard(id) {
  const I = ksItem(id), own = save.cosm.includes(id), on = own && ksIsOn(id), col = RARITY[I.rar].col;
  return `<div class="ocard cosCard ksCard${on ? ' eq' : ''}${own ? '' : ' miss'}" style="--rc:${col}"><span class="orar" style="color:${col}">${RARITY[I.rar].name}</span><canvas class="ksv" width="120" height="120" data-k="${id}"></canvas><b style="color:${col}">${I.name}</b><span class="small">${I.desc}</span>
    ${own ? `<button class="btn ${on ? '' : 'green'}" data-ks="${id}">${on ? 'Ablegen' : 'Anlegen'}</button>` : `<span class="small dq">${ksSource(id)}</span>`}</div>`;
}
function ksAll(slot) { return [...Object.keys(COSM).filter(id => KS_SLOT[id] === slot), ...Object.keys(KSX).filter(id => KSX[id].slot === slot)].sort((a, b) => save.cosm.includes(b) - save.cosm.includes(a) || ksItem(a).rar - ksItem(b).rar); }
function ksPaint(root) {
  (root || document).querySelectorAll('canvas.ksv,canvas.ksLookC').forEach(c => {
    if (typeof cvVisible === 'function' && c._vis !== undefined && !cvVisible(c)) return; if (typeof cvVisible === 'function') cvVisible(c);
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); const eq = equippedItem(), look = c.classList.contains('ksLookC');
    if (!look) KS_FORCE = c.dataset.k;
    try { drawDwarf(g, c.width / 2, c.height * (look ? 0.7 : 0.68), 1, c.width / (look ? 52 : 62), outfitObj(), { t: time, weapon: eq.type, metal: RARITY[eq.rar].metal }); } catch (e) { }
    KS_FORCE = undefined;
  });
}
setInterval(() => { if (state === 'menu' && curTab === 'wardrobe' && save.wardTab === 'skins') ksPaint($('pageBody')); }, 70);
{
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw();
    const pb = $('pageBody'), cos = pb.querySelector('.cosGrid'); if (!cos) return;
    const sec = cos.closest('.wGroup') || cos.parentElement;
    const skinCards = [...cos.querySelectorAll('.svCard, .ttCard, .cosCard')].filter(c => { if (c.classList.contains('ttCard') || c.classList.contains('svCard')) return true; const cv = c.querySelector('canvas[data-c]'); return cv && !ksSlotOf(cv.dataset.c); });
    const S = ksS(), cur = save.ksTab;
    const nm = sl => { if (sl === 'skin') { const id = save.cosmOn; return id === 'sternauge' ? 'Svea Sternauge' : id && typeof TT !== 'undefined' && id === TT_ID ? TT.name : id ? id : ''; } return S[sl] ? ksItem(S[sl]).name : ''; };
    sec.innerHTML = rich(`<div class="ksLook"><canvas class="ksLookC" width="170" height="170"></canvas><div class="ksSlots">${KS_SLOTS.map(([k, n, ic]) => { const v = nm(k);
        return `<div class="ksSlot${cur === k ? ' on' : ''}" data-kt="${k}"><span class="ksIc">${ic}</span><span class="ksN"><b>${n}</b><span class="small">${v || 'leer'}</span></span>${v && k !== 'skin' ? `<button class="btn mini" data-ksoff="${k}">✕</button>` : ''}</div>`; }).join('')}</div></div>
      <div class="hint center small">Alles frei kombinierbar – auch mit den persönlichen Skins. Kopfteile ersetzen den Helm.</div>
      <div class="ogrid cosGrid ksGrid"></div>`);
    const grid = sec.querySelector('.ksGrid');
    if (cur === 'skin') { if (skinCards.length) skinCards.forEach(c => grid.appendChild(c)); else grid.innerHTML = '<div class="hint center">Persönliche Skins erscheinen hier, sobald du einen besitzt.</div>'; }
    else grid.innerHTML = rich(ksAll(cur).map(ksCard).join(''));
    sec.querySelectorAll('[data-kt]').forEach(el => el.onclick = e => { if (e.target.closest('[data-ksoff]')) return; save.ksTab = el.dataset.kt; persist(); sfx('click'); renderPage(); });
    sec.querySelectorAll('[data-ksoff]').forEach(b => b.onclick = () => { ksS()[b.dataset.ksoff] = null; persist(); sfx('click'); updateMenu(); renderPage(); });
    sec.querySelectorAll('[data-ks]').forEach(b => b.onclick = () => { ksToggle(b.dataset.ks); renderPage(); });
    if (typeof fixIcons === 'function') fixIcons(sec);
    ksPaint(sec); if (typeof gmPaintCosm === 'function') gmPaintCosm(sec);
  };
}
/* ---------- Truhen-Funde: neue Teile (selten, nur was du noch nicht hast) ---------- */
function ksRollChestCosm(tier) {
  const miss = Object.keys(KSX).filter(id => !save.cosm.includes(id)); if (!miss.length) return null;
  const ch = 0.006 + tier * 0.004; if (Math.random() > ch) return null;
  const w = miss.map(id => [id, [10, 10, 6, 3, 1][KSX[id].rar]]), tot = w.reduce((a, b) => a + b[1], 0); let r = Math.random() * tot;
  for (const [id, v] of w) { r -= v; if (r <= 0) return id; } return miss[0];
}
{
  const _rc = rollChest;
  rollChest = function (id) {
    const out = _rc.apply(this, arguments); const D = chestDef(id);
    if (!D.reel) { const k = ksRollChestCosm(D.chapter ? 3 : D.tier || 0); if (k && !out.some(l => l.k === 'kosm' && l.id === k)) out.push({ k: 'kosm', id: k }); }
    return out;
  };
  const _al = applyLoot;
  applyLoot = function (list) {
    for (const l of list) if (l.k === 'kosm' && !save.cosm.includes(l.id)) { save.cosm.push(l.id); if (KSX[l.id].rar >= 3 && typeof celebrate === 'function') try { celebrate({ kind: 'kosm', id: l.id, rar: KSX[l.id].rar }); } catch (e) { } }
    return _al.apply(this, arguments);
  };
  const _lc = lootCard;
  lootCard = function (l, i) {
    if (l.k !== 'kosm') return _lc.apply(this, arguments);
    const I = KSX[l.id];
    return `<div class="loot r${I.rar} ksLoot" style="animation-delay:${0.55 + (i || 0) * 0.12}s"><canvas class="ksv" width="64" height="64" data-k="${l.id}"></canvas><b>${I.name}</b><span class="small">Neues ${KS_SLOTS.find(s => s[0] === I.slot)[1]}-Teil!</span></div>`;
  };
  if (typeof blessShow === 'function') { const _bs = blessShow; blessShow = function (E) { if (E && E.kind === 'kosm') { toast(`{star} Neues Kosmetik-Teil: ${KSX[E.id].name}!`); sfx('level'); blessOn = false; setTimeout(blessPump, 300); return; } return _bs.apply(this, arguments); }; }
  const _sl = showLootPanel;
  showLootPanel = function () { const r = _sl.apply(this, arguments); setTimeout(() => ksPaint($('panelBody')), 30); return r; };
}
