'use strict';
/* ================= Grafik- & Barrierefreiheits-Einstellungen ================= */
const GFX_KEY = 'tiefenzwerg_gfx_v1';
const GFX = Object.assign({ quality: 2, particles: 2, shake: true, dmg: 2, light: true, cb: 'off', cbFilter: false, contrast: false, fps: false, fps30: false, fpsCap: 0 },
  (() => { try { return JSON.parse(localStorage.getItem(GFX_KEY)) || {}; } catch (e) { return {}; } })());
if (GFX.fps30) { GFX.fpsCap = 30; GFX.fps30 = false; } // alter 30-FPS-Schalter → neue Bildrate-Einstellung
function saveGfx() { try { localStorage.setItem(GFX_KEY, JSON.stringify(GFX)); } catch (e) { /* ignore */ } }
const PART_MUL = () => [0.15, 0.4, 0.75, 1][GFX.particles];
const PART_CAP = () => [80, 220, 450, 750][GFX.particles];
const CBPAL = {
  protan: { danger: '255,210,0', hp: '#2a8cff', hpLow: '#7ac0ff', name: 'Rot-Grün (Protanopie)' },
  deutan: { danger: '255,210,0', hp: '#2a8cff', hpLow: '#7ac0ff', name: 'Rot-Grün (Deuteranopie)' },
  tritan: { danger: '255,40,150', hp: '#e8303a', hpLow: '#ff7a7a', name: 'Blau-Gelb (Tritanopie)' },
};
const CBM = {
  protan: '1 0 0 0 0 0.479 0.477 0.044 0 0 0.597 -0.689 1.091 0 0 0 0 0 1 0',
  deutan: '1.437 -0.631 0.195 0 0 0 1 0 0 0 -0.184 0.186 0.998 0 0 0 0 0 1 0',
  tritan: '0.741 -0.407 0.666 0 0 0.075 0.585 0.340 0 0 0 0 1 0 0 0 0 0 1 0',
};
const cbPal = () => CBPAL[GFX.cb] || null;
const hiContrast = () => GFX.contrast || GFX.cb !== 'off';
function DGR(def = '255,60,50') { const c = cbPal(); return c ? c.danger : def; }
const RAR_ORIG = {};
function applyGfx() {
  // Farbfilter (Korrektur-Matrix) über das ganze Spiel
  let svg = document.getElementById('cbSvg');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'cbSvg'; svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
    svg.innerHTML = Object.entries(CBM).map(([k, m]) => `<filter id="cb-${k}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${m}"/></filter>`).join('');
    document.body.appendChild(svg);
  }
  const wrap = document.getElementById('wrap');
  if (wrap) wrap.style.filter = GFX.cb !== 'off' && GFX.cbFilter ? `url(#cb-${GFX.cb})` : '';
  document.body.classList.toggle('cbmode', GFX.cb !== 'off');
  // Seltenheitsfarben: Mythisch wird im Farbenblind-Modus magenta statt rot
  if (typeof RARITY !== 'undefined') {
    RARITY.forEach((r, i) => { if (!RAR_ORIG[i]) RAR_ORIG[i] = r.col; r.col = RAR_ORIG[i]; });
    if (GFX.cb !== 'off') { RARITY[4].col = '#ff4ad8'; RARITY[3].col = '#ffd23a'; }
  }
  if (typeof resize === 'function') resize();
}
function gfxPanelHtml() {
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${GFX[key] === v ? 'on' : ''}" data-g="${key}" data-v='${JSON.stringify(v)}'>${l}</button>`).join('')}</div>`;
  const row = (title, sub, ctrl) => `<div class="grow2"><div><b>${title}</b>${sub ? `<br><span class="small">${sub}</span>` : ''}</div>${ctrl}</div>`;
  const onoff = key => seg(key, [[true, 'An'], [false, 'Aus']]);
  return `<div class="gfx">
    <div class="sec">Leistung</div>
    ${row('Grafikqualität', 'Niedrig spart Akku und hilft auf älteren Handys', seg('quality', [[0, 'Niedrig'], [1, 'Mittel'], [2, 'Hoch']]))}
    ${row('Partikel', 'Funken, Splitter und Effekte', seg('particles', [[0, 'Minimal'], [1, 'Wenig'], [2, 'Normal'], [3, 'Viel']]))}
    ${row('Dynamisches Licht', 'Dunkelheit mit Fackel- und Lichtschein', onoff('light'))}
    ${row('Bildrate', 'Max nutzt 90/120 Hz, wenn dein Handy das kann · 30 spart Akku', seg('fpsCap', [[30, '30'], [60, '60'], [0, 'Max']]))}
    ${row('FPS anzeigen', '', onoff('fps'))}
    <div class="sec">Anzeige</div>
    ${row('Schadenszahlen', '', seg('dmg', [[2, 'Alle'], [1, 'Nur Krits'], [0, 'Aus']]))}
    ${row('Bildschirmwackeln', '', onoff('shake'))}
    <div class="sec">Barrierefreiheit</div>
    ${row('Farbenblind-Modus', 'Gefahrenzonen, Zielhilfen, Lebensleiste und Seltenheiten in gut unterscheidbaren Farben, Gefahrenzonen zusätzlich schraffiert',
      seg('cb', [['off', 'Aus'], ['protan', 'Protan'], ['deutan', 'Deutan'], ['tritan', 'Tritan']]))}
    <div class="hint">Protan/Deutan = Rot-Grün-Schwäche · Tritan = Blau-Gelb-Schwäche</div>
    ${row('Farbkorrektur-Filter', 'Verschiebt alle Farben für den gewählten Typ (kann etwas Leistung kosten)', onoff('cbFilter'))}
    ${row('Kontrast-Geschosse', 'Gegnerische Geschosse bekommen einen hellen Ring', onoff('contrast'))}
  </div>`;
}
function openGfx(back) {
  const render = () => {
    const bx = document.querySelector('#panel .box'), sc = bx ? bx.scrollTop : 0;
    showPanel('{gfx} Grafik & Barrierefreiheit', gfxPanelHtml(), [{ label: '{check} Fertig', cls: 'green', fn: () => { hidePanel(); if (back) back(); } }]);
    document.querySelector('#panel .box').scrollTop = sc;
    $('panelBody').querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
      GFX[b.dataset.g] = JSON.parse(b.dataset.v); saveGfx(); applyGfx(); render();
    });
  };
  render();
}
