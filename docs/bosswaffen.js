'use strict';
/* ================= v3.3: Maulwurf-Varianten, Boss-Waffen, Sets ================= */

/* ---------- Maulwurf-Varianten (Level 2 & 3) ---------- */
MOLE_FX[2] = function (e, part) {
  // Kristalle wachsen aus dem Rücken
  for (const [x, y, h, r] of [[-22, -16, 16, -0.7], [-10, -24, 20, -0.3], [-30, -2, 12, -1.1], [-18, 6, 10, -1.6]]) crystalSpike(ctx, x, y, '#9af0ff', h, r);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + Math.sin(time * 4 + e.seed) * 0.15; ctx.fillStyle = '#8fe8ff'; circ(ctx, -16, -12, 16); ctx.restore();
};
MOLE_FX[2].helm = function (e, fl) {
  // Kristallkrone statt Grubenhelm
  ctx.beginPath(); ctx.arc(4, -21, 14, Math.PI, 0); ctx.closePath(); fs(ctx, fl ? '#fff' : '#4a6a90', OL);
  for (const [x, h, r] of [[-6, 12, -0.4], [4, 17, 0], [14, 12, 0.4]]) crystalSpike(ctx, x, -24, '#bff6ff', h, r);
  ctx.fillStyle = '#e8ffff'; circ(ctx, 4, -27, 2.2);
};
MOLE_FX[2].erupt = function (e, rage) {
  // Kristalldornen schießen ringförmig aus dem Boden
  const n = rage ? 8 : 6, a0 = rand(0, TAU);
  for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, d = 95 + (i % 2) * 30;
    addHz({ type: 'circle', x: clamp(e.x + Math.cos(a) * d, R.x + 30, R.x + R.w - 30), y: clamp(e.y + Math.sin(a) * d, R.y + 30, R.y + R.h - 30), r: 30, t: 0.75 + (i % 2) * 0.25, dmg: e.dmg * 0.7, rgb: '143,232,255', spike: true }); }
};
MOLE_FX[3] = function (e) {
  // glühende Lavarisse im Fell
  ctx.save(); ctx.strokeStyle = `rgba(255,${120 + Math.sin(time * 6 + e.seed) * 60 | 0},40,.95)`; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-24, -10); ctx.lineTo(-14, -2); ctx.lineTo(-18, 8); ctx.moveTo(-6, -20); ctx.lineTo(2, -12); ctx.lineTo(-2, -4); ctx.moveTo(-28, 10); ctx.lineTo(-20, 18); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 + Math.sin(time * 5) * 0.1; ctx.fillStyle = '#ff6a1a'; circ(ctx, 0, 0, 40); ctx.restore();
};
MOLE_FX[3].helm = function (e, fl) {
  // Obsidianhelm mit Glutauge
  ctx.beginPath(); ctx.arc(4, -22, 16, Math.PI, 0); ctx.closePath(); fs(ctx, fl ? '#fff' : '#2a1a16', OL);
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(4 + i * 6 - 2.5, -34 + Math.abs(i) * 3); ctx.lineTo(4 + i * 7, -44 + Math.abs(i) * 4); ctx.lineTo(4 + i * 6 + 2.5, -34 + Math.abs(i) * 3); ctx.closePath(); fs(ctx, '#1a1210', OL); }
  rr(ctx, -14, -24, 36, 4, 1.5); fs(ctx, '#140c0a', OL);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,140,40,.5)'; circ(ctx, 14, -31, 8); ctx.restore();
  ctx.beginPath(); ctx.arc(14, -31, 4, 0, TAU); fs(ctx, '#ffb040', OL);
};
MOLE_FX[3].erupt = function (e, rage) {
  // Lavafontänen rund um den Austrittspunkt
  const n = rage ? 5 : 3;
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), d = rand(60, 150);
    addHz({ type: 'circle', x: clamp(e.x + Math.cos(a) * d, R.x + 40, R.x + R.w - 40), y: clamp(e.y + Math.sin(a) * d, R.y + 40, R.y + R.h - 40), r: 48, t: 0.9 + i * 0.2, dmg: e.dmg * 0.8, rgb: '255,110,30' }); }
};

/* ---------- Boss-Waffen ---------- */
// [key, Boss (m1–m3 = Maulwurf, sonst Level), Basis, Name, Beschreibung, Farbe, Effekt, Set-Outfit, Set-Name]
const BW_DEF = [
  ['wuehlerklaue', 'm1', 'pick', 'Wühlerklaue', 'Grabkralle des Wühlers – reißt Erdbrocken heraus', '#c89a5a', 'quake', 'miner', 'Tiefengräber'],
  ['glimmzahn', 'm2', 'dagger', 'Glimmzahn', 'Kristallzahn, der in funkelnde Splitter zerspringt', '#8fe8ff', 'shards', 'crystal', 'Kristallherz'],
  ['aschegraeber', 'm3', 'axe', 'Aschegräber', 'Glühende Grabschaufel – setzt alles in Brand', '#ff7a2a', 'flame', 'smith', 'Essenglut'],
  ['brokkhammer', 1, 'hammer', 'Brokks Felsenhammer', 'Der Hammer des Felsenkönigs – gewaltige Schockwelle', '#d8b070', 'quake', 'king', 'Felsenthron'],
  ['kolossprisma', 2, 'froststaff', 'Kolossprisma', 'Prismenkern des Kolosses – Splitterexplosion', '#9af0ff', 'shards', 'starforged', 'Sternenprisma'],
  ['glutfaustkern', 3, 'firestaff', 'Glutfausts Kern', 'Lodernder Kern – riesige Feuerexplosion', '#ff5a1a', 'flame', 'magma', 'Glutlords Erbe'],
  ['durgrimbolzen', 4, 'crossbow', 'Durgrims Runenarmbrust', 'Runenbolzen entladen sich in Runenlicht', '#ffcf6b', 'rune', 'rune', 'Runenschmiede'],
  ['hrimgarspeer', 5, 'spear', 'Hrimgars Eisspeer', 'Riesenspeer aus ewigem Eis', '#bfe8ff', 'frost', 'frost', 'Ewiger Reif'],
  ['nidgrimfoliant', 6, 'grimoire', 'Nidgrims Dornenfoliant', 'Dornenranken suchen ihr Ziel', '#b6ff7a', 'thorn', 'yggdrasil', 'Wurzelpakt'],
  ['totenlaterne', 7, 'stormstaff', 'Laterne der Totenkönigin', 'Seelenblitze springen weit', '#6affc0', 'soul', 'helwalker', 'Helheims Ruf'],
  ['thrymgarfels', 8, 'bomb', 'Thrymgars Felsbrocken', 'Ein ganzer Berg als Wurfgeschoss', '#b0a090', 'quake', 'jarl', 'Bergjarl'],
  ['surtrstab', 9, 'firestaff', 'Surtrs Flammenschwert', 'Brennende Klinge aus Muspelheim', '#ff6a1a', 'flame', 'ragnarok', 'Weltenbrand'],
  ['wandelrad', 10, 'disc', 'Lokis Wandelrad', 'Ein Rad, das sich nie entscheiden kann', '#7aff9a', 'trick', 'loki', 'Trug und List'],
  ['gjallarspeer', 11, 'spear', 'Heimdalls Gjallarspeer', 'Strahlender Speer der Brückenwacht', '#fff0a0', 'rainbow', 'ahnenwaechter', 'Wacht der Ahnen'],
  ['fenrirfang', 12, 'axe', 'Fenrirs Fangaxt', 'Gesprengte Ketten, wölfische Wucht', '#ff5a3a', 'wolf', 'berserk', 'Wolfsblut'],
  ['vanagordorn', 13, 'crossbow', 'Vanagors Dornbogen', 'Blütenbolzen voller Gift', '#ffe08a', 'thorn', 'nornen', 'Schicksalsgarten'],
  ['solrunzepter', 14, 'stormstaff', 'Sólruns Strahlzepter', 'Licht, das in Ketten springt', '#fff4a0', 'rainbow', 'dawn', 'Morgenlicht'],
  ['dvalinamboss', 15, 'hammer', 'Dvalins Schattenamboss', 'Schwarzer Amboss voller Schattenrunen', '#b07aff', 'rune', 'shadow', 'Schattenschmiede'],
  ['aurgelmirfrost', 16, 'grimoire', 'Aurgelmirs Urfrost', 'Frost aus der Zeit vor der Zeit', '#9ad8ff', 'frost', 'mondwanderer', 'Urnacht'],
];
const BW = {}, BW_BY_REF = {}, BW_KEYS = [];
function bwTier(ref) { const c = typeof ref === 'string' ? 1 : ref; return c <= 5 ? 2 : c <= 11 ? 3 : 4; }
function bwBossName(ref) { return typeof ref === 'string' ? MOLE_PAL[+ref.slice(1)].name : CHAPTERS[ref - 1].boss; }
function bwNeed(ref) { return typeof ref === 'string' ? 4 : ref <= 5 ? 5 : ref <= 11 ? 6 : 7; }
for (const [k, ref, base, name, desc, tint, fx, outfit, setName] of BW_DEF) {
  const B = WTYPES[base], rar = bwTier(ref), ci = typeof ref === 'string' ? 0 : ref;
  const w = Object.assign({}, B, { name, desc: desc + ' · langsam, aber wuchtig', ic: `{w_${k}}`, base, tint, slot: true, bossW: true, bfx: fx, col: B.proj === 'orb' ? tint : (B.col ? tint : tint) });
  w.atk = +(B.atk * 1.85 * (1 + ci * 0.03)).toFixed(3);
  w.aspd = +Math.max(0.34, B.aspd * 0.6).toFixed(3);
  if (!w.aoe) w.aoe = { r: 52, mul: 0.45 };
  w.crit = (B.crit || 0) + 0.05;
  WTYPES[k] = w; LEGEND_NAMES[k] = name; MYTHIC_NAMES[k] = name;
  BW[k] = { key: k, ref, rar, outfit, setName, fx, tint, elem: fx === 'flame' ? 'fire' : fx === 'frost' ? 'ice' : 'bolt' };
  BW_BY_REF[ref] = k; BW_KEYS.push(k);
}
/* Set-Boni: Boss-Waffe + passendes Outfit */
const SET_BONUS = { 2: { atk: 0.1, hp: 0.1, crit: 0, aspd: 0 }, 3: { atk: 0.15, hp: 0.15, crit: 0.05, aspd: 0 }, 4: { atk: 0.2, hp: 0.2, crit: 0.08, aspd: 0.05 } };
function setBonusTxt(r) { const S = SET_BONUS[r]; return [`+${S.atk * 100} % Angriff`, `+${S.hp * 100} % Leben`, S.crit ? `+${S.crit * 100} % Krit` : '', S.aspd ? `+${S.aspd * 100} % Tempo` : ''].filter(Boolean).join(', '); }
function activeSet() { const it = equippedItem(), B = it && BW[it.type]; return B && save.outfit === B.outfit ? B : null; }
function setOfOutfit(oid) { return BW_KEYS.map(k => BW[k]).find(B => B.outfit === oid) || null; }
{
  const _bs = baseStats;
  baseStats = function () {
    const b = _bs.apply(this, arguments);
    try {
      const B = b && b.item && BW[b.item.type];
      if (B && save.outfit === B.outfit) { const S = SET_BONUS[B.rar]; b.atk *= 1 + S.atk; b.hp = Math.round(b.hp * (1 + S.hp)); b.crit += S.crit; b.aspd *= 1 + S.aspd; b.set = B; }
    } catch (e) { }
    return b;
  };
}
function makeBossItem(k) { const B = BW[k]; const it = { uid: save.nextUid++, type: k, rar: B.rar, lvl: 1 }; if (B.rar >= 3) it.elem = B.elem; return it; }

/* ---------- Boss-Splitter & seltene Drops ---------- */
function bossRefOf(e) { if (e.type === 'mole') return 'm' + (e.mv || 1); if ((e.type === 'king' || e.type === 'lord') && run && CHAPTERS[run.ch - 1]) return run.ch; return null; }
{
  const _ke = killEnemy;
  killEnemy = function (e) {
    const r = _ke.apply(this, arguments);
    try {
      if (e._bwDone) return r; e._bwDone = 1;
      const ref = run ? bossRefOf(e) : null;
      const k = ref !== null && BW_BY_REF[ref];
      if (k) {
        save.bshards = save.bshards || {}; save.bshards[k] = (save.bshards[k] || 0) + 1;
        const need = bwNeed(ref), have = save.bshards[k];
        addText(e.x, e.y - 70, `{bshard} Boss-Splitter ${Math.min(have, need)}/${need}`, BW[k].tint, true);
        const chance = e.type === 'mole' ? 0.06 : 0.08;
        if (Math.random() < chance) {
          const it = makeBossItem(k); dropWeapon(e.x, e.y, it);
          effects.push({ type: 'ring', x: e.x, y: e.y, r: 150, life: 0.9, max: 0.9, col: hexRgb(BW[k].tint) });
          effects.push({ type: 'ring', x: e.x, y: e.y, r: 90, life: 0.6, max: 0.6, col: '255,255,255' });
          shake = Math.max(shake, 10); sfx('loot');
          toast(`{crown} BOSS-WAFFE: ${WTYPES[k].name}!`, BW[k].tint);
        } else if (have === need) toast(`{bshard} Genug Splitter: ${WTYPES[k].name} kann in der Schmiede geschmiedet werden!`, BW[k].tint);
        persist();
      }
    } catch (err) { console.error(err); }
    return r;
  };
}
/* Boss-Ankündigung nennt die mögliche Boss-Waffe und das passende Set */
{
  const _br = buildRoom;
  buildRoom = function () {
    _br.apply(this, arguments);
    try {
      const b = enemies.find(e => e.type === 'mole' || e.type === 'king' || e.type === 'lord'); const ref = b && bossRefOf(b), k = ref !== null && ref !== undefined && BW_BY_REF[ref];
      const r0 = run, rm0 = run && run.room; if (k) setTimeout(() => { if (state === 'play' && run === r0 && run.room === rm0) toast(`{bshard} Beute möglich: ${WTYPES[k].name} · Set mit „${OUTFIT[BW[k].outfit].name}“`, BW[k].tint); }, 1600);
    } catch (e) { }
  };
}

/* ---------- Icon: Boss-Splitter ---------- */
UI.bshard = g => {
  g.save(); g.rotate(0.2);
  g.beginPath(); g.moveTo(0, -15); g.lineTo(9, -3); g.lineTo(5, 13); g.lineTo(-6, 12); g.lineTo(-10, -2); g.closePath(); g.lineWidth = 2.2; fs(g, lgrad(g, '#ffe9a0', '#c8402a'), OL);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.4; ln(g, -3, -8, 1, 6); g.fillStyle = '#fff'; circ(g, -2, -6, 1.4);
  g.beginPath(); g.moveTo(-5, -1); g.lineTo(-2, -4); g.lineTo(1, -1); g.lineTo(-2, 2); g.closePath(); g.fillStyle = '#ff3a2a'; g.fill();
  g.restore();
};
UI.crown = UI.crown || (g => { g.beginPath(); g.moveTo(-14, 9); g.lineTo(-15, -8); g.lineTo(-7, 0); g.lineTo(0, -12); g.lineTo(7, 0); g.lineTo(15, -8); g.lineTo(14, 9); g.closePath(); g.lineWidth = 2.2; fs(g, lgrad(g, '#fff0a0', '#c9921a'), OL); });
UI.set = g => {
  // zwei verbundene Ringe
  for (const [x, c] of [[-6, '#ffcf3a'], [6, '#7fd0ff']]) { g.beginPath(); g.arc(x, 0, 9, 0, TAU); g.lineWidth = 5; g.strokeStyle = OL; g.stroke(); g.lineWidth = 3; g.strokeStyle = c; g.stroke(); }
};

/* ---------- Boss-Waffen sehen besonders aus ---------- */
{
  const _dws = drawWeaponShape;
  drawWeaponShape = function (g, type, metal, elemCol) {
    const B = BW[type];
    if (!B) return _dws(g, type, metal, elemCol);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.55; g.drawImage(glowSpr(B.tint), -26, -26, 52, 52); g.restore();
    _dws(g, type, metal, elemCol);
    // kleine Krone als Boss-Marke
    g.save(); g.translate(-11, 11); g.scale(0.28, 0.28); UI.crown(g); g.restore();
  };
  const _ds = drawShot;
  drawShot = function (s) {
    const B = BW[s.kind];
    if (B && GFX.quality) {
      const k = (time * 3 + s.t * 4) % TAU;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; ctx.drawImage(glowSpr(B.tint), s.x - 30, s.y - 30, 60, 60);
      ctx.strokeStyle = B.tint; ctx.lineWidth = 2; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(s.x, s.y, 20, k, k + 2.2); ctx.stroke(); ctx.beginPath(); ctx.arc(s.x, s.y, 20, k + Math.PI, k + Math.PI + 2.2); ctx.stroke();
      ctx.restore();
      if (Math.random() < 0.5) amb.push({ k: B.fx === 'flame' ? 'ember' : 'sparkle', x: s.x + rand(-6, 6), y: s.y + rand(-6, 6), vx: rand(-20, 20), vy: rand(-30, 10), life: 0.45, max: 0.45, col: B.tint });
    }
    return _ds(s);
  };
  const _he = hitEnemy;
  hitEnemy = function (e, s) {
    const r = _he.apply(this, arguments);
    const B = s && BW[s.kind];
    if (B) {
      effects.push({ type: 'ring', x: e.x, y: e.y, r: 60, life: 0.35, max: 0.35, col: hexRgb(B.tint) });
      spark(e.x, e.y, B.tint, 10, 220, 3, 0.4); shake = Math.max(shake, 2.5);
    }
    return r;
  };
}

/* ---------- Anzeige: Sammlung, Waffen-Details, Garderobe, Lager ---------- */
{
  const _ac = armCollection;
  armCollection = function () {
    let html = _ac();
    const best = {}; for (const i of save.inv) best[i.type] = Math.max(best[i.type] ?? -1, i.rar);
    const cell = k => { const wt = WTYPES[k], own = best[k] !== undefined;
      return `<div class="ctile${own ? ' r' + BW[k].rar : ' miss'}">${weaponCanvas({ type: k, rar: BW[k].rar }, 52)}<div><b>${own ? wt.name : '???'}</b><span class="small">${bwBossName(BW[k].ref)}</span></div></div>`; };
    html += `<div class="collSec ch" style="--ac:#ff6a4a"><div class="collT"><span class="ic">{crown}</span><span><b>Boss-Waffen</b><br><span class="small">selten von Bossen oder aus Boss-Splittern in der Schmiede</span></span></div><div class="collGrid two">${BW_KEYS.map(cell).join('')}</div></div>`;
    return html;
  };
  const _wd = renderWeaponDetail;
  renderWeaponDetail = function (uid) {
    _wd(uid);
    const it = save.inv.find(i => i.uid === uid), B = it && BW[it.type]; if (!B) return;
    const o = OUTFIT[B.outfit], on = save.outfit === B.outfit, own = save.outfits.includes(B.outfit);
    const box = document.createElement('div'); box.className = 'setBox' + (on ? ' on' : '');
    box.innerHTML = `<div class="setHead">{set} Set „${B.setName}“ ${on && it.uid === save.equip ? '<span class="setOn">AKTIV</span>' : ''}</div>
      <div class="setRow"><canvas class="ocv" width="64" height="64" data-o="${o.id}"></canvas><span>{blade} <b>${WTYPES[it.type].name}</b><br>+ {helmet} <b>${o.name}</b>${own ? '' : ' <span class="small">(noch nicht im Besitz)</span>'}</span></div>
      <div class="setTxt">Bonus: ${setBonusTxt(B.rar)}</div>
      <div class="small">${B.alien ? 'Alien-Waffe aus dem Pyramidenschiff · Traktorstrahl bei jedem Treffer · Antigrav: verlangsamt · Sternenstrahl: alle paar Treffer schlägt das Mutterschiff mit Schockwelle ein' : B.ritual ? 'Ritual-Waffe aus der Blutkammer · Blutpakt: Treffer heilen 2 % Leben · Blutrausch: jeder Kill +4 % Schaden (bis 10×)' : `Boss-Waffe von ${bwBossName(B.ref)} · langsamer Angriff, dafür riesiger Schaden`}</div>
      ${own && !on ? `<button class="btn green mini" id="setWear">{helmet} ${o.name} anziehen</button>` : ''}`;
    const wd = $('pageBody').querySelector('.statgrid'); if (wd) wd.after(box); else $('pageBody').appendChild(box);
    paintCanvases(box, true);
    const bw = $('setWear'); if (bw) bw.onclick = () => { save.outfit = B.outfit; persist(); sfx('buy'); renderPage(); };
  };
  const _rw = renderWardrobe;
  renderWardrobe = function () {
    _rw();
    $('pageBody').querySelectorAll('.ocard').forEach(c => {
      const cv_ = c.querySelector('canvas.ocv'), oid = cv_ && cv_.dataset.o, B = oid && setOfOutfit(oid); if (!B) return;
      const have = save.inv.some(i => i.type === B.key), on = activeSet() === B;
      const d = document.createElement('div'); d.className = 'setTag' + (on ? ' on' : have ? ' have' : '');
      d.innerHTML = `{set} Set mit ${WTYPES[B.key].name}${on ? ' · AKTIV' : ''}`;
      const b = c.querySelector('.small'); if (b) b.after(d); else c.appendChild(d);
    });
    const top = document.createElement('button'); top.className = 'btn gold setsBtn'; top.innerHTML = '{set} Alle Sets ansehen';
    top.onclick = () => { sfx('coin'); openSets(); };
    $('pageBody').prepend(top);
  };
}
/* Sets-Übersicht */
function openSets() {
  const rows = BW_KEYS.concat(typeof RIT_KEYS !== 'undefined' ? RIT_KEYS : [], typeof ALN_KEYS !== 'undefined' ? ALN_KEYS : []).map(k => {
    const B = BW[k], o = OUTFIT[B.outfit], haveW = save.inv.some(i => i.type === k), haveO = save.outfits.includes(B.outfit), on = activeSet() === B;
    const sh = (save.bshards || {})[k] || 0, need = B.ritual || B.alien ? 0 : bwNeed(B.ref);
    return `<div class="setLine${on ? ' on' : ''}" style="--rc:${RARITY[B.rar].col}">
      <div class="setPair">${weaponCanvas({ type: k, rar: B.rar }, 52)}<b>+</b><canvas class="ocv" width="52" height="52" data-o="${o.id}"></canvas></div>
      <div class="setInfo"><b style="color:${RARITY[B.rar].col}">${B.setName}</b>${on ? ' <span class="setOn">AKTIV</span>' : ''}<br>
        <span class="small">${haveW ? '{check}' : '{lock}'} ${WTYPES[k].name} · ${haveO ? '{check}' : '{lock}'} ${o.name}</span><br>
        <span class="setTxt">${setBonusTxt(B.rar)}</span><br><span class="small">${B.alien ? 'Fundort: Pyramidenschiff (Kornkreis in Kapitel 2)' : B.ritual ? 'Fundort: Blutkammer hinter dem Pentagramm' : `Boss: ${bwBossName(B.ref)} · {bshard} ${Math.min(sh, need)}/${need}`}</span></div></div>`;
  }).join('');
  showPanel('{set} Sets: Waffe + Outfit', `<div class="hint">Trägst du eine <b>Boss-Waffe</b> zusammen mit dem passenden <b>Outfit</b>, bekommst du einen Set-Bonus. Boss-Waffen lassen Bosse selten fallen – oder du sammelst <b>Boss-Splitter</b> {bshard} und schmiedest sie in der <b>Schmiede</b>.</div>${rows}`,
    [{ label: '{forge} Zur Schmiede', cls: 'gold', fn: () => { hidePanel(); openForge(); } }, { label: 'Schließen', fn: hidePanel }]);
  paintCanvases($('panelBody'), true);
}
/* Lager: Set-Anzeige auf den Ausrüstungs-Tafeln */
{
  const _ep = equipPlates;
  equipPlates = function () {
    let h = _ep(); const B = activeSet();
    if (B) h += `<div class="setBadge" style="--rc:${B.tint}">{set} Set „${B.setName}“ aktiv · ${setBonusTxt(B.rar)}</div>`;
    else { const it = equippedItem(), W_ = it && BW[it.type], S = setOfOutfit(save.outfit);
      if (W_) h += `<div class="setBadge off">{set} Mit „${OUTFIT[W_.outfit].name}“ wird das Set „${W_.setName}“ aktiv</div>`;
      else if (S) h += `<div class="setBadge off">{set} Dein Outfit passt zur Boss-Waffe „${WTYPES[S.key].name}“</div>`; }
    return h;
  };
}
