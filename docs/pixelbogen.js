'use strict';
/* ===== Tiefenzwerg 3.9 – Easteregg: die Pixelarmbrust =====
   Eigene Pixel-Zeichnung (17×20) – eine Hommage an kantige Klötzchen-Spiele, keine fremde Grafik.
   Ein Schatzkobold trägt selten eine zerknitterte Liste bei sich. Wer ihn erwischt, findet
   die Armbrust – genau einmal pro Spielstand. */
const PX_KEY = 'pixelbogen', PX_CHANCE = 0.06;
const PX_MAP = [
  '........k........',
  '.......kIk.......',
  '.......kik.......',
  '..kkk..kdk..kkk..',
  '.kIiik.kdk.kiiIk.',
  'kIk.kiikdkiik.kIk',
  'kik...kiIik...kik',
  'ksk...kwWwk...ksk',
  '.ks...kwdwk...sk.',
  '..ks..kwdwk..sk..',
  '...ks.kwdwk.sk...',
  '....kskfdfksk....',
  '.....kfffffk.....',
  '......kwWwk......',
  '......kwgwk......',
  '......kdWdk......',
  '......kwWwk......',
  '.....kwwWwwk.....',
  '.....kdwwwdk.....',
  '......kkkkk......',
];
const PX_PAL = { k: '#1e1410', I: '#e8eef4', i: '#8a949e', d: '#5a3818', w: '#8a5a2a', W: '#b8823e', s: '#efe6cc', f: '#c8402a', g: '#5ae0c8' };
const PX_SPR = (() => {
  const S = 6, c = document.createElement('canvas'); c.width = 17 * S; c.height = 20 * S; const x = c.getContext('2d');
  PX_MAP.forEach((row, y) => [...row].forEach((ch, xx) => { if (PX_PAL[ch]) { x.fillStyle = PX_PAL[ch]; x.fillRect(xx * S, y * S, S, S); } }));
  // kleiner Glanz auf Holz und Eisen (Pixel-Stil)
  x.fillStyle = 'rgba(255,255,255,.28)'; for (const [xx, y] of [[8, 13], [8, 16], [2, 4], [14, 4]]) x.fillRect(xx * S, y * S, S / 2, S / 2);
  return c;
})();

{
  const base = WTYPES.crossbow;
  const w = Object.assign({}, base, { pierce: true, crit: (base.crit || 0) + 0.1, name: 'Pixelarmbrust', desc: 'Kantiges Fundstück aus einer Klötzchenwelt – durchbohrt alle Gegner, +10 % Krit',
    ic: `{w_${PX_KEY}}`, base: 'crossbow', tint: '#5ae0c8', slot: true, pixel: true, col: '#5ae0c8' });
  w.atk = +(base.atk * 1.2).toFixed(3);
  WTYPES[PX_KEY] = w; LEGEND_NAMES[PX_KEY] = 'Pixelarmbrust'; MYTHIC_NAMES[PX_KEY] = 'Pixelarmbrust';
  if (typeof W_HEAD !== 'undefined') W_HEAD[PX_KEY] = W_HEAD.crossbow;
  WF[PX_KEY] = g => {
    const ps = 12 / 7; // 6 Bildpunkte im Cache → scharfe Kanten
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
    g.drawImage(PX_SPR, -8.5 * ps, -11 * ps, 17 * ps, 20 * ps);
    g.imageSmoothingEnabled = sm;
  };
}

/* ---------- mythische Animation: Pixelregen ---------- */
MY_DRAW.px = function (g, f, k) {
  const s = f.s * (k > 0.6 ? 1 - (k - 0.6) / 0.4 * 0.6 : 1);
  g.globalAlpha = k > 0.5 ? (1 - k) / 0.5 : 1; g.fillStyle = f.col; g.fillRect(Math.round(f.x - s / 2), Math.round(f.y - s / 2), s, s);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(Math.round(f.x - s / 2), Math.round(f.y + s / 2 - s / 4), s, s / 4);
};
const PX_COLS = ['#5ae0c8', '#8a5a2a', '#e8eef4', '#7ad04a', '#c8402a', '#ffd84a'];
MY_THEME.pixel = { col: '#5ae0c8', name: 'Pixelregen · Klötzchenwelt' };
MY_FLY.pixel = (s, va) => ({ every: 0.04, emit: () => myAdd({ k: 'px', x: s.x + rand(-4, 4), y: s.y + rand(-4, 4), vx: rand(-25, 25), vy: rand(-10, 40), s: 4, col: PX_COLS[(Math.random() * 6) | 0], life: 0.45 }) });
MY_HIT.pixel = (x, y) => {
  for (let i = 0; i < hkMany(12); i++) myAdd({ k: 'px', x, y, vx: rand(-140, 140), vy: rand(-240, -60), grav: 620, s: rand(4, 7) | 0, col: PX_COLS[(Math.random() * 6) | 0], life: 0.7 });
  for (let i = 0; i < hkMany(4); i++) myAdd({ k: 'px', x: x + rand(-12, 12), y: y + rand(-12, 12), vx: 0, vy: -50, s: 5, col: '#c8ff5a', life: 0.6 });
};
MY_GAP.pixel = 0.16;
{
  const _ho = hkOrigin;
  hkOrigin = function (kind) { return WTYPES[kind] && WTYPES[kind].pixel ? 'pixel' : _ho(kind); };
}

/* ---------- Fund: Liste beim Schatzkobold ---------- */
{
  const _ai = addToInv;
  addToInv = function (item) { _ai(item); if (item && item.type === PX_KEY) save.pxFound = true; };
  const _ke = killEnemy;
  killEnemy = function (e) {
    const tr = e && e.type === 'treasure' && run && !run.daily;
    _ke(e);
    if (!tr || save.pxFound || run._pxDrop || Math.random() >= PX_CHANCE) return;
    run._pxDrop = true;
    const item = { uid: save.nextUid++, type: PX_KEY, rar: 4, lvl: 1 };
    dropWeapon(e.x, e.y, item);
    for (let i = 0; i < 18; i++) myAdd({ k: 'px', x: e.x, y: e.y, vx: rand(-160, 160), vy: rand(-260, -60), grav: 600, s: rand(4, 8) | 0, col: PX_COLS[(Math.random() * 6) | 0], life: 0.9 });
    addText(e.x, e.y - 56, '{scroll} Pixelarmbrust!', '#5ae0c8', true);
    toast('{scroll} Der Kobold verliert eine seltsame Liste!', '#5ae0c8');
  };
}

/* ---------- Sammlung: Geheimnisse ---------- */
{
  const _ac = armCollection;
  armCollection = function () {
    let html = _ac();
    const own = save.inv.some(i => i.type === PX_KEY) || save.pxFound;
    const tile = own
      ? `<div class="ctile r4">${weaponCanvas({ type: PX_KEY, rar: 4 }, 52)}<div><b>Pixelarmbrust</b><span class="small">Gefunden auf der Liste eines Schatzkobolds</span></div></div>`
      : `<div class="ctile miss"><div class="pxQ">?</div><div><b>???</b><span class="small">Man munkelt, ein Schatzkobold trage eine seltsame Liste bei sich…</span></div></div>`;
    html += `<div class="collSec ch" style="--ac:#5ae0c8"><div class="collT"><span><b>{scroll} Geheimnisse</b><br><span class="small">einmalig zu finden</span></span></div><div class="collGrid two">${tile}</div></div>`;
    return html;
  };
}
