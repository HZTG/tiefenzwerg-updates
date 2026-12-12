'use strict';
/* =====================================================================
   Tiefenzwerg 6.6 – Kapitel 2 „Die Welt danach“ (Level 21–40)
   Nach der Götterdämmerung hebt sich die Welt neu aus dem Meer.
   Vier Regionen mit eigenem Kartenstil:
     · Ægirs Grund   (21–25)  versunkene Hallen unter dem Meer
     · Iðavöllr      (26–30)  die neue grüne Ebene der Götter
     · Hoddmímis Holt(31–35)  der verborgene Hain
     · Gimlé         (36–40)  die goldene Halle über den Wolken
   ===================================================================== */
const K2_FIRST = CHAPTERS.length + 1; // 21
const KAPITEL = [
  { n: 1, name: 'Unter dem Berg', from: 1, to: 20, col: '#ffcf6b' },
  { n: 2, name: 'Die Welt danach', from: K2_FIRST, to: K2_FIRST + 19, col: '#7fe0d0' },
];
function kapOf(ch) { return ch >= K2_FIRST ? KAPITEL[1] : KAPITEL[0]; }
function k2Reg(ch) { return ch >= K2_FIRST ? ['see', 'wiese', 'hain', 'gimle'][Math.min(3, Math.floor((ch - K2_FIRST) / 5))] : null; }

const K2_REG = {
  see: { name: 'Ægirs Grund', col: '#5ad8e0' },
  wiese: { name: 'Iðavöllr', col: '#9be070' },
  hain: { name: 'Hoddmímis Holt', col: '#c8e070' },
  gimle: { name: 'Gimlé', col: '#ffd86a' },
};
const K2_BASE = {
  see: { floor: '#2e4a52', wall: '#0c1c22', rock: '#5a7a78', pit: 'water', accent: '#5ad8e0', slime: '#4ac0b0', dark: 'rgba(2,10,16,0.5)', glow: '#8ff0ff', critter: 'beetle', mush: '#7affe0', crys: ['#8ff0ff', '#e8ffff'], golemCol: '#4a6a6a', wolf: '#5a7a80', ghost: '#9af0ff' },
  wiese: { floor: '#4a5a2c', wall: '#1a2410', rock: '#8a8a78', pit: 'water', accent: '#ffd86a', slime: '#8ad05a', dark: 'rgba(6,8,2,0.22)', glow: '#fff2a0', critter: 'beetle', mush: '#b8ff7a', crys: ['#ffe08a', '#ffffff'], golemCol: '#7a7a6a', wolf: '#8a7a60', ghost: '#fff0b0' },
  hain: { floor: '#2e3a22', wall: '#0e140a', rock: '#5a5a44', pit: 'abyss', accent: '#c8f070', slime: '#7ac050', dark: 'rgba(2,6,2,0.5)', glow: '#d8ff9a', critter: 'beetle', mush: '#c8ff7a', crys: ['#d8ff9a', '#ffffff'], golemCol: '#4a4a34', wolf: '#4a4030', ghost: '#d8ffb0' },
  gimle: { floor: '#7a6040', wall: '#2a1e10', rock: '#c8a870', pit: 'abyss', accent: '#ffd86a', slime: '#ffd070', dark: 'rgba(10,6,2,0.12)', glow: '#fff4c0', critter: 'beetle', mush: '#ffe9a0', crys: ['#ffe08a', '#ffffff'], golemCol: '#a88a5a', wolf: '#e8dcc0', ghost: '#fff4d0' },
};
const K2_LEVELS = [
  // ---- Ægirs Grund ----
  ['see', 'Die Flutstollen', 'Flutstollen', 'Wo der Berg ins Meer bricht: geflutete Stollen, in denen die Krebse das Sagen haben.', 'Scherenkönig Klakk', ['krabbe', 'qualle', 'bat', 'slime', 'krabbe', 'spider'], 'bubble', 'Krebsschatulle'],
  ['see', 'Der Tangwald', 'Tangwald', 'Hohe Tangwälder wiegen sich im grünen Licht. Hier leuchten die Quallen wie Laternen.', 'Quallenkönigin Glimma', ['qualle', 'krabbe', 'kugelfisch', 'slime', 'qualle', 'eye'], 'bubble', 'Tangkiste'],
  ['see', 'Die Muschelbänke', 'Muschelbänke', 'Perlmuscheln, so groß wie Wagenräder – und Aale, die zwischen ihnen lauern.', 'Aalfürst Sliþr', ['aal', 'krabbe', 'kugelfisch', 'qualle', 'aal', 'spider'], 'pearl', 'Perlmuttschrein'],
  ['see', 'Wrack der Naglfar', 'Naglfar', 'Das Totenschiff aus Nägeln liegt zerbrochen am Grund. Etwas Stacheliges bewacht das Deck.', 'Stachelfürst Þorn', ['kugelfisch', 'aal', 'draugr', 'krabbe', 'qualle', 'kugelfisch'], 'pearl', 'Nagelkiste der Naglfar'],
  ['see', 'Ráns Netzhalle', 'Ráns Halle', 'In ihrer Halle aus Treibholz sammelt Rán alles, was das Meer je verschlungen hat.', 'Rán, die Netzweberin', ['qualle', 'aal', 'kugelfisch', 'krabbe', 'wraith', 'aal'], 'pearl', 'Ráns Goldnetz'],
  // ---- Iðavöllr ----
  ['wiese', 'Die grüne Ebene', 'Grüne Ebene', 'Die Welt ist neu aus dem Meer gestiegen. Gras, so weit das Auge reicht – und wilde Keiler.', 'Goldborste, der Keiler', ['eber', 'halmling', 'kraehe', 'eber', 'slime', 'halmling'], 'seed', 'Graskorb'],
  ['wiese', 'Der Rabenhügel', 'Rabenhügel', 'Auf dem Hügel halten die Krähen Rat. Wer ihn betritt, wird laut angekündigt.', 'Rabenmutter Kráka', ['kraehe', 'eber', 'halmling', 'kraehe', 'archer', 'eber'], 'feather', 'Rabenkiste'],
  ['wiese', 'Das Feld der Spielsteine', 'Spielsteine', 'Im Gras liegen die goldenen Spielsteine der alten Götter – und manche ziehen von selbst.', 'Der Turm von Iðavöllr', ['spielstein', 'halmling', 'eber', 'spielstein', 'kraehe', 'halmling'], 'seed', 'Spielbrett-Truhe'],
  ['wiese', 'Die Wiesenhalme', 'Wiesenhalme', 'Mannshohe Halme, in denen es raschelt. Die Halmlinge kennen jeden Weg.', 'Halmvater Strá', ['halmling', 'spielstein', 'kraehe', 'eber', 'halmling', 'goblin'], 'seed', 'Ährenschrein'],
  ['wiese', 'Der Thingplatz', 'Thingplatz', 'Hier sitzen die Götter wieder zu Gericht. Der goldene König des Spiels verteidigt sein Brett.', 'Hnefi, König der Spielsteine', ['spielstein', 'eber', 'kraehe', 'halmling', 'spielstein', 'valkyrie'], 'seed', 'Goldene Tafl-Truhe'],
  // ---- Hoddmímis Holt ----
  ['hain', 'Der Moosgrund', 'Moosgrund', 'Weiches Moos verschluckt jeden Schritt. Manches Moos hat Augen.', 'Moosvater Mosi', ['moosling', 'irrlicht', 'spider', 'moosling', 'rindenwicht', 'bat'], 'thorn', 'Mooskiste'],
  ['hain', 'Die Irrlichtsenke', 'Irrlichtsenke', 'Kleine Lichter tanzen über dem Wasser. Folge ihnen besser nicht.', 'Irrlichtkönigin Lýsa', ['irrlicht', 'moosling', 'rindenwicht', 'irrlicht', 'wraith', 'moosling'], 'thorn', 'Laternentruhe'],
  ['hain', 'Der Rindenwald', 'Rindenwald', 'Alte Bäume mit tiefen Furchen – und Wichte, die in den Furchen wohnen.', 'Rindenhäuptling Börkr', ['rindenwicht', 'dornhirsch', 'moosling', 'irrlicht', 'rindenwicht', 'spider'], 'thorn', 'Rindenkiste'],
  ['hain', 'Der Dornenpfad', 'Dornenpfad', 'Der Pfad zum Herzen des Hains ist mit Dornen bewacht. Ein mächtiger Bock wacht dort.', 'Dornenbock Þyrnir', ['dornhirsch', 'rindenwicht', 'irrlicht', 'moosling', 'dornhirsch', 'wolf'], 'thorn', 'Dornentruhe'],
  ['hain', 'Das Herz des Holts', 'Herz des Holts', 'Hier überstanden Líf und Lífþrasir die Dämmerung. Der Hirsch Eikþyrnir lässt keinen Fremden durch.', 'Eikþyrnir, der Quellhirsch', ['dornhirsch', 'moosling', 'irrlicht', 'rindenwicht', 'dornhirsch', 'valkyrie'], 'thorn', 'Truhe des Holts'],
  // ---- Gimlé ----
  ['gimle', 'Die Wolkentreppe', 'Wolkentreppe', 'Stufen aus Wolken führen hinauf zur goldenen Halle. Die Widder hier oben sind nicht freundlich.', 'Wolkenwidder Skýrr', ['wolkenwidder', 'lichtfalter', 'falcon', 'wolkenwidder', 'eye', 'lichtfalter'], 'sun', 'Wolkentruhe'],
  ['gimle', 'Der Falterhof', 'Falterhof', 'Lichtfalter umschwirren die Säulen. Ihr Staub brennt wie Sonnenlicht.', 'Falterfürstin Ljómi', ['lichtfalter', 'sonnenwaechter', 'wolkenwidder', 'lichtfalter', 'falcon', 'eye'], 'sun', 'Falterschatulle'],
  ['gimle', 'Das Schildtor', 'Schildtor', 'Das Tor nach Gimlé wird von Wächtern mit goldenen Schilden gehalten.', 'Torhüter Skjaldar', ['sonnenwaechter', 'hornblaeser', 'lichtfalter', 'sonnenwaechter', 'wolkenwidder', 'valkyrie'], 'sun', 'Schildtruhe'],
  ['gimle', 'Die Hornhalle', 'Hornhalle', 'Von hier wird jeder Gast mit Hörnerklang begrüßt. Manche Klänge schneiden wie Klingen.', 'Hornmeister Hljóðr', ['hornblaeser', 'sonnenwaechter', 'lichtfalter', 'wolkenwidder', 'hornblaeser', 'valkyrie'], 'sun', 'Horntruhe'],
  ['gimle', 'Gimlé, die goldene Halle', 'Gimlé', 'Die schönste Halle der neuen Welt, mit Gold gedeckt. Doch ein dunkler Drache kommt geflogen …', 'Níðhöggr, der Schattendrache', ['sonnenwaechter', 'hornblaeser', 'lichtfalter', 'wolkenwidder', 'falcon', 'valkyrie'], 'sun', 'Goldtruhe von Gimlé'],
];
const K2_PROPS = { see: ['barrel', 'bones', 'lantern', 'crate'], wiese: ['crate', 'barrel', 'runestone'], hain: ['mushroom', 'roots', 'runestone', 'lantern'], gimle: ['runestone', 'lantern', 'crystals'] };
// leichte Farbabwandlung je Level, damit sich jedes Level eigen anfühlt
function k2Hex(hex, v) { const n = parseInt(hex.slice(1), 16), c = x => clamp(Math.round(x + v), 0, 255).toString(16).padStart(2, '0'); return '#' + c(n >> 16) + c(n >> 8 & 255) + c(n & 255); }
const K2_TINT = [[0, 0], [12, -4], [-8, 6], [-16, -10], [8, 10]];
K2_LEVELS.forEach(([reg, name, short, desc, boss, enemies, bullet, chest], i) => {
  const B = K2_BASE[reg], k = i % 5, [a, b] = K2_TINT[k];
  CHAPTERS.push(Object.assign({}, B, {
    name, short, desc, boss, enemies, bullet, gb: bullet, cb: bullet, k2: reg, k2i: k,
    floor: k2Hex(B.floor, a), wall: k2Hex(B.wall, b), rock: k2Hex(B.rock, a * 0.5),
    bossCol: B.rock, summon: enemies[0], props: K2_PROPS[reg],
    chest: { name: chest, types: [] },
  }));
});
// Truhen-Farben der neuen Level
for (let i = 0; i < 20; i++) {
  const C = CHAPTERS[K2_FIRST - 1 + i], acc = C.accent, rgb = hexRgb(C.glow || acc);
  CHEST_STYLE[10 + K2_FIRST + i] = { body: k2Hex(C.rock, -10), body2: k2Hex(C.wall, -6), band: k2Hex(C.rock, 30), trim: C.glow, lock: acc, glow: rgb, emblem: i % 6, spikes: k2Hex(C.rock, 20), rainbow: i === 19 };
}

/* Alte Spielstände: Level 20 geschafft → Level 21 (Kapitel 2) freischalten */
try { if (save && save.cleared && save.cleared[20] && save.unlocked < K2_FIRST) { save.unlocked = K2_FIRST; persist(); } } catch (e) { /* ignore */ }

/* ---------- Menü: Kapitel-Kopf + Level-Punkte je Kapitel ---------- */
chPipsHtml = function () {
  const K = kapOf(selCh); let h = '';
  for (let i = K.from; i <= K.to; i++) {
    const cls = save.cleared[i] ? 'done' : i <= save.unlocked ? 'open' : 'lock';
    h += `<i class="${cls}${i === selCh ? ' cur' : ''}" data-ch="${i}"></i>`;
  }
  return h;
};
{
  const _um = updateMenu;
  updateMenu = function () {
    _um.apply(this, arguments);
    try {
      const mid = document.querySelector('#chapterSel .chMid'); if (!mid) return;
      let kh = $('kapHead');
      if (!kh) { kh = document.createElement('div'); kh.id = 'kapHead'; kh.className = 'kapHead'; mid.prepend(kh); }
      const K = kapOf(selCh), K2open = save.unlocked >= K2_FIRST;
      kh.innerHTML = rich(KAPITEL.map(k => {
        const lock = k.n === 2 && !K2open, on = k === K;
        return `<button class="${on ? 'on' : ''}${lock ? ' lock' : ''}" data-kap="${k.n}" style="--kc:${k.col}">${lock ? '{lock} ' : ''}Kapitel ${k.n}<small>${k.name}</small></button>`;
      }).join(''));
      kh.querySelectorAll('[data-kap]').forEach(b => b.onclick = () => {
        const k = KAPITEL[+b.dataset.kap - 1];
        if (k.n === 2 && !K2open) { toastMenu('Schließe Level 20 ab, um Kapitel 2 zu öffnen.'); return; }
        if (kapOf(selCh) === k) return;
        selCh = clamp(Math.min(save.unlocked, k.to), k.from, k.to); save.chapter = selCh; sfx('click'); updateMenu();
      });
      const reg = k2Reg(selCh);
      const nm = $('chName'); if (nm && reg) nm.innerHTML = rich(nm.innerHTML.replace(/Level (\d+):/, `<span class="k2Reg" style="color:${K2_REG[reg].col}">${K2_REG[reg].name}</span> · Level $1:`));
      $('chapterSel').classList.toggle('k2', !!reg);
      if (reg) $('chapterSel').dataset.reg = reg; else delete $('chapterSel').dataset.reg;
    } catch (e) { /* ignore */ }
  };
}
/* Siegesmeldung: neues Kapitel */
{
  const _sr = showResult;
  showResult = function (win) {
    const was = save.unlocked; _sr.apply(this, arguments);
    try {
      if (win && run && !run.endless && run.ch === K2_FIRST - 1 && save.cleared[K2_FIRST - 1]) {
        const d = document.createElement('div'); d.className = 'k2Unlock';
        d.innerHTML = rich(`<b>{star} Kapitel 2 freigeschaltet!</b><span>„Die Welt danach“ – 20 neue Level: Ægirs Grund, Iðavöllr, Hoddmímis Holt und Gimlé.</span>`);
        $('panelBody').prepend(d);
      }
    } catch (e) { /* ignore */ }
  };
}

/* ---------- Saga-Zeilen beim Betreten eines Levels in Kapitel 2 ---------- */
const K2_SAGA = {
  21: 'Die Götterdämmerung ist vorbei. Das Meer hat die Stollen geflutet – und neues Leben mitgebracht.',
  26: 'Grün und frisch hebt sich die Erde aus der See. Die überlebenden Götter treffen sich auf Iðavöllr.',
  31: 'Im Holt des Hoddmímir haben zwei Menschen die Dämmerung verschlafen. Der Hain beschützt sie noch immer.',
  36: 'Heller als die Sonne glänzt Gimlé. Doch über die Berge zieht ein dunkler Schatten …',
};
{
  const _sr = startRun;
  startRun = function (ch) {
    const r = _sr.apply(this, arguments);
    try { if (run && !run.endless && !run.daily && K2_SAGA[run.ch]) setTimeout(() => { if (state === 'play') toast(`{scroll} ${K2_SAGA[run.ch]}`, kapOf(run.ch).col); }, 900); } catch (e) { /* ignore */ }
    return r;
  };
}

/* ---------- Schwierigkeit: Mitte von Kapitel 1 etwas fordernder, Kapitel 2 linear weiter ---------- */
{
  const mid = c => { const k = Math.max(0, Math.min(c, K2_FIRST - 1) - 8); return { h: 1 + k * 0.025, d: 1 + k * 0.04 }; };
  const _dm = diffMult;
  diffMult = function () {
    if (!run || run.endless || run.daily) return _dm.apply(this, arguments);
    const ch = run.ch, M = mid(ch);
    if (ch < K2_FIRST) { const m = _dm.apply(this, arguments); return Object.assign({}, m, { hp: m.hp * M.h, dmg: m.dmg * M.d }); }
    run.ch = K2_FIRST - 1; let m; try { m = _dm.apply(this, arguments); } finally { run.ch = ch; }
    const k = ch - (K2_FIRST - 1);
    return Object.assign({}, m, { hp: m.hp * M.h * 1.35 * (1 + k * 0.1), dmg: m.dmg * M.d * 1.25 * (1 + k * 0.04) });
  };
}
