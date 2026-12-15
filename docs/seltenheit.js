'use strict';
/* ===== Tiefenzwerg 8.5 – eigene Seltenheiten „Divine“ und „Schatten“ =====
   Spielmechanisch bleiben die Gegenstände mythisch (rar 4), nur Anzeige, Farbe und Rand ändern sich.
   Divine: Klingenkranz der Walküren – goldener, wandernder Lichtrand.
   Schatten: Schattenschwert, Schattenmantel, Schemen – lebendiger, wabernder Tintenrand. */
const RX = {
  div: { name: 'Divine', col: '#ffe066', col2: '#fff6c8', rgb: '255,224,102', cls: 'rxDiv' },
  sdw: { name: 'Schatten', col: '#b48cff', col2: '#2a1048', rgb: '180,140,255', cls: 'rxSdw' },
};
const RX_W = { klingenkranz: 'div', schattenklinge: 'sdw' }, RX_O = { schattenmantel: 'sdw' }, RX_P = { schemen: 'sdw' };
function rxOfKey(k) { const id = RX_W[k] || RX_O[k] || RX_P[k]; return id ? RX[id] : null; }
function rxOfItem(it) { return it ? rxOfKey(it.type) : null; }
const RX_CONT = '.peReveal,.eqPlate,.ocard,.loot,.wtile,.wrow,.armHero,.wdetail,.r67W,.tr67Row,.tr2Card,.soCard,.swChip,.forgeWin,.setLine,.setBox,.ctile,.row';
const RX_SEL = [].concat(Object.keys(RX_W).map(k => `canvas.wcv[data-wt="${k}"]`), Object.keys(RX_O).map(k => `canvas.ocv[data-o="${k}"]`),
  Object.keys(RX_P).map(k => `canvas.petv[data-p="${k}"]`)).join(',');
function rxText(c, R) {
  const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (/mythisch/i.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/MYTHISCH/g, R.name.toUpperCase()).replace(/Mythisch(e[rsn]?)?/g, R.name).replace(/mythisch(e[rsn]?)?/g, R.name);
  if (R === RX.div) { const w2 = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let m; while ((m = w2.nextNode())) if (m.nodeValue.includes('Allvater-Runen')) m.nodeValue = m.nodeValue.replace('Allvater-Runen', 'Walkürengold'); }
  c.querySelectorAll('[style*="color"]').forEach(e => { const s = e.getAttribute('style'); if (/#ff4a5a|255,\s*74,\s*90/i.test(s)) e.setAttribute('style', s.replace(/#ff4a5a/ig, R.col).replace(/rgb\(255,\s*74,\s*90\)/g, R.col)); });
}
function rxMark(el, R) {
  const c = el.closest(RX_CONT) || el.parentElement; if (!c) return;
  if (c.dataset.rx !== R.cls) { c.dataset.rx = R.cls; c.classList.add('rx', R.cls); c.style.setProperty('--rc', R.col); }
  rxText(c, R);
}
function rxScan() {
  if (!document.body) return;
  document.querySelectorAll(RX_SEL).forEach(el => { const R = rxOfKey(el.dataset.wt || el.dataset.o || el.dataset.p); if (R) rxMark(el, R); });
  document.querySelectorAll('.peReveal .peName').forEach(el => { const t = el.textContent; for (const k in RX_W) if (WTYPES[k] && t.includes(WTYPES[k].name)) rxMark(el, RX[RX_W[k]]); });
}
/* Waffenbilder: eigener Hintergrund statt der roten Mythisch-Aura */
function rxIcon(g, w, h, type, elem, t) {
  const R = rxOfKey(type); if (!R) return false;
  const s = w / 40;
  g.save(); g.translate(w / 2, h / 2);
  if (R === RX.div) {
    const gr = g.createRadialGradient(0, 0, 2, 0, 0, w / 2); gr.addColorStop(0, 'rgba(255,236,150,.75)'); gr.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h);
    g.save(); g.globalCompositeOperation = 'lighter'; g.rotate(t * 0.4);
    for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.fillStyle = `rgba(255,224,120,${0.16 + 0.1 * Math.sin(t * 2 + i)})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-w * 0.06, -w * 0.6); g.lineTo(w * 0.06, -w * 0.6); g.closePath(); g.fill(); }
    g.restore();
    if (typeof kkCircleSpr === 'function') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.rotate(-t * 0.3); const r = w * 0.42; g.drawImage(kkCircleSpr(), -r, -r, r * 2, r * 2); g.restore(); }
  } else {
    const gr = g.createRadialGradient(0, 0, 2, 0, 0, w / 2); gr.addColorStop(0, 'rgba(70,30,130,.85)'); gr.addColorStop(0.7, 'rgba(14,4,28,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h);
    for (let i = 0; i < 7; i++) { // Tintenschwaden
      const a = t * 0.5 + i * TAU / 7, r0 = w * 0.18, r1 = w * (0.42 + 0.05 * Math.sin(t * 1.7 + i));
      g.strokeStyle = `rgba(${i % 2 ? '10,2,20' : '120,80,220'},${i % 2 ? 0.8 : 0.45})`; g.lineWidth = w * (i % 2 ? 0.05 : 0.025); g.lineCap = 'round';
      g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.quadraticCurveTo(Math.cos(a + 0.6) * r1 * 0.8, Math.sin(a + 0.6) * r1 * 0.8, Math.cos(a + 0.9) * r1, Math.sin(a + 0.9) * r1); g.stroke();
    }
    for (let k = 0; k < 2; k++) { const a = t * 0.9 + k * Math.PI, x = Math.cos(a) * w * 0.33, y = Math.sin(a * 1.3) * h * 0.3; g.fillStyle = '#e8dcff'; g.beginPath(); g.ellipse(x, y, w * 0.018, w * 0.008, 0, 0, TAU); g.fill(); }
  }
  g.restore();
  g.save(); g.translate(w / 2, h / 2 + 2 * s); g.scale(s, s); g.rotate(0.5); drawWeaponShape(g, type, RARITY[4].metal, elem ? ELEM[elem].col : null); g.restore();
  return true;
}
function rxPaint(c) { if (!rxOfKey(c.dataset.wt)) return; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); rxIcon(g, c.width, c.height, c.dataset.wt, c.dataset.we || null, time); }
if (typeof drawWeaponIcon === 'function') {
  const _wi = drawWeaponIcon;
  drawWeaponIcon = function (g, w, h, type, rar, elem, t) { if (rxOfKey(type)) { try { if (rxIcon(g, w, h, type, elem, t || time)) return; } catch (err) { } } return _wi.apply(this, arguments); };
}
function rxPaintAll(onlyVisible) {
  document.querySelectorAll(Object.keys(RX_W).map(k => `canvas.wcv[data-wt="${k}"]`).join(',')).forEach(c => { if (onlyVisible && typeof cvVisible === 'function' && !cvVisible(c)) return; try { rxPaint(c); } catch (err) { } });
}
{
  const _pc = paintCanvases;
  paintCanvases = function (root) { const r = _pc.apply(this, arguments); try { rxScan(); } catch (err) { } return r; };
  let q = false;
  const mo = new MutationObserver(() => { if (q) return; q = true; requestAnimationFrame(() => { q = false; try { rxScan(); } catch (err) { } }); });
  const go = () => { mo.observe(document.body, { childList: true, subtree: true }); rxScan(); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  // Hinweise im Spiel: „(Mythisch)“ → eigene Seltenheit
  const _to = toast;
  toast = function (txt, col) {
    try { if (typeof txt === 'string' && /Mythisch/.test(txt)) for (const k in RX_W) if (WTYPES[k] && txt.includes(WTYPES[k].name)) { const R = RX[RX_W[k]]; txt = txt.replace(/Mythisch/g, R.name); col = R.col; } } catch (err) { }
    return _to.call(this, txt, col);
  };
}
/* Ein unsichtbarer SVG-Filter lässt den Tintenrand wabern */
{
  const add = () => {
    if (document.getElementById('rxSvg')) return;
    const d = document.createElement('div'); d.id = 'rxSvg'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML = `<svg width="0" height="0"><filter id="rxInkF" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="3" result="n"><animate attributeName="seed" values="1;2;3;4;5;6;7;8" dur="1.2s" repeatCount="indefinite" calcMode="discrete"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
    document.body.appendChild(d);
  };
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
}

/* Lager: schwebende Waffe mit eigener Farbe und Aura statt Mythisch-Rot */
function rxAura(g, t, r, R) {
  g.save(); g.globalCompositeOperation = 'lighter';
  if (R === RX.div) {
    g.rotate(t * 0.4); for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.fillStyle = `rgba(255,224,120,${0.14 + 0.08 * Math.sin(t * 2 + i)})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * 0.12, -r * 1.35); g.lineTo(r * 0.12, -r * 1.35); g.closePath(); g.fill(); }
    if (typeof kkCircleSpr === 'function') { g.globalAlpha = 0.6; g.rotate(-t * 0.7); g.drawImage(kkCircleSpr(), -r, -r, r * 2, r * 2); }
  } else {
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 8; i++) { const a = t * 0.6 + i * TAU / 8, r1 = r * (1.05 + 0.1 * Math.sin(t * 1.7 + i));
      g.strokeStyle = i % 2 ? 'rgba(10,2,20,.75)' : 'rgba(150,100,255,.45)'; g.lineWidth = r * (i % 2 ? 0.1 : 0.05); g.lineCap = 'round';
      g.beginPath(); g.moveTo(Math.cos(a) * r * 0.35, Math.sin(a) * r * 0.35); g.quadraticCurveTo(Math.cos(a + 0.6) * r1 * 0.8, Math.sin(a + 0.6) * r1 * 0.8, Math.cos(a + 0.95) * r1, Math.sin(a + 0.95) * r1); g.stroke(); }
  }
  g.restore();
}
if (typeof drawHomeHero === 'function') {
  const _hh = drawHomeHero;
  drawHomeHero = function () {
    const it = typeof equippedItem === 'function' && equippedItem(), R = rxOfItem(it);
    if (!R) return _hh.apply(this, arguments);
    const r4 = RARITY[4], ma = drawMythicAura;
    RARITY[4] = Object.assign({}, r4, { col: R.col, name: R.name });
    drawMythicAura = function (g, t, r) { try { rxAura(g, t, r, R); } catch (err) { } };
    try { return _hh.apply(this, arguments); } finally { RARITY[4] = r4; drawMythicAura = ma; }
  };
}
/* Fund-Enthüllung: goldene bzw. tintige Farben und Aura */
let RX_REV = null;
{
  const _ma = drawMythicAura;
  drawMythicAura = function (g, t, r) {
    if (RX_REV) { if (document.querySelector('.peReveal')) { try { rxAura(g, t, r, RX_REV); } catch (err) { } return; } RX_REV = null; }
    return _ma.apply(this, arguments);
  };
  if (typeof peReveal === 'function') {
    const _pr = peReveal;
    peReveal = function (item) {
      const R = rxOfItem(item); if (!R || document.querySelector('.peReveal')) return _pr.apply(this, arguments);
      const r4 = RARITY[4]; RARITY[4] = Object.assign({}, r4, { col: R.col, name: R.name }); RX_REV = R;
      try { return _pr.apply(this, arguments); } finally { RARITY[4] = r4; }
    };
  }
}
