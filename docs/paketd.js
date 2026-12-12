'use strict';
/* ================= 6.1 · Paket D: weniger, aber einzigartige Waffen · Outfit-Effekte · Rüstungssets ================= */

/* ---------- 1) Waffen: pro Kapitel eine Signatur-Waffe mit eigener Mechanik ---------- */
const PD_SIG = {
  grubenlunte: 'Kettensprengung: Jede Explosion wirft 2 Mini-Ladungen nach',
  kristalldolch: 'Splitterfächer: Jeder 5. Wurf wird ein Fächer aus 5 Dolchen',
  glutbeil: 'Glutbruch: Treffer auf brennende Gegner entladen den Brand auf einen Schlag',
  ahnenhammer: 'Ahnenamboss: Jeder 4. Treffer lässt einen Runenamboss niederkrachen',
  eisspeer: 'Frostbiss: Bereits verlangsamte Gegner frieren kurz ein',
  dornenrad: 'Wachsende Dornen: +15 % Schaden für jeden Gegner, den das Rad im selben Flug trifft',
  totenstab: 'Seelenernte: Kills setzen eine Seele frei, die den nächsten Gegner jagt',
  riesenhacke: 'Erzader: Kills haben 18 % Chance auf einen Goldbrocken',
  funkenstab: 'Funkenregen: Einschläge versprühen 4 brennende Funken',
  trugklingen: 'Trugbild: 30 % Chance, dass ein Doppelgänger mitwirft',
  brueckenbogen: 'Bifröststrahl: Kritische Bolzen springen als Regenbogen auf 5 Gegner',
  wolfsaxt: 'Rudeljagd: Jeder 3. Treffer auf denselben Gegner wird zum Wolfsbiss (2,5×)',
  wanenbogen: 'Lebensdorn: Ein Teil des Schadens heilt dich',
  sonnenzepter: 'Mittagssonne: Alle 4 s ruft ein Schuss einen Sonnenstrahl herab',
  russbombe: 'Rußwolke: Explosionen hinterlassen eine giftige, lähmende Wolke',
  leerenrad: 'Leerensog: Das Rad zieht Gegner in seiner Nähe an',
};
// fast gleiche Kapitel-Varianten: bleiben spielbar, droppen aber nicht mehr
const PD_RETIRED = { kupferhacke: 'grubenlunte', prismastab: 'kristalldolch', magmaschleuder: 'glutbeil', runenarmbrust: 'ahnenhammer', nebelzepter: 'eisspeer',
  wurzelfoliant: 'dornenrad', seelendolche: 'totenstab', gletscherspeer: 'riesenhacke', flammenaxt: 'funkenstab', spiegelrad: 'trugklingen',
  regenbogenspeer: 'brueckenbogen', daemmerstab: 'wolfsaxt', bluetenfoliant: 'wanenbogen', lichtspeer: 'sonnenzepter', schattenhammer: 'russbombe', urfoliant: 'leerenrad' };
for (const k in PD_SIG) if (WTYPES[k]) { WTYPES[k].sig = PD_SIG[k]; WTYPES[k].desc += ' · ✦ ' + PD_SIG[k]; }
for (const k in PD_RETIRED) if (WTYPES[k]) { WTYPES[k].retired = true; WTYPES[k].desc += ' · Sammlerstück (droppt nicht mehr)'; }
const PD_SIG_OF_CH = {};
for (const k in PD_SIG) if (WTYPES[k] && WTYPES[k].ch) PD_SIG_OF_CH[WTYPES[k].ch] = k;
CHAPTERS.forEach((C, i) => {
  const sig = PD_SIG_OF_CH[i + 1]; if (!sig || !C.chest) return;
  const ret = Object.keys(PD_RETIRED).find(r => PD_RETIRED[r] === sig);
  C.chest.types = [sig, sig, ret ? bk(ret) : bk(sig)];
});
{
  const _rw = rollWeapon;
  rollWeapon = function (minRar = 0, luck = 0, types = null, chOv = 0) {
    let pool = types && types.length ? types.map(t => PD_RETIRED[t] && WTYPES[PD_RETIRED[t]] ? PD_RETIRED[t] : t) : null;
    if (!pool) {
      pool = BASE_TYPES.filter(t => !PD_RETIRED[t]);
      const ch = run && state !== 'menu' && !run.endless ? run.ch : 0;
      if (ch && Math.random() < 0.1) { const s = PD_SIG_OF_CH[ch]; pool = s ? [s] : (CH_WEAPONS[ch] || pool).filter(t => !PD_RETIRED[t]); if (!pool.length) pool = BASE_TYPES.slice(); }
    }
    return _rw(minRar, luck, pool, chOv);
  };
}

/* ---------- 2) Outfit-Effekte ---------- */
const PD_PERK = {
  miner: 'Glückspilz: 5 % Chance auf Extra-Gold pro Kill',
  rune: 'Runenschlag: Jeder 10. Treffer löst eine Runenexplosion aus',
  shadow: 'Schattenschritt: Nach einem Treffer 2 s +40 % Tempo',
  crystal: 'Kristallhaut: Jeder 4. Treffer auf dich wird geblockt',
  scout: 'Fährtenleser: Gegner sind beim Betreten eines Raums 2,5 s verlangsamt',
  magma: 'Glutherz: Brennende Gegner nehmen +20 % Schaden',
  king: 'Königstribut: Bosse lassen einen Goldschatz fallen',
  berserk: 'Blutrausch: Jeder Kill +3 % Schaden für 4 s (bis 10×)',
  smith: 'Glühender Stahl: Kritische Treffer setzen Gegner in Brand',
  dawn: 'Morgenrot: Jeder neue Raum heilt 10 % Leben',
  wuerfel: 'Glückswurf: 7 % Chance auf doppelten Schaden',
  mondwanderer: 'Mondschleier: 12 % Chance, einem Treffer auszuweichen',
  jarl: 'Jarlsbanner: +15 % Schaden gegen Elite-Gegner & Bosse',
  frost: 'Frostaura: Gegner in deiner Nähe werden langsamer',
  helwalker: 'Totenpakt: Einmal pro Lauf tödlichen Schaden mit 30 % Leben überleben',
  thunder: 'Donnerschlag: Kritische Treffer lassen einen Blitz überspringen',
  dusk: 'Sternschnuppe: Alle 8 s schlägt ein Stern bei einem Gegner ein',
  goldrausch: 'Goldgier: +1 % Schaden je 100 Gold im Lauf (max. +25 %)',
  nornen: 'Schicksalsfaden: Jeder 7. Treffer ist garantiert kritisch',
  ahnenwaechter: 'Ahnenschild: Alle 12 s ein Schild, das einen Treffer abfängt',
  rabenkundiger: 'Rabenbote: Kills schicken manchmal einen Raben zum nächsten Gegner',
  sonnenknappe: 'Morgensonne: In den ersten 5 s jedes Raums +30 % Schaden',
  eidwaechter: 'Eidschwur: Über 80 % Leben +12 % Schaden',
  yggdrasil: 'Weltenwurzel: Regeneriert ständig Leben',
  ragnarok: 'Weltenbrand: Kills explodieren mit 20 % Chance',
  starforged: 'Sternensplitter: Jeder 5. Wurf feuert 3 zielsuchende Splitter',
  loki: 'Chaosklinge: Jeder Treffer macht zufällig 60–180 % Schaden',
  blutpriester: 'Blutopfer: Jeder Kill heilt 1,5 % Leben',
  allvater: 'Hugins Weisheit: +20 % Erfahrung, Level-Ups heilen 15 %',
  lichtgott: 'Strahlenkranz: Alle 5 s trifft ein Lichtstrahl den stärksten Gegner',
  kriegsherr: 'Schlachtruf: Zu Raumbeginn 4 s +40 % Tempo & +20 % Schaden',
  eisenwald: 'Eisenhaut: −10 % erlittener Schaden',
  sturmadler: 'Sturmschwinge: Jeder 6. Wurf entfesselt einen Kettenblitz',
  steinherz: 'Steinherz: Unter 30 % Leben −35 % erlittener Schaden',
  utgard: 'Gaukelspiel: 10 % der Treffer erwischen nur ein Trugbild',
};
for (const o of OUTFITS) if (PD_PERK[o.id] && !o.perk) {
  o.perk = PD_PERK[o.id];
  o.bonusTxt = (o.bonusTxt && o.bonusTxt !== 'Kein Bonus' ? o.bonusTxt + ' · ' : '') + '✦ ' + o.perk;
}

/* ---------- 3) Rüstungssets: eigenes Design + Set-Effekt je Stufe ---------- */
const PD_ARM = [
  { fx: 'Kein Set-Effekt', col: '#7a5232' },
  { fx: 'Ringgeflecht: +4 % Ausweichen', col: '#9aa3ab' },
  { fx: 'Eisenwall: Nach einem Treffer länger unverwundbar', col: '#7f8b96' },
  { fx: 'Mithrilglanz: +6 % Wurftempo', col: '#bfe0ff' },
  { fx: 'Ahnenzorn: Treffer auf dich lösen eine Runenexplosion aus', col: '#ffcf6b' },
  { fx: 'Glutkern: Gegner direkt neben dir fangen Feuer', col: '#ff7a2a' },
  { fx: 'Sternenschild: Jeder 6. Treffer wird komplett geblockt', col: '#8ad8ff' },
  { fx: 'Einherjer: Einmal pro Lauf Wiederauferstehung mit 40 % Leben', col: '#fff0b0' },
];
ARMORS.forEach((a, i) => { if (PD_ARM[i]) a.fx = PD_ARM[i].fx; });
function pdArmT() { return clamp(save.forge.armor | 0, 0, ARMORS.length - 1); }

/* ---------- Laufzeit-Zustand ---------- */
let PD = { run: null };
function pdState() {
  if (PD.run !== run) PD = { run, hurtN: 0, hitN: 0, vol: 0, ham: 0, sunT: 0, starT: 4, lightT: 3, auraT: 0, frostT: 0, shield: true, shT: 0, hasteT: 0, rallyT: 0,
    bStack: 0, bT: 0, roomT: 0, lsBank: 0, lvl: p ? p.level : 1, strikes: [], zones: [], depth: 0, kind: null, lastCrit: false, norn: 0 };
  return PD;
}
const pdO = () => save.outfit;
function pdBlock(txt, col) {
  p.inv = 0.45; addText(p.x, p.y - 30, txt, col, true); spark(p.x, p.y, col, 10, 170, 2.5, 0.35);
  effects.push({ type: 'ring', x: p.x, y: p.y, r: 30, life: 0.3, max: 0.3, col: hexRgb(col) }); sfx('zap');
}
function pdHeal(f) { if (!p || p.hp <= 0) return; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * f * (p.healMul || 1)); }
function pdShot(x, y, a, kind, o) {
  if (pshots.length > 110) return null;
  const sp = (o && o.spd) || 460, life = (o && o.life) || 0.8;
  const s = { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: (o && o.r) || 6, spin: rand(0, TAU), kind, bounce: 0, rico: 0, pierce: false, hit: new Set((o && o.skip) || []),
    life, life0: life, t: 0, out: 0, back: false, dm: (o && o.dm) || 0.5, homing: !!(o && o.homing), bomb: false, shard: true };
  pshots.push(s); return s;
}
function pdStrike(x, y, delay, r, d, col, kind) { pdState().strikes.push({ x, y, t: delay, t0: delay, r, d, col, kind }); }

/* Spielerschaden: Outfit-Multiplikatoren */
{
  const _pdm = playerDamage;
  playerDamage = function () {
    const r = _pdm.apply(this, arguments);
    if (!run || !p || !r || typeof r.d !== 'number') return r;
    const S = pdState(), o = pdO(); let m = 1;
    if (o === 'berserk') m *= 1 + 0.03 * S.bStack;
    if (o === 'wuerfel' && Math.random() < 0.07) m *= 2;
    if (o === 'loki') m *= rand(0.6, 1.8);
    if (o === 'eidwaechter' && p.hp > p.maxHp * 0.8) m *= 1.12;
    if (o === 'goldrausch') m *= 1 + Math.min(0.25, (run.gold || 0) / 10000);
    if (o === 'sonnenknappe' && S.roomT < 5) m *= 1.3;
    if (o === 'kriegsherr' && S.rallyT > 0) m *= 1.2;
    if (o === 'nornen' && !r.crit && ++S.norn % 7 === 0) { r.crit = true; m *= p.critMul || 2; }
    r.d *= m; S.lastCrit = !!r.crit;
    return r;
  };
}
{
  const _pde = damageEnemy;
  damageEnemy = function (e, d, crit, silent) {
    if (run && e) { const o = pdO();
      if (o === 'jarl' && (e.boss || e.elite)) d *= 1.15;
      if (o === 'magma' && e.burn > 0) d *= 1.2; }
    return _pde.call(this, e, d, crit, silent);
  };
}

/* Treffer: Signatur-Waffen + Outfits */
{
  const _pdh = hitEnemy;
  hitEnemy = function (e, s) {
    if (!run || !p || !e) return _pdh.apply(this, arguments);
    const S = pdState(), kind = (s && s.kind) || p.wtype, burn0 = e.burn || 0, slow0 = e.slow || 0, prevKind = S.kind;
    S.kind = kind;
    const r = _pdh.apply(this, arguments);
    try { pdOnHit(S, kind, e, s, burn0, slow0); } catch (err) { /* nie den Kampf stoppen */ }
    S.kind = prevKind;
    return r;
  };
}
function pdOnHit(S, kind, e, s, burn0, slow0) {
  const main = !(s && s.shard), A = p.atk * cheats().dmgMul;
  switch (kind) {
    case 'glutbeil':
      if (burn0 > 0 && e.hp > 0 && !(e.pdGlut > time)) {
        e.pdGlut = time + 1.2; damageEnemy(e, A * 1.3, false, true);
        effects.push({ type: 'ring', x: e.x, y: e.y, r: 34, life: 0.25, max: 0.25, col: '255,140,40' }); spark(e.x, e.y, '#ffb040', 8, 160, 3, 0.35);
      } break;
    case 'ahnenhammer':
      if (main && ++S.ham % 4 === 0) { pdStrike(e.x, e.y, 0.28, 95, A * 1.4, '255,207,107', 'anvil'); } break;
    case 'eisspeer':
      if (slow0 > 0 && e.hp > 0 && !(e.frozen > 0)) { e.frozen = e.boss ? 0.3 : 0.8; spark(e.x, e.y, '#e0f6ff', 6, 120, 2.5, 0.3); } break;
    case 'dornenrad':
      if (s && main) s.dm = Math.min(3, (s.dm || 1) * 1.15); break;
    case 'brueckenbogen':
      if (S.lastCrit && main) { chainBolt(e, A * 0.8, 5); for (const c of ['#ff6a6a', '#ffd86a', '#8aff8a', '#8ad8ff', '#c08aff']) spark(e.x, e.y, c, 2, 180, 2.5, 0.35); } break;
    case 'wolfsaxt':
      e.pdWolf = (e.pdWolf || 0) + 1;
      if (e.pdWolf % 3 === 0 && e.hp > 0) { damageEnemy(e, A * 2.5, true); spark(e.x, e.y, '#ff5a3a', 10, 200, 3, 0.35);
        effects.push({ type: 'ring', x: e.x, y: e.y, r: e.r + 14, life: 0.22, max: 0.22, col: '255,90,58' }); } break;
    case 'wanenbogen': {
      const h = Math.min(S.lsBank, A * 0.04); if (h > 0) { S.lsBank -= h; p.hp = Math.min(p.maxHp, p.hp + h * (p.healMul || 1)); } break; }
    case 'funkenstab':
      if (main) { const a0 = rand(0, TAU); for (let i = 0; i < 4; i++) { const f = pdShot(e.x, e.y, a0 + i * TAU / 4, 'funkenstab', { spd: 330, life: 0.4, r: 5, dm: 0.3, skip: [e] }); if (f) f.pdSpark = true; } } break;
  }
  const o = pdO();
  if (o === 'rune' && ++S.hitN % 10 === 0) { explode(e.x, e.y, 70, A * 1.2, '111,211,255'); effects.push({ type: 'rune', x: e.x, y: e.y, life: 0.5, max: 0.5 }); }
  if (o === 'thunder' && S.lastCrit && main) { chainBolt(e, A * 0.6, 2); }
  if (o === 'smith' && S.lastCrit) { e.burn = 3; e.burnDps = Math.max(e.burnDps || 0, A * 0.3); }
}

/* Bomben: Kettensprengung / Rußwolke */
{
  const _pdd = detonate;
  detonate = function (s) {
    const r = _pdd.apply(this, arguments);
    if (run && p && s && !s.shard) {
      const A = p.atk * cheats().dmgMul;
      if (s.kind === 'grubenlunte') for (const sx of [-1, 1]) pdStrike(s.x + sx * rand(30, 46), s.y + rand(-22, 22), 0.32 + Math.random() * 0.12, 44, A * 0.55, '216,176,96', 'mini');
      if (s.kind === 'russbombe') { const Z = pdState().zones; if (Z.length > 5) Z.shift(); Z.push({ x: s.x, y: s.y, r: 80, life: 2.6, max: 2.6, tick: 0 }); }
    }
    return r;
  };
}

/* Würfe: Fächer, Doppelgänger, Sonnenstrahl, Outfit-Würfe */
{
  const _pdf = fireVolley;
  fireVolley = function (t) {
    if (!run || !p || fireVolley.pdIn) return _pdf.apply(this, arguments);
    const S = pdState(), n0 = pshots.length, wt = p.wtype;
    fireVolley.pdIn = true;
    let r; try { r = _pdf.apply(this, arguments); } finally { fireVolley.pdIn = false; }
    const fresh = pshots.slice(n0).filter(s => !s.shard);
    S.vol++;
    if (wt === 'kristalldolch' && S.vol % 5 === 0 && fresh[0]) {
      const s0 = fresh[0], a = Math.atan2(s0.vy, s0.vx), sp = Math.hypot(s0.vx, s0.vy);
      for (const da of [-0.44, -0.22, 0.22, 0.44]) if (pshots.length < 120) pshots.push(Object.assign({}, s0, { vx: Math.cos(a + da) * sp, vy: Math.sin(a + da) * sp, hit: new Set(), spin: rand(0, TAU) }));
      spark(p.x, p.y, '#bff4ff', 8, 150, 2.5, 0.3);
    }
    if (wt === 'trugklingen' && Math.random() < 0.3 && t) {
      const side = Math.random() < 0.5 ? -1 : 1, a = Math.atan2(t.y - p.y, t.x - p.x), ox = p.x + Math.cos(a + side * Math.PI / 2) * 46, oy = p.y + Math.sin(a + side * Math.PI / 2) * 46;
      const aa = Math.atan2(t.y - oy, t.x - ox);
      for (const s0 of fresh.slice(0, 4)) { const sp = Math.hypot(s0.vx, s0.vy); if (pshots.length < 120) pshots.push(Object.assign({}, s0, { x: ox, y: oy, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, hit: new Set(), dm: (s0.dm || 1) * 0.8 })); }
      S.ghost = { x: ox, y: oy, life: 0.35 }; spark(ox, oy, '#7aff9a', 6, 120, 2.5, 0.3);
    }
    if (wt === 'sonnenzepter' && S.sunT <= 0 && t) { S.sunT = 4; pdStrike(t.x, t.y, 0.55, 85, p.atk * cheats().dmgMul * 2.2, '255,240,160', 'sun'); }
    const o = pdO();
    if (o === 'starforged' && S.vol % 5 === 0) for (let i = 0; i < 3; i++) pdShot(p.x, p.y - 10, rand(0, TAU), 'grimoire', { spd: 380, life: 1.4, r: 6, dm: 0.4, homing: true });
    if (o === 'sturmadler' && S.vol % 6 === 0 && t && t.hp > 0) { chainBolt(t, p.atk * cheats().dmgMul * 0.9, 3); damageEnemy(t, p.atk * cheats().dmgMul * 0.9, false, true); sfx('zap'); }
    return r;
  };
}

/* Kills */
{
  const _pdk = killEnemy;
  killEnemy = function (e) {
    const r = _pdk.apply(this, arguments);
    if (!run || !p || !e) return r;
    const S = pdState(); if (S.depth > 2) return r;
    S.depth++;
    try {
      const A = p.atk * cheats().dmgMul, o = pdO();
      if (S.kind === 'totenstab') { const n = nearestTarget(e.x, e.y, new Set([e]), 380); if (n) { const g = pdShot(e.x, e.y, Math.atan2(n.y - e.y, n.x - e.x), 'totenstab', { spd: 300, life: 1.6, r: 7, dm: 0.7, homing: true, skip: [e] }); if (g) g.pdSoul = true; } }
      if (S.kind === 'riesenhacke' && Math.random() < 0.18) { dropPickup('gold', e.x, e.y, Math.max(2, Math.round((4 + run.ch * 3) * p.goldMul))); spark(e.x, e.y, '#ffd34d', 8, 150, 3, 0.35); }
      if (o === 'miner' && Math.random() < 0.05) dropPickup('gold', e.x, e.y, Math.max(1, Math.round((2 + run.ch) * p.goldMul)));
      if (o === 'king' && e.boss) { for (let i = 0; i < 12; i++) dropPickup('gold', e.x + rand(-20, 20), e.y + rand(-20, 20), Math.round((6 + run.ch * 4) * p.goldMul)); toast('{crown} Königstribut!', '#ffe58a'); }
      if (o === 'berserk') { S.bStack = Math.min(10, S.bStack + 1); S.bT = 4; }
      if (o === 'ragnarok' && Math.random() < 0.2) explode(e.x, e.y, 80, A * 0.9, '255,90,30');
      if (o === 'rabenkundiger' && Math.random() < 0.08) { const n = nearestTarget(e.x, e.y, new Set([e]), 420);
        if (n) { damageEnemy(n, A * 2, true); effects.push({ type: 'bolt', x1: e.x, y1: e.y, x2: n.x, y2: n.y, life: 0.2 }); spark(n.x, n.y, '#2a2a3a', 10, 160, 3, 0.4); } }
      if (o === 'blutpriester') pdHeal(0.015);
    } catch (err) { /* ignore */ }
    S.depth--;
    return r;
  };
}

/* Schaden am Spieler: Blocks, Rüstungs-Sets, Rettungen */
{
  const _pdhp = hurtPlayer;
  hurtPlayer = function (d) {
    if (!run || !p || p.inv > 0 || cheats().god || state !== 'play' || !(d > 0)) return _pdhp.apply(this, arguments);
    const S = pdState(), o = pdO(), A = pdArmT();
    S.hurtN++;
    if (o === 'crystal' && S.hurtN % 4 === 0) return pdBlock('Kristallhaut!', '#8ff0ff');
    if (A >= 6 && S.hurtN % 6 === 0) return pdBlock('Sternenschild!', '#8ad8ff');
    if (o === 'mondwanderer' && Math.random() < 0.12) return pdBlock('Mondschleier!', '#cfd8ff');
    if (o === 'utgard' && Math.random() < 0.1) return pdBlock('Nur ein Trugbild!', '#7aff9a');
    if (o === 'ahnenwaechter' && S.shield) { S.shield = false; S.shT = 12; return pdBlock('Ahnenschild!', '#ffcf6b'); }
    if (o === 'eisenwald') d *= 0.9;
    if (o === 'steinherz' && p.hp < p.maxHp * 0.3) d *= 0.65;
    const lethal = p.hp - d * (1 - (p.armor || 0)) <= 0;
    if (lethal && o === 'helwalker' && !run.pdHel) { run.pdHel = true; p.hp = p.maxHp * 0.3; p.inv = 1.4; pdSave('Totenpakt!', '#6affc0'); return; }
    if (lethal && A >= 7 && !run.pdEin) { run.pdEin = true; p.hp = p.maxHp * 0.4; p.inv = 1.6; pdSave('Einherjer erheben sich!', '#fff0b0'); return; }
    const hp0 = p.hp, r = _pdhp.call(this, d);
    if (p.hp < hp0 && p.hp > 0) {
      if (A >= 2) p.inv += 0.25;
      if (A >= 4) { explode(p.x, p.y, 90, p.atk * cheats().dmgMul * 0.8, '255,207,107'); effects.push({ type: 'rune', x: p.x, y: p.y, life: 0.5, max: 0.5 }); }
      if (o === 'shadow') S.hasteT = 2;
    }
    return r;
  };
}
function pdSave(txt, col) {
  addText(p.x, p.y - 40, txt, col, true); spark(p.x, p.y, col, 26, 260, 3.5, 0.6);
  effects.push({ type: 'ring', x: p.x, y: p.y, r: 120, life: 0.6, max: 0.6, col: hexRgb(col) }); effects.push({ type: 'flash', life: 0.2, max: 0.2 });
  toast(txt, col); sfx('loot'); shake = Math.max(shake, 6);
}

/* Tempo-Buffs (Schatten, Schlachtruf) laufen über den Angriffstempo-Multiplikator */
{
  const _pdb = berserkMul;
  berserkMul = function () {
    let m = _pdb.apply(this, arguments);
    if (run && PD.run === run) { if (PD.hasteT > 0) m *= 1.4; if (PD.rallyT > 0) m *= 1.4; }
    return m;
  };
}
{
  const _pdr = recalc;
  recalc = function () {
    const r = _pdr.apply(this, arguments);
    if (p) { const A = pdArmT();
      if (A >= 1) p.dodge = (p.dodge || 0) + 0.04;
      if (A >= 3) p.atkSpd *= 1.06;
      if (save.outfit === 'allvater') p.xpMul = (p.xpMul || 1) * 1.2; }
    return r;
  };
}
{
  const _pdbr = buildRoom;
  buildRoom = function () {
    const r = _pdbr.apply(this, arguments);
    if (run && p) {
      const S = pdState(), o = pdO(); S.roomT = 0; S.strikes.length = 0; S.zones.length = 0;
      if (o === 'dawn' && run.room > 1) pdHeal(0.1);
      if (o === 'scout') for (const e of enemies) e.slow = Math.max(e.slow || 0, 2.5);
      if (o === 'kriegsherr') S.rallyT = 4;
    }
    return r;
  };
}

/* Pro Frame */
{
  const _pdu = update;
  update = function (dt) {
    const r = _pdu.apply(this, arguments);
    if (state === 'play' && run && p && p.hp > 0) try { pdTick(Math.min(dt, 0.05)); } catch (err) { /* ignore */ }
    return r;
  };
}
function pdTick(dt) {
  const S = pdState(), o = pdO(), A = p.atk * cheats().dmgMul, AT = pdArmT();
  S.roomT += dt; S.sunT -= dt; S.hasteT -= dt; S.rallyT -= dt;
  if ((S.bT -= dt) <= 0) S.bStack = 0;
  S.lsBank = Math.min(p.maxHp * 0.03, S.lsBank + p.maxHp * 0.03 * dt);
  if (!S.shield && (S.shT -= dt) <= 0) S.shield = true;
  if (p.level > S.lvl) { if (o === 'allvater') pdHeal(0.15); S.lvl = p.level; }
  // verzögerte Einschläge
  for (let i = S.strikes.length - 1; i >= 0; i--) {
    const k = S.strikes[i]; k.t -= dt;
    if (k.t <= 0) {
      S.strikes.splice(i, 1);
      explode(k.x, k.y, k.r, k.d, k.col);
      if (k.kind !== 'mini') { effects.push({ type: 'ring', x: k.x, y: k.y, r: k.r * 0.6, life: 0.35, max: 0.35, col: '255,255,255' }); shake = Math.max(shake, k.kind === 'anvil' ? 6 : 4); }
      if (k.kind === 'anvil') effects.push({ type: 'rune', x: k.x, y: k.y, life: 0.6, max: 0.6 });
      S.flashes = S.flashes || []; S.flashes.push({ x: k.x, y: k.y, col: k.col, kind: k.kind, life: 0.3 });
    }
  }
  if (S.flashes) for (let i = S.flashes.length - 1; i >= 0; i--) if ((S.flashes[i].life -= dt) <= 0) S.flashes.splice(i, 1);
  if (S.ghost && (S.ghost.life -= dt) <= 0) S.ghost = null;
  // Rußwolken
  for (let i = S.zones.length - 1; i >= 0; i--) {
    const z = S.zones[i]; z.life -= dt; z.tick -= dt;
    if (z.tick <= 0) { z.tick = 0.5;
      for (const e of enemies) if (e.hp > 0 && !e.under && Math.hypot(e.x - z.x, e.y - z.y) < z.r + e.r) { e.slow = Math.max(e.slow || 0, 0.8); damageEnemy(e, A * 0.22, false, true); } }
    if (z.life <= 0) S.zones.splice(i, 1);
  }
  // Leerensog
  for (const s of pshots) if (s.kind === 'leerenrad' && !s.shard) for (const e of enemies) {
    if (e.hp <= 0 || e.under || e.boss) continue;
    const dx = s.x - e.x, dy = s.y - e.y, dd = Math.hypot(dx, dy);
    if (dd < 110 && dd > 8) { const f = 150 * dt * (1 - dd / 110); e.x += dx / dd * f; e.y += dy / dd * f; }
  }
  // Outfits
  if (o === 'frost' && (S.frostT -= dt) <= 0) { S.frostT = 0.3; for (const e of enemies) if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) < 95 + e.r) e.slow = Math.max(e.slow || 0, 0.45); }
  if (o === 'dusk' && (S.starT -= dt) <= 0) { S.starT = 8; const L = enemies.filter(e => e.hp > 0 && !e.under && !e.passive);
    if (L.length) { const e = pick(L); pdStrike(e.x, e.y, 0.6, 60, A * 1.6, '255,154,232', 'star'); } }
  if (o === 'lichtgott' && (S.lightT -= dt) <= 0) { S.lightT = 5; let best = null;
    for (const e of enemies) if (e.hp > 0 && !e.under && !e.passive && (!best || e.hp > best.hp)) best = e;
    if (best) pdStrike(best.x, best.y, 0.25, 40, A * 3, '255,248,200', 'sun'); }
  if (o === 'yggdrasil') pdHeal(0.005 * dt);
  // Rüstung: Glutkern
  if (AT >= 5 && (S.auraT -= dt) <= 0) { S.auraT = 0.5;
    for (const e of enemies) if (e.hp > 0 && !e.under && Math.hypot(e.x - p.x, e.y - p.y) < 55 + e.r) { e.burn = Math.max(e.burn || 0, 2); e.burnDps = Math.max(e.burnDps || 0, A * 0.2); } }
}

/* Zeichnen: Einschläge, Wolken, Schild, Seelen */
{
  const _pdrd = runeDraw;
  runeDraw = function () {
    const r = _pdrd.apply(this, arguments);
    if (!run || !p || PD.run !== run) return r;
    try { pdDraw(); } catch (err) { /* ignore */ }
    return r;
  };
}
function pdDraw() {
  const S = PD, g = ctx;
  for (const z of S.zones) {
    const a = Math.min(1, z.life / 0.6) * 0.55;
    for (let i = 0; i < 4; i++) { const an = time * 0.6 + i * 1.6, rx = z.x + Math.cos(an) * z.r * 0.35, ry = z.y + Math.sin(an) * z.r * 0.25;
      const gr = g.createRadialGradient(rx, ry, 4, rx, ry, z.r * 0.75); gr.addColorStop(0, `rgba(70,40,110,${a})`); gr.addColorStop(1, 'rgba(40,20,60,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(rx, ry, z.r * 0.75, 0, TAU); g.fill(); }
  }
  for (const k of S.strikes) {
    const f = 1 - k.t / k.t0;
    g.save(); g.strokeStyle = `rgba(${k.col},${0.35 + f * 0.5})`; g.lineWidth = 2; g.setLineDash([6, 5]); g.lineDashOffset = -time * 30;
    g.beginPath(); g.arc(k.x, k.y, k.r * (k.kind === 'mini' ? 0.6 : 1), 0, TAU); g.stroke(); g.setLineDash([]);
    g.fillStyle = `rgba(${k.col},${0.08 + f * 0.18})`; g.beginPath(); g.arc(k.x, k.y, k.r * f, 0, TAU); g.fill();
    if (k.kind === 'sun') { g.globalCompositeOperation = 'lighter'; const w = 6 + f * 18, gr = g.createLinearGradient(k.x - w, 0, k.x + w, 0);
      gr.addColorStop(0, `rgba(${k.col},0)`); gr.addColorStop(0.5, `rgba(${k.col},${0.25 + f * 0.5})`); gr.addColorStop(1, `rgba(${k.col},0)`);
      g.fillStyle = gr; g.fillRect(k.x - w, k.y - 600, w * 2, 600); }
    if (k.kind === 'star') { const sx = k.x + 140 * (1 - f), sy = k.y - 320 * (1 - f); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ff9ae8'), sx - 18, sy - 18, 36, 36);
      g.strokeStyle = `rgba(${k.col},.6)`; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 50, sy - 110); g.stroke(); }
    if (k.kind === 'anvil') { const ay = k.y - 220 * (1 - f) * (1 - f) - 14; g.fillStyle = '#5a5f66'; g.strokeStyle = OL; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(k.x - 18, ay - 8); g.lineTo(k.x + 22, ay - 8); g.lineTo(k.x + 12, ay); g.lineTo(k.x + 8, ay + 8); g.lineTo(k.x + 12, ay + 14); g.lineTo(k.x - 12, ay + 14); g.lineTo(k.x - 8, ay + 8); g.lineTo(k.x - 10, ay); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,207,107,.9)'; g.fillRect(k.x - 4, ay - 5, 8, 2); }
    if (k.kind === 'mini') { g.fillStyle = '#3a2a1a'; circ(g, k.x, k.y, 4); g.fillStyle = Math.sin(time * 40) > 0 ? '#ffd86a' : '#ff6a2a'; circ(g, k.x + 2, k.y - 4, 1.8); }
    g.restore();
  }
  if (S.flashes) for (const f of S.flashes) if (f.kind === 'sun') { g.save(); g.globalCompositeOperation = 'lighter'; const a = f.life / 0.3, w = 26;
    const gr = g.createLinearGradient(f.x - w, 0, f.x + w, 0); gr.addColorStop(0, `rgba(${f.col},0)`); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, `rgba(${f.col},0)`);
    g.fillStyle = gr; g.fillRect(f.x - w, f.y - 700, w * 2, 700); g.restore(); }
  if (S.ghost) { g.save(); g.globalAlpha = S.ghost.life / 0.35 * 0.55; g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#7aff9a'), S.ghost.x - 20, S.ghost.y - 26, 40, 40); g.restore(); }
  for (const s of pshots) {
    if (s.kind === 'leerenrad' && !s.shard) { g.save(); g.strokeStyle = 'rgba(168,200,255,.35)'; g.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) { const a0 = time * 5 + i * TAU / 3; g.beginPath(); g.arc(s.x, s.y, 26 + i * 6, a0, a0 + 1.4); g.stroke(); } g.restore(); }
    if (s.pdSoul) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#6affc0'), s.x - 14, s.y - 14, 28, 28); g.restore(); }
  }
  const o = pdO();
  if (o === 'ahnenwaechter' && S.shield) { g.save(); g.strokeStyle = `rgba(255,207,107,${0.35 + Math.sin(time * 4) * 0.12})`; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y - 2, 24, 0, TAU); g.stroke(); g.restore(); }
  if (o === 'frost') { g.save(); g.strokeStyle = 'rgba(190,235,255,.12)'; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y, 95, 0, TAU); g.stroke(); g.restore(); }
  if (pdArmT() >= 5) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.18 + Math.sin(time * 3) * 0.05; g.drawImage(glowSpr('#ff7a2a'), p.x - 40, p.y - 38, 80, 80); g.restore(); }
}

/* ---------- Rüstungs-Designs am Zwerg ---------- */
const PD_PAT = {};
function pdPattern(g, k) {
  if (PD_PAT[k] !== undefined) return PD_PAT[k];
  const c = document.createElement('canvas');
  if (k === 'chain') {
    c.width = 8; c.height = 6; const x = c.getContext('2d');
    x.fillStyle = '#6d757d'; x.fillRect(0, 0, 8, 6);
    x.strokeStyle = '#2c3238'; x.lineWidth = 0.9;
    for (const [cx, cy] of [[2, 1.5], [6, 4.5], [-2, 4.5], [10, 1.5], [6, -1.5], [2, 7.5]]) { x.beginPath(); x.arc(cx, cy, 1.8, 0, TAU); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 0.6;
    for (const [cx, cy] of [[2, 1.5], [6, 4.5]]) { x.beginPath(); x.arc(cx, cy, 1.8, 3.6, 4.8); x.stroke(); }
  }
  PD_PAT[k] = g.createPattern(c, 'repeat');
  return PD_PAT[k];
}
function pdLames(g, top, bot, c1, c2, rivet) {
  for (let y = top; y < bot; y += 4.6) {
    const gr = g.createLinearGradient(0, y, 0, y + 4.6); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.beginPath(); g.moveTo(-14, y); g.quadraticCurveTo(0, y + 1.6, 14, y); g.lineTo(14, y + 4.8); g.quadraticCurveTo(0, y + 6.4, -14, y + 4.8); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-14, y + 4.8); g.quadraticCurveTo(0, y + 6.4, 14, y + 4.8); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-13, y + 0.6); g.quadraticCurveTo(0, y + 2.2, 13, y + 0.6); g.stroke();
    if (rivet) { g.fillStyle = rivet; circ(g, -10, y + 2.6, 0.75); circ(g, 10, y + 2.6, 0.75); }
  }
}
function pdTassets(g, c1, c2, edge) {
  for (const bx of [-11.5, 1]) {
    const gr = g.createLinearGradient(0, 8, 0, 15); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.beginPath(); g.moveTo(bx, 8.5); g.lineTo(bx + 10.5, 8.5); g.lineTo(bx + 9.5, 14.5); g.quadraticCurveTo(bx + 5.2, 15.8, bx + 1, 14.5); g.closePath(); g.fill();
    g.strokeStyle = edge || 'rgba(0,0,0,.5)'; g.lineWidth = 0.9; g.stroke();
  }
}
function pdArmorBody(g, k, t, o) {
  g.save(); g.beginPath(); g.ellipse(0, 2, 12.4, 10.9, 0, 0, TAU); g.clip();
  g.lineWidth = 1;
  switch (k) {
    case 1: { // Kettenhemd
      g.globalAlpha = 0.92; g.fillStyle = pdPattern(g, 'chain'); g.fillRect(-14, -10, 28, 26); g.globalAlpha = 1;
      const sh = g.createLinearGradient(-13, 0, 13, 0); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(0.45, 'rgba(255,255,255,.08)'); sh.addColorStop(1, 'rgba(0,0,0,.3)');
      g.fillStyle = sh; g.fillRect(-14, -10, 28, 26);
      g.fillStyle = '#4a5058'; g.fillRect(-14, 12, 28, 1.4);
      break; }
    case 2: { // Eisenpanzer
      g.fillStyle = '#3a4048'; g.fillRect(-14, -10, 28, 26);
      pdLames(g, -9, 4, '#aab4be', '#59636e', '#e8eef2');
      break; }
    case 3: { // Mithril
      g.fillStyle = '#5c7894'; g.fillRect(-14, -10, 28, 26);
      pdLames(g, -9, 4, '#f2f8ff', '#8fb0cc', null);
      g.strokeStyle = 'rgba(70,110,150,.8)'; g.lineWidth = 0.7;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 11, -6); g.bezierCurveTo(s * 6, -4, s * 12, 0, s * 7, 2); g.stroke(); circ(g, s * 7, 2, 0.6); }
      g.globalCompositeOperation = 'lighter'; const sx = ((t * 22) % 60) - 30;
      const gr = g.createLinearGradient(sx - 6, -10, sx + 6, 14); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(-14, -10, 28, 26);
      break; }
    case 4: { // Ahnenrüstung
      const gr = g.createLinearGradient(0, -10, 0, 14); gr.addColorStop(0, '#9a6a2e'); gr.addColorStop(1, '#3e2410');
      g.fillStyle = gr; g.fillRect(-14, -10, 28, 26);
      g.strokeStyle = '#e0b050'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 2, 11.6, 10.1, 0, 0, TAU); g.stroke();
      const pulse = 0.55 + Math.sin(t * 3) * 0.35;
      g.strokeStyle = `rgba(255,207,107,${pulse})`; g.lineWidth = 1;
      for (const s of [-1, 1]) { const cx = s * 8.5; g.beginPath(); g.moveTo(cx, -6); g.lineTo(cx, 2); g.moveTo(cx, -5); g.lineTo(cx + 2.5 * s, -2.5); g.moveTo(cx, -1.5); g.lineTo(cx - 2.2 * s, 1); g.stroke(); }
      break; }
    case 5: { // Uru-Panzer
      const gr = g.createLinearGradient(0, -10, 0, 14); gr.addColorStop(0, '#3a3438'); gr.addColorStop(1, '#141014');
      g.fillStyle = gr; g.fillRect(-14, -10, 28, 26);
      g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-12, -3); g.lineTo(12, -3); g.moveTo(-12, 3.5); g.lineTo(12, 3.5); g.stroke();
      g.globalCompositeOperation = 'lighter'; const pu = 0.5 + Math.sin(t * 4) * 0.3;
      g.strokeStyle = `rgba(255,122,42,${pu})`; g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(-11, -7); g.lineTo(-8, -4); g.lineTo(-9.5, -1); g.lineTo(-6.5, 2); g.moveTo(11, -6); g.lineTo(8.5, -3); g.lineTo(10, 0.5); g.moveTo(-10, 6); g.lineTo(-7, 9); g.stroke();
      g.globalCompositeOperation = 'source-over';
      break; }
    case 6: { // Sternenharnisch
      const gr = g.createLinearGradient(0, -10, 0, 14); gr.addColorStop(0, '#26306a'); gr.addColorStop(1, '#0a0c26');
      g.fillStyle = gr; g.fillRect(-14, -10, 28, 26);
      g.strokeStyle = 'rgba(138,216,255,.35)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-10, -5); g.lineTo(-7, -1); g.lineTo(-10, 3); g.moveTo(9, -6); g.lineTo(7, -1); g.lineTo(10.5, 2); g.stroke();
      g.globalCompositeOperation = 'lighter';
      [[-10, -5], [-7, -1], [-10, 3], [9, -6], [7, -1], [10.5, 2], [-4, 9], [5, 10]].forEach(([sx, sy], i) => {
        const a = 0.45 + Math.sin(t * 3 + i * 1.7) * 0.45; g.fillStyle = `rgba(220,240,255,${a})`; circ(g, sx, sy, 0.9); });
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = '#8ad8ff'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 2, 11.8, 10.3, 0, 0, TAU); g.stroke();
      break; }
    case 7: { // Einherjer
      const gr = g.createLinearGradient(0, -10, 0, 14); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#c8a860');
      g.fillStyle = gr; g.fillRect(-14, -10, 28, 26);
      pdLames(g, -9, 4, '#fffdf6', '#d8c08a', '#ffd86a');
      g.strokeStyle = '#e0b040'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 2, 11.8, 10.3, 0, 0, TAU); g.stroke();
      g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,240,176,${0.18 + Math.sin(t * 2.5) * 0.08})`; g.fillRect(-14, -10, 28, 26);
      break; }
  }
  g.restore();
}
const PD_PC = [['#8a5a32', '#4a2c16', '#3a2412'], ['#9aa3ab', '#5a626a', '#2c3238'], ['#c4ced8', '#5f6a76', '#2a3038'], ['#f6fbff', '#93b4d0', '#4a6a8a'],
  ['#e0b050', '#7a4c1a', '#3a2410'], ['#4a4248', '#161216', '#0a080a'], ['#3e4aa0', '#121848', '#080a24'], ['#fffdf6', '#d8bc78', '#a07a30']];
function pdPauldron(g, sx, k, t) {
  const C = PD_PC[k], s = sx < 0 ? -1 : 1;
  g.save(); g.translate(sx, -3.5);
  // untere Lamellen
  for (let i = 2; i >= 1; i--) { g.beginPath(); g.ellipse(s * 0.6, 2.6 * i, 6.6 - i * 0.6, 3.2, 0, 0, Math.PI); g.lineTo(-(6.6 - i * 0.6) + s * 0.6, 2.6 * i);
    const gr = g.createLinearGradient(0, 2.6 * i - 3, 0, 2.6 * i + 3); gr.addColorStop(0, C[0]); gr.addColorStop(1, C[1]); g.fillStyle = gr; g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke(); }
  // Hauptschale
  const gr = g.createRadialGradient(-s * 2, -3, 1, 0, 0, 8.5); gr.addColorStop(0, C[0]); gr.addColorStop(1, C[1]);
  g.beginPath(); g.ellipse(0, 0, 7.4, 5.6, 0, 0, TAU); g.fillStyle = gr; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.3; g.stroke();
  if (k === 1) { g.save(); g.clip(); g.globalAlpha = 0.85; g.fillStyle = pdPattern(g, 'chain'); g.fillRect(-8, -6, 16, 12); g.restore(); g.strokeStyle = '#4a5058'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 0, 6.8, 5, 0, 0.2, Math.PI - 0.2); g.stroke(); }
  g.strokeStyle = C[2]; g.lineWidth = 0.9; g.beginPath(); g.ellipse(0, 0.6, 5.8, 4.2, 0, Math.PI + 0.3, TAU - 0.3); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.45)'; ell(g, -s * 2, -2.6, 2.8, 1.2);
  if (k === 0) { g.strokeStyle = 'rgba(240,210,160,.7)'; g.lineWidth = 0.6; g.setLineDash([1, 1]); g.beginPath(); g.ellipse(0, 0, 5.6, 4, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
  if (k === 2) { g.fillStyle = '#eef2f6'; for (const a of [0.4, 1.2, 2, 2.8]) circ(g, Math.cos(a + Math.PI) * 5.6, Math.sin(a + Math.PI) * 4 + 0.8, 0.7); }
  if (k === 3) { g.save(); g.beginPath(); g.ellipse(0, 0, 7.4, 5.6, 0, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; const sx2 = ((t * 18) % 30) - 15;
    const sh = g.createLinearGradient(sx2 - 3, -6, sx2 + 3, 6); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.7)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(-8, -6, 16, 12); g.restore();
    g.fillStyle = '#5ab0ff'; circ(g, 0, 0.2, 1.4); g.fillStyle = '#dff0ff'; circ(g, -0.4, -0.3, 0.5); }
  if (k === 4) { const pu = 0.55 + Math.sin(t * 3) * 0.35; g.strokeStyle = '#ffe08a'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, 7.4, 5.6, 0, 0, TAU); g.stroke();
    g.strokeStyle = `rgba(255,220,120,${pu})`; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, 3); g.moveTo(0, -2.4); g.lineTo(2 * s, -0.6); g.moveTo(0, 0.2); g.lineTo(-2 * s, 1.8); g.stroke(); }
  if (k === 5) { g.beginPath(); g.moveTo(-2.4, -4.6); g.lineTo(s * 3, -12.5); g.lineTo(2.4, -4.6); g.closePath(); g.fillStyle = '#1a1416'; g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
    g.globalCompositeOperation = 'lighter'; const pu = 0.5 + Math.sin(t * 4 + s) * 0.35; g.strokeStyle = `rgba(255,122,42,${pu})`; g.lineWidth = 1; g.beginPath(); g.moveTo(-4, -1); g.lineTo(-1, 1); g.lineTo(-2, 3); g.moveTo(3, -2); g.lineTo(1.5, 1); g.stroke(); g.globalCompositeOperation = 'source-over'; }
  if (k === 6) { g.strokeStyle = '#8ad8ff'; g.lineWidth = 1.1; g.beginPath(); g.ellipse(0, 0, 7.4, 5.6, 0, 0, TAU); g.stroke(); g.globalCompositeOperation = 'lighter';
    [[-3, -1.5], [2, -2.5], [3.5, 1], [-1, 2]].forEach(([x, y], i) => { g.fillStyle = `rgba(220,240,255,${0.45 + Math.sin(t * 3 + i * 2 + s) * 0.45})`; circ(g, x, y, 0.8); }); g.globalCompositeOperation = 'source-over'; }
  if (k === 7) { g.strokeStyle = '#e0b040'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(0, 0, 7.4, 5.6, 0, 0, TAU); g.stroke(); g.fillStyle = '#ffd86a'; circ(g, 0, 0, 1.5); g.fillStyle = '#fff'; circ(g, -0.4, -0.4, 0.5); }
  g.restore();
}
function pdArmorOver(g, k, t, o) {
  const C = PD_PC[k];
  // Beintaschen / Schurz unter dem Gürtel
  if (k === 0) { g.fillStyle = '#6e4a2c'; g.beginPath(); g.moveTo(-9, 8); g.lineTo(9, 8); g.lineTo(8, 14.5); g.lineTo(-8, 14.5); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
    g.strokeStyle = 'rgba(240,210,160,.6)'; g.lineWidth = 0.6; g.setLineDash([1.2, 1.1]); g.beginPath(); g.moveTo(-7.4, 9.4); g.lineTo(-6.8, 13.4); g.moveTo(7.4, 9.4); g.lineTo(6.8, 13.4); g.stroke(); g.setLineDash([]); }
  else if (k === 1) { g.save(); g.beginPath(); g.moveTo(-12, 8.5); g.lineTo(12, 8.5); g.lineTo(11, 13.5); g.quadraticCurveTo(0, 15.5, -11, 13.5); g.closePath(); g.fillStyle = pdPattern(g, 'chain'); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke(); g.restore(); }
  else pdTassets(g, C[0], C[1], k === 4 || k === 7 ? '#e0b040' : k === 5 ? 'rgba(255,122,42,.8)' : k === 6 ? '#8ad8ff' : OL);
  if (k === 7) for (const sx of [-1, 1]) { // Flügel
    const fl = Math.sin(t * 3) * 0.12;
    g.save(); g.translate(sx * 11, -6); g.rotate(sx * (0.35 + fl));
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(sx * (2.5 + i * 1.9), -5 - i * 2.4, 1.9, 6 - i * 0.6, sx * 0.45, 0, TAU); g.fillStyle = i % 2 ? '#fff6e0' : '#ffffff'; g.fill(); g.strokeStyle = '#c8a040'; g.lineWidth = 0.8; g.stroke(); }
    g.restore();
  }
  if (k >= 1) for (const sx of [-10, 10]) pdPauldron(g, sx, k, t);
}
{
  const _pdbd = bodyDetail;
  bodyDetail = function (g, o, t) {
    const r = _pdbd.apply(this, arguments);
    const k = o && o._arm != null ? o._arm : (o && o === OUTFIT[save.outfit] ? pdArmT() : -1);
    if (k >= 0) try { g.save(); pdArmorBody(g, k, t || 0, o); g.restore(); } catch (err) { /* ignore */ }
    return r;
  };
  const _pdbe = drawBeard;
  drawBeard = function (g, o, t) {
    const k = o && o._arm != null ? o._arm : (o && o === OUTFIT[save.outfit] ? pdArmT() : -1);
    if (k >= 0) try { g.save(); pdArmorOver(g, k, t || 0, o); g.restore(); } catch (err) { /* ignore */ }
    return _pdbe.apply(this, arguments);
  };
}

/* ---------- Schmiede: Rüstungs-Galerie ---------- */
{
  const _pdrf = renderForge;
  renderForge = function () {
    const r = _pdrf.apply(this, arguments);
    try {
      const body = $('pageBody'), tiers = body.querySelectorAll('.fgTier'), at = tiers[1]; if (!at) return r;
      const cur = pdArmT();
      const cards = ARMORS.map((a, i) => `<div class="pdArm${i <= cur ? ' own' : ''}${i === cur ? ' cur' : ''}" style="--ac:${(PD_ARM[i] || PD_ARM[0]).col}">
        <canvas width="96" height="96" data-arm="${i}"></canvas><b>${a.name}</b><span class="small">${a.fx || ''}</span>${i > cur ? '<i class="pdLock">{lock}</i>' : ''}</div>`).join('');
      at.insertAdjacentHTML('afterend', rich(`<div class="sec">{shield} Rüstungssets</div><div class="hint small">Jede Rüstungsstufe hat ein eigenes Design und schaltet einen Set-Effekt frei – frühere Effekte bleiben erhalten.</div><div class="pdArmGal">${cards}</div>`));
      body.querySelectorAll('canvas[data-arm]').forEach(cv => {
        const i = +cv.dataset.arm, g = cv.getContext('2d'), base = outfitObj();
        const o = Object.assign({}, base, { id: 'pd_prev', _arm: i });
        g.clearRect(0, 0, 96, 96); drawDwarf(g, 48, 58, 1, 2.3, o, { t: 1.2 });
      });
    } catch (err) { /* ignore */ }
    return r;
  };
}

/* ---------- Endlosmodus: Max der Bananen-Brecher wartet in Raum 100 (und jedem weiteren Hunderter) ---------- */
function pdMaxRoom() { return run && run.endless && !run.daily && run.room >= 100 && run.room % 100 === 0 && typeof bxArena === 'function'; }
{
  const _pdbr2 = buildRoom;
  buildRoom = function () {
    if (run && run.bx && run.bx.endless) delete run.bx;
    if (pdMaxRoom()) {
      const n = run.room / 100, WT = WTYPES[p.wtype] || {};
      const dps = p.atk * p.atkSpd * (1 + p.crit * ((p.critMul || 2) - 1)) * (WT.count || 1) * (WT.aoe ? 1.25 : 1) * (1 + (p.skills.front || 0) * 0.6 + (p.skills.multi || 0) * 0.6);
      run.bx = { endless: true, id: typeof bxCurId === 'function' ? bxCurId() : 'max', lvl: 10 * n, hp: Math.max(4000, dps * 55 * (1 + (n - 1) * 0.5)), dmg: p.maxHp * (1 + (n - 1) * 0.25), t0: 0,
        blobs: [], peels: [], puddles: [], grab: null, fly: null, slip: null, stun: 0, manuT: 2.2, corpse: null, cut: null };
      CH = bxArena();
      toast(`{skull} Raum ${run.room}: Max der Bananen-Brecher!`, '#ffd83a');
    }
    return _pdbr2.apply(this, arguments);
  };
  const _pdmr = moreRooms;
  moreRooms = function () { return run && run.endless && run.bx && run.bx.endless ? true : _pdmr.apply(this, arguments); };
  const _pdrk = rk;
  rk = function () { return run && run.endless && run.bx && run.bx.endless ? ((run.room - 1) % ROOMS) + 1 : _pdrk.apply(this, arguments); };
  // Tod oder Abbruch im Endlos-Max-Kampf: normaler Endlos-Ablauf statt Boss-Niederlage-Szene
  const _pdpd = playerDied;
  playerDied = function () { if (run && run.bx && run.bx.endless) delete run.bx; return _pdpd.apply(this, arguments); };
  const _pder = endRun;
  endRun = function () { if (run && run.bx && run.bx.endless) delete run.bx; return _pder.apply(this, arguments); };
  // Sieg: Beute, Manu fliegt weg, Tür öffnet sich
  const _pdu2 = update;
  update = function (dt) {
    const r = _pdu2.apply(this, arguments);
    const B = run && run.bx;
    if (B && B.endless && B.won && !B.pdLoot && state === 'play') {
      B.pdLoot = true;
      const x = B.corpse ? B.corpse.x : W / 2, y = B.corpse ? B.corpse.y : R.y + 250;
      for (const e of enemies) if (e.type === 'bmanu') { e.hp = 0; e.passive = true; e.dead = true; }
      enemies = enemies.filter(e => e.type !== 'bmanu');
      const gems = 40 * (run.room / 100); run.gems += gems; addText(x, y - 60, `+${gems} {gem}`, '#8fe6ff', true);
      for (let i = 0; i < 20; i++) dropPickup('gold', x + rand(-30, 30), y + rand(-20, 20), Math.round((10 + run.ch * 6) * p.goldMul));
      dropPickup('chest', x, y, 3); dropPickup('chest', x + 30, y, 10 + Math.min(run.ch, 10));
      dropWeapon(x - 30, y, rollWeapon(2, 0.35));
      toast('{crown} Max besiegt! Weiter geht’s in die Tiefe!', '#ffd83a');
    }
    return r;
  };
}
