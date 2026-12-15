'use strict';
/* ================= 8.0: Paket C (Komfort und Bugs) ================= */

/* ---------- C1: Legendäre und mythische Truhen kann man nicht überspringen ---------- */
{
  const _slp = showLootPanel;
  showLootPanel = function (title, ids, loot, onClose, extraBtns) {
    const D = ids && ids.length === 1 ? chestDef(ids[0]) : null;
    if (D && !D.reel && save.fastChest && peBestRar(loot) >= 3) {
      save.fastChest = false;
      try { return _slp.apply(this, arguments); } finally { save.fastChest = true; }
    }
    return _slp.apply(this, arguments);
  };
}
{
  const _pco = peChestOpen;
  peChestOpen = function (tier, loot, done) {
    const r = _pco.apply(this, arguments);
    if (peBestRar(loot) >= 3) {
      const ov = document.querySelectorAll('.peOv.peChest'), bar = ov.length && ov[ov.length - 1].querySelector('.peBar');
      if (bar) { const s = bar.querySelector('[data-skip]'), f = bar.querySelector('.peFast'); if (s) s.remove(); if (f) f.remove(); }
    }
    return r;
  };
}

/* ---------- C2: Aufwerten mit angelegtem Set springt nicht mehr hoch ----------
   Beim Neuzeichnen war die Seite kurz ohne Set-Kasten kürzer, dadurch rutschte die Scroll-Position nach oben. */
{
  let lastUid = null;
  const _rwd = renderWeaponDetail;
  renderWeaponDetail = function (uid) {
    const PB = $('pageBody'), st = PB ? PB.scrollTop : 0, same = uid === lastUid && PB && PB.querySelector('.wdetail');
    const r = _rwd.apply(this, arguments);
    lastUid = uid;
    if (same) PB.scrollTop = st;
    return r;
  };
}

/* ---------- C3: Fester Steuerstick (Einstellung) ---------- */
const JOY_MODES = [['free', 'Mitwandernd', 'erscheint dort, wo du tippst'], ['l', 'Fest links', 'immer unten links'], ['m', 'Fest Mitte', 'immer unten in der Mitte'], ['r', 'Fest rechts', 'immer unten rechts']];
function joyFix() {
  const m = save.joyMode;
  if (m !== 'l' && m !== 'm' && m !== 'r') return null;
  return { x: W * (m === 'l' ? 0.24 : m === 'r' ? 0.76 : 0.5), y: H - 120 };
}
cv.addEventListener('pointerdown', e => {
  const f = joyFix(); if (!f || !joy || joy.id !== e.pointerId) return;
  if (Math.hypot(joy.x - f.x, joy.y - f.y) > 190) { joy = null; return; } // zu weit weg vom Stick: ignorieren
  joy.ox = f.x; joy.oy = f.y;
});
cv.addEventListener('pointermove', e => {
  const f = joyFix(); if (!f || !joy || joy.id !== e.pointerId) return;
  joy.ox = f.x; joy.oy = f.y; // Stick bleibt stehen
});
{
  const _dj = drawJoystick;
  drawJoystick = function () {
    const f = joyFix();
    if (f && !joy && state === 'play') { // Ruheposition anzeigen
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, 50, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(255,220,150,.22)'; circ(ctx, f.x, f.y, 22);
      return;
    }
    return _dj.apply(this, arguments);
  };
}
{
  const _os = openSettings;
  openSettings = function () {
    const r = _os.apply(this, arguments);
    const grid = document.querySelector('#panelBody .setGrid'), sv = $('setSave');
    if (grid && !$('setJoy')) {
      const cur = JOY_MODES.find(x => x[0] === (save.joyMode || 'free')) || JOY_MODES[0];
      const b = document.createElement('button'); b.className = 'setTile'; b.id = 'setJoy';
      b.innerHTML = rich(`<span class="stIc">{arrows}</span><span class="stT"><b>Steuerstick: ${cur[1]}</b><small>${cur[2]} · tippen zum Wechseln</small></span>`);
      if (sv) grid.insertBefore(b, sv); else grid.appendChild(b);
      b.onclick = () => { const i = JOY_MODES.indexOf(cur); save.joyMode = JOY_MODES[(i + 1) % JOY_MODES.length][0]; persist(); sfx('coin'); openSettings(); };
    }
    return r;
  };
}

/* ---------- C7: Vollbild für die PC-/Browser-Version (Taste F oder Einstellungen) ---------- */
function fsCan() { const d = document.documentElement; return !(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) && !!(d.requestFullscreen || d.webkitRequestFullscreen); }
function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
function fsToggle() {
  try {
    if (fsOn()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const d = document.documentElement; const p = (d.requestFullscreen || d.webkitRequestFullscreen).call(d, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); }
  } catch (e) { /* ignore */ }
}
window.addEventListener('keydown', e => {
  if ((e.key === 'f' || e.key === 'F' || e.key === 'F11') && fsCan() && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) {
    if (e.key === 'F11') e.preventDefault();
    fsToggle();
  }
});
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => setTimeout(() => { try { resize(); } catch (er) { } }, 60)));
{
  const _os2 = openSettings;
  openSettings = function () {
    const r = _os2.apply(this, arguments);
    const grid = document.querySelector('#panelBody .setGrid');
    if (grid && fsCan() && !$('setFs')) {
      const b = document.createElement('button'); b.className = 'setTile'; b.id = 'setFs';
      b.innerHTML = rich(`<span class="stIc">{arrows}</span><span class="stT"><b>Vollbild</b><small>${fsOn() ? 'An – tippen zum Beenden' : 'Aus – tippen oder Taste F'}</small></span><i class="stSw${fsOn() ? ' on' : ''}"></i>`);
      grid.appendChild(b);
      b.onclick = () => { fsToggle(); setTimeout(openSettings, 250); };
    }
    return r;
  };
}

/* ---------- C6: Flüsse nur über die Brücke, Wasser- und Lavabecken natürlich geformt ---------- */
function rvBand(z, x, y) {
  if (x > z.bx0 && x < z.bx1) return false; // Brücke
  const i = clamp(Math.round((x - R.x) / 6), 0, z.ys.length - 1);
  return Math.abs(y - z.ys[i]) < z.w / 2 + 6;
}
{
  const _up6 = update;
  update = function (dt) {
    const on = p && run && state === 'play' && roomZones.length;
    const ox = on ? p.x : 0, oy = on ? p.y : 0;
    const r = _up6.apply(this, arguments);
    if (on && p && state === 'play') {
      for (const z of roomZones) {
        if (z.type !== 'river' || !rvBand(z, p.x, p.y)) continue;
        if (!rvBand(z, ox, oy)) { // nicht hinein: an der Uferkante stehen bleiben, seitlich weiterrutschen
          if (!rvBand(z, p.x, oy)) p.y = oy; else { p.x = ox; p.y = oy; }
        } else { // irgendwie mitten drin (Rückstoß, Sprung): zum näheren Ufer schieben
          const i = clamp(Math.round((p.x - R.x) / 6), 0, z.ys.length - 1), c = z.ys[i];
          p.y = p.y < c ? Math.min(p.y, c - z.w / 2 - 7) : Math.max(p.y, c + z.w / 2 + 7);
        }
      }
    }
    return r;
  };
}
/* Becken: statt eckiger Kästen eine weiche, unregelmäßige Uferlinie */
function pitBlob(g, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2, s = (Math.round(cx) * 7 + Math.round(cy) * 13) % 100 / 15, N = 40;
  g.beginPath();
  for (let i = 0; i <= N; i++) {
    const a = i / N * TAU, c = Math.cos(a), sn = Math.sin(a);
    const k = 0.97 + Math.sin(a * 3 + s) * 0.035 + Math.sin(a * 7 + s * 2) * 0.02;
    const px = cx + Math.sign(c) * Math.pow(Math.abs(c), 0.62) * w / 2 * k, py = cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.62) * h / 2 * k;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath();
}
function pitPretty() { return CH && (CH.pit === 'lava' || CH.pit === 'water' || CH.pit === 'ice'); }
{
  const _dp = drawPit;
  drawPit = function (g, o, rng) {
    if (!pitPretty()) return _dp.apply(this, arguments);
    const _rr = rr; rr = (gg, x, y, w, h) => pitBlob(gg, x, y, w, h);
    try { return _dp.apply(this, arguments); } finally { rr = _rr; }
  };
  const _dlf = drawLiveFloor;
  drawLiveFloor = function () {
    if (!pitPretty()) return _dlf.apply(this, arguments);
    const C = new Set(); for (const o of obstacles) if (o.kind === 'pit') C.add(Math.round(o.x + o.w / 2) + ',' + Math.round(o.y + o.h / 2));
    if (!C.size) return _dlf.apply(this, arguments);
    const _rr = rr;
    rr = (gg, x, y, w, h, r) => C.has(Math.round(x + w / 2) + ',' + Math.round(y + h / 2)) ? pitBlob(gg, x, y, w, h) : _rr(gg, x, y, w, h, r);
    try { return _dlf.apply(this, arguments); } finally { rr = _rr; }
  };
}

/* ---------- C5: Gleiche Waffe in mehreren Elementen = eine Waffe, Element umschaltbar ---------- */
function elemsOf(it) { const s = new Set([it.elem, ...(it.elems || [])].filter(e => e && ELEM[e])); return [...s]; }
function elemAdd(it, e) { if (!e || !ELEM[e]) return false; const a = elemsOf(it); if (a.includes(e)) return false; it.elems = a.concat(e); if (!it.elem) it.elem = e; return true; }
wTwinKey = function (i) { return `${i.type}|${i.rar}`; };
{
  const _ad = absorbDuplicate;
  absorbDuplicate = function (item) {
    const twins = save.inv.filter(i => i !== item && wTwinKey(i) === wTwinKey(item));
    const r = _ad.apply(this, arguments);
    if (r && item.elem) {
      let neu = false;
      for (const t of twins) { if (!t.elems) t.elems = elemsOf(t); if (elemAdd(t, item.elem)) neu = true; }
      if (neu) { item.dupElem = item.elem; wNote(`${weaponName(twins[0])}: neues Element ${ELEM[item.elem].name}!`); }
    }
    return r;
  };
  const _ma = mergeAllDuplicates;
  mergeAllDuplicates = function () {
    const U = {};
    for (const it of save.inv) { const k = wTwinKey(it); (U[k] = U[k] || new Set()); for (const e of elemsOf(it)) U[k].add(e); }
    const r = _ma.apply(this, arguments);
    for (const it of save.inv) { const s = U[wTwinKey(it)]; if (s && s.size > 1) { for (const e of s) elemAdd(it, e); } }
    return r;
  };
}
/* Beim Start einmal alte Doppel-Elemente zusammenlegen, falls automatisches Verschmelzen an ist */
setTimeout(() => {
  try {
    if (save.c5merged || save.dupMerge === false) return;
    const before = save.inv.length, r = mergeAllDuplicates();
    save.c5merged = 1; persist();
    if (r.n && typeof toastMenu === 'function' && state === 'menu') toastMenu(`${r.n} gleiche Waffen mit anderen Elementen zusammengelegt`);
  } catch (e) { /* ignore */ }
}, 2500);
/* Detailansicht: Element umschalten */
{
  const _rwd5 = renderWeaponDetail;
  renderWeaponDetail = function (uid) {
    const r = _rwd5.apply(this, arguments);
    const it = save.inv.find(i => i.uid === uid), els = it ? elemsOf(it) : [];
    if (els.length > 1) {
      const wd = $('pageBody').querySelector('.wdetail .statgrid') || $('pageBody').querySelector('.wdetail');
      if (wd) {
        wd.insertAdjacentHTML('afterend', rich(`<div class="elSw"><span class="small">Element wählen</span><div class="elBtns">${els.map(e =>
          `<button class="btn mini ${it.elem === e ? 'on' : ''}" data-elsw="${e}" style="--ec:${ELEM[e].col}">${ELEM[e].ic} ${ELEM[e].name}</button>`).join('')}</div></div>`));
        $('pageBody').querySelectorAll('[data-elsw]').forEach(b => b.onclick = () => {
          if (it.elem === b.dataset.elsw) return;
          it.elem = b.dataset.elsw; persist(); sfx('upg'); renderPage();
        });
      }
    }
    return r;
  };
}
/* Kachel im Lager: alle Elemente als kleine Punkte */
{
  const _at = armTile;
  armTile = function (g) {
    let h = _at.apply(this, arguments);
    const it = Array.isArray(g) ? g[0] : g, els = it ? elemsOf(it) : [];
    if (els.length > 1) h = h.replace('<b style=', `<span class="elDots">${els.map(e => `<i style="background:${ELEM[e].col}"></i>`).join('')}</span><b style=`);
    return h;
  };
}
