'use strict';
/* ================= 8.0: Paket E – Ausrüstung und Sets =================
   E1 Papier-Rüstung ist eine mystische Rüstung, mit dem Papierschwert das Set „Papier-Ronin“
   E2 Jede mystische Götter-Rüstung aus den Automaten hat ein Set mit den Waffen ihres Automaten
   E3 Thor neu eingekleidet, mit Mjölnir das stärkste Götter-Set
   E5 Sets sauber angezeigt: Waffen-Ansicht, Ausrüstungstafel, Set-Übersicht */

const ESETS = [];
function eSetAdd(S) { ESETS.push(S); return S; }
// E1: Papier
eSetAdd({ id: 'papier', name: 'Papier-Ronin', col: '#f4f0e6', weapons: ['papierschwert'], cosm: 'papierruestung',
  bonus: { atk: 0.3, aspd: 0.18, dodge: 0.1, crit: 0.1, critMul: 0.4 }, txt: '+30 % Angriff, +18 % Tempo, +10 % Ausweichen, +10 % Krit, +40 % Krit-Schaden', top: true });
// E2/E3: Götter-Sets (mystisches Automaten-Outfit + Waffe aus demselben Automaten)
const ESET_GOD = {
  loki:   { name: 'Lokis Gaukelei',     bonus: { atk: 0.15, crit: 0.1, critMul: 0.3 },            txt: '+15 % Angriff, +10 % Krit, +30 % Krit-Schaden' },
  odin:   { name: 'Allvaters Weisheit', bonus: { atk: 0.15, hp: 0.15, xpMul: 0.25, crit: 0.05 },  txt: '+15 % Angriff & Leben, +25 % Erfahrung, +5 % Krit' },
  baldur: { name: 'Baldurs Glanz',      bonus: { hp: 0.25, healMul: 0.3, regen: 0.004 },         txt: '+25 % Leben, +30 % Heilung, ständige Regeneration' },
  tyr:    { name: 'Tyrs Eid',           bonus: { atk: 0.2, bossMul: 0.25 },                      txt: '+20 % Angriff, +25 % Schaden gegen Bosse & Elite' },
  freyja: { name: 'Freyjas Gunst',      bonus: { hp: 0.15, gold: 0.3, dodge: 0.06 },             txt: '+15 % Leben, +30 % Gold, +6 % Ausweichen' },
  thor:   { name: 'Donnerkrieger',      bonus: { atk: 0.15, aspd: 0.08, crit: 0.05 },            txt: '+15 % Angriff, +8 % Tempo, +5 % Krit' },
};
function eSetsInit() {
  if (typeof MACH === 'undefined') return;
  for (const [m, G] of Object.entries(ESET_GOD)) {
    const M = MACH[m]; if (!M) continue;
    const myth = (M.outfits || []).map(id => OUTFIT[id]).find(o => o && o.rar >= 4); if (!myth) continue;
    const ws = (M.weapons || []).filter(k => WTYPES[k] && !(m === 'thor' && k === 'donnerkeil'));
    if (ws.length) eSetAdd({ id: 'god_' + m, name: G.name, col: M.col, weapons: ws, outfit: myth.id, bonus: G.bonus, txt: G.txt, god: M.god });
  }
  // E3: Mjölnir + Herr des Donners
  if (WTYPES.donnerkeil && OUTFIT.donnergott) eSetAdd({ id: 'mjoelnir', name: 'Thors Zorn', col: '#7ad8ff', weapons: ['donnerkeil'], outfit: 'donnergott',
    bonus: { atk: 0.25, hp: 0.15, aspd: 0.12, crit: 0.08, bossMul: 0.2 }, txt: '+25 % Angriff, +15 % Leben, +12 % Tempo, +8 % Krit, +20 % gegen Bosse', god: 'Thor', top: true });
}
eSetsInit();

function eSetWorn(S) {
  if (S.outfit) return save.outfit === S.outfit;
  if (S.cosm) { try { return ksS().body === S.cosm; } catch (e) { return false; } }
  return false;
}
function eSetOfWeapon(type) { return ESETS.find(S => S.weapons.includes(type)) || null; }
function eSetActive() { const it = equippedItem(); if (!it) return null; const S = eSetOfWeapon(it.type); return S && eSetWorn(S) ? S : null; }
function eSetPartName(S) { return S.outfit ? OUTFIT[S.outfit].name : (COSM[S.cosm] && COSM[S.cosm].name) || S.cosm; }
function eSetHasPart(S) { return S.outfit ? save.outfits.includes(S.outfit) : save.cosm.includes(S.cosm); }

/* Werte: Set-Bonus und Papier-Rüstung als echte Rüstung */
{
  const _bs = baseStats;
  baseStats = function () {
    const b = _bs.apply(this, arguments);
    try {
      let paper = false; try { paper = ksS().body === 'papierruestung'; } catch (e) { }
      if (paper) { b.atk *= 1.2; b.hp = Math.round(b.hp * 1.25); b.aspd *= 1.1; b.crit += 0.08; b.dodge = (b.dodge || 0) + 0.06; } // mystische Rüstung
      const it = b && b.item, S = it && eSetOfWeapon(it.type);
      if (S && eSetWorn(S)) {
        const X = S.bonus;
        if (X.atk) b.atk *= 1 + X.atk;
        if (X.hp) b.hp = Math.round(b.hp * (1 + X.hp));
        if (X.aspd) b.aspd *= 1 + X.aspd;
        if (X.crit) b.crit += X.crit;
        if (X.critMul) b.critMul = (b.critMul || 2) + X.critMul;
        if (X.dodge) b.dodge = (b.dodge || 0) + X.dodge;
        if (X.gold) b.gold = (b.gold || 1) * (1 + X.gold);
        if (X.xpMul) b.xpMul = (b.xpMul || 1) * (1 + X.xpMul);
        if (X.healMul) b.healMul = (b.healMul || 1) * (1 + X.healMul);
        if (X.regen) b.regen = (b.regen || 0) + X.regen;
        if (X.bossMul) b.bossMul = (b.bossMul || 1) * (1 + X.bossMul);
        b.eset = S;
      }
    } catch (e) { }
    return b;
  };
}
// Papier-Rüstung: Beschreibung zeigt jetzt ihre Werte
if (typeof COSM !== 'undefined' && COSM.papierruestung) { COSM.papierruestung.rar = 4; COSM.papierruestung.desc = 'Mystisch · Magnus’ Origami-Panzer: +20 % Angriff, +25 % Leben, +10 % Tempo, +8 % Krit, +6 % Ausweichen · Set „Papier-Ronin“ mit dem Papierschwert'; }

/* ---------- E5: Anzeige ---------- */
function eSetBox(S, it) {
  const on = eSetWorn(S) && it.uid === save.equip, own = eSetHasPart(S);
  const part = S.outfit ? `<canvas class="ocv" width="64" height="64" data-o="${S.outfit}"></canvas>` : `<span class="eSetCosm">{helmet}</span>`;
  return `<div class="setBox eSet${on ? ' on' : ''}" style="--rc:${S.col}"><div class="setHead">{set} Set „${S.name}“ ${on ? '<span class="setOn">AKTIV</span>' : ''}</div>
    <div class="setRow">${part}<span>{blade} <b>${S.weapons.length > 1 ? S.weapons.map(k => WTYPES[k].name).join(' / ') : WTYPES[S.weapons[0]].name}</b><br>+ {helmet} <b>${eSetPartName(S)}</b>${own ? '' : ' <span class="small">(noch nicht im Besitz)</span>'}</span></div>
    <div class="setTxt">Bonus: ${S.txt}</div>
    ${S.god ? `<div class="small">Götter-Set aus ${S.god === 'Thor' ? 'Thors Donnerwalzen' : 'dem Automaten von ' + S.god}${S.top ? ' · stärkstes Götter-Set' : ''}</div>` : ''}
    ${own && !eSetWorn(S) ? `<button class="btn green mini" id="eSetWear">{helmet} ${eSetPartName(S)} anlegen</button>` : ''}</div>`;
}
function eSetWear(S) {
  if (S.outfit) save.outfit = S.outfit;
  else if (S.cosm) { const s = ksS(); s.body = S.cosm; }
  persist(); sfx('buy'); updateMenu(); renderPage();
}
{
  const _rwdE = renderWeaponDetail;
  renderWeaponDetail = function (uid) {
    const r = _rwdE.apply(this, arguments);
    const it = save.inv.find(i => i.uid === uid), S = it && eSetOfWeapon(it.type);
    if (S) {
      const PB = $('pageBody'), anchor = PB.querySelector('.wdetail .statgrid') || PB.querySelector('.wdetail');
      const d = document.createElement('div'); d.innerHTML = rich(eSetBox(S, it));
      const box = d.firstElementChild; if (anchor) anchor.after(box); else PB.appendChild(box);
      paintCanvases(box, true);
      const bw = $('eSetWear'); if (bw) bw.onclick = () => eSetWear(S);
    }
    return r;
  };
}
{
  const _ep = equipPlates;
  equipPlates = function () {
    let h = _ep(); const S = eSetActive();
    if (S) h += `<div class="setBadge" style="--rc:${S.col}">{set} Set „${S.name}“ aktiv · ${S.txt}</div>`;
    else { const it = equippedItem(), W_ = it && eSetOfWeapon(it.type); if (W_) h += `<div class="setBadge off">{set} Mit „${eSetPartName(W_)}“ wird das Set „${W_.name}“ aktiv</div>`; }
    return h;
  };
}
{
  const _os = openSets;
  openSets = function () {
    const r = _os.apply(this, arguments);
    const body = $('panelBody'); if (!body) return r;
    const rows = ESETS.map(S => {
      const haveW = save.inv.some(i => S.weapons.includes(i.type)), haveO = eSetHasPart(S), on = eSetActive() === S;
      const part = S.outfit ? `<canvas class="ocv" width="52" height="52" data-o="${S.outfit}"></canvas>` : '<span class="eSetCosm">{helmet}</span>';
      return `<div class="setLine${on ? ' on' : ''}" style="--rc:${S.col}">
        <div class="setPair">${weaponCanvas({ type: S.weapons[0], rar: 4 }, 52)}<b>+</b>${part}</div>
        <div class="setInfo"><b style="color:${S.col}">${S.name}</b>${on ? ' <span class="setOn">AKTIV</span>' : ''}<br>
          <span class="small">${haveW ? '{check}' : '{lock}'} ${S.weapons.map(k => WTYPES[k].name).join(' / ')} · ${haveO ? '{check}' : '{lock}'} ${eSetPartName(S)}</span><br>
          <span class="setTxt">${S.txt}</span></div></div>`;
    }).join('');
    body.insertAdjacentHTML('beforeend', rich(`<div class="sec">{star} Götter- und Spezial-Sets</div><div class="hint small">Mystisches Automaten-Outfit + eine Waffe aus demselben Automaten. Das Papier-Set: Papierschwert + Papier-Rüstung.</div>${rows}`));
    paintCanvases(body, true);
    return r;
  };
}

/* ---------- E3: Thor neu eingekleidet ---------- */
if (OUTFIT.donnergott) Object.assign(OUTFIT.donnergott, {
  helmet: 'winged', helm: '#c8d0dc', helm2: '#ffd86a', body: '#2c3a58', body2: '#141c30', trim: '#ffd86a',
  beard: '#d8401e', beard2: '#8a1e0a', beardStyle: 'braided', ring: '#ffd86a', skin: '#f2c8a6', boots: '#3a2416', cuff: '#c8d0dc',
  cape: '#b8201e', capeTrim: '#ffd86a', pauldron: '#d8dee8', detail: 'king', glow: '#8ae0ff',
  bonusTxt: OUTFIT.donnergott.bonusTxt + ' · Set „Thors Zorn“ mit Mjölnir',
});
if (OUTFIT.donnerknappe) Object.assign(OUTFIT.donnerknappe, { helm: '#b8c0cc', cape: '#8a2a1e', capeTrim: '#d8b04a', beard: '#c8562a', beard2: '#7a2a10' });

/* ---------- E1: Papierschwert richtig in der Hand ---------- */
let PS_HAND = false;
{
  const _dws = drawWeaponShape;
  drawWeaponShape = function (g, type) {
    if (!PS_HAND || type !== 'papierschwert' || typeof qmSword !== 'function') return _dws.apply(this, arguments);
    g.save(); g.rotate(-1.35); g.translate(-2, 0); g.scale(0.44, 0.44); qmSword(g, 58, false, typeof time !== 'undefined' ? time : 0); g.restore();
  };
  const _ddE = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o, st) {
    if (!st || st.weapon !== 'papierschwert') return _ddE.apply(this, arguments);
    if (st.throwing > 0 && typeof p !== 'undefined' && p && p.pswing > 0) { // Hieb: Schwert schwingt aus der Hand
      _ddE.call(this, g, x, y, face, sc, o, Object.assign({}, st, { throwing: 0, weapon: null }));
      const k = 1 - p.pswing / 0.26, dir = p.pswingD || 1, ang = p.pswingA + dir * (-1.5 + k * 3), f = face || 1;
      g.save(); g.translate(x + f * 9 * sc, y - 1 * sc); g.rotate(ang); g.translate(2 * sc, 0); g.scale(sc * 0.5, sc * 0.5); qmSword(g, 58, true, time); g.restore();
      return;
    }
    PS_HAND = true;
    try { return _ddE.call(this, g, x, y, face, sc, o, Object.assign({}, st, { throwing: 0 })); } finally { PS_HAND = false; }
  };
}

/* E3: eigener Donnerhelm für Thor – große goldene Schwingen, Blitz-Emblem, knisternde Funken */
{
  const _dhE = drawHelmet;
  drawHelmet = function (g, o, t) {
    if (o.helmet !== 'donnerhelm') return _dhE.apply(this, arguments);
    t = t || 0;
    g.save(); g.lineWidth = 1.3; g.lineJoin = 'round';
    for (const s of [-1, 1]) { // drei Federn je Seite
      for (let f = 0; f < 3; f++) {
        const L = 26 - f * 4, a = -0.35 - f * 0.32;
        g.save(); g.translate(s * 9.5, -18); g.scale(s, 1); g.rotate(a);
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.45, -5.2, L, -2.2); g.quadraticCurveTo(L * 0.55, 2.6, 0, 2.4); g.closePath();
        fs(g, f === 0 ? '#ffe27a' : f === 1 ? '#f4d058' : '#d8a832', OL);
        g.strokeStyle = 'rgba(120,70,10,.45)'; g.lineWidth = 0.6; ln(g, 1, 0.3, L * 0.85, -1.6);
        g.restore();
      }
    }
    const gr = g.createLinearGradient(0, -25, 0, -13); gr.addColorStop(0, '#f4f8ff'); gr.addColorStop(1, '#8a96aa');
    g.beginPath(); g.arc(0, -14, 11, Math.PI, 0); g.closePath(); fs(g, gr, OL);
    g.fillStyle = 'rgba(255,255,255,.45)'; ell(g, -4, -20, 3.5, 1.8);
    rr(g, -12, -16.5, 24, 3.4, 1); fs(g, '#ffd86a', OL);
    g.fillStyle = '#8a5a10'; for (const x of [-8, -4, 4, 8]) g.fillRect(x - 0.5, -16, 1, 2.4);
    // Blitz-Emblem
    g.beginPath(); g.moveTo(1.2, -25); g.lineTo(-2.6, -19.6); g.lineTo(0.2, -19.6); g.lineTo(-1.4, -15.2); g.lineTo(2.8, -20.6); g.lineTo(0, -20.6); g.closePath();
    g.save(); g.shadowColor = '#7ad8ff'; g.shadowBlur = 6; fs(g, '#bff2ff', '#1a4a6a'); g.restore();
    // Funken
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#9ae8ff'; g.lineWidth = 0.9;
    for (let k = 0; k < 2; k++) {
      const ph = (t * 1.7 + k * 0.5) % 1; if (ph > 0.35) continue;
      const s = k ? 1 : -1, x0 = s * (14 + k * 3), y0 = -27 + k * 4;
      g.globalAlpha = 1 - ph / 0.35; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + s * 2.5, y0 + 2.5); g.lineTo(x0 + s * 0.5, y0 + 4); g.lineTo(x0 + s * 3.5, y0 + 7); g.stroke();
    }
    g.restore(); g.restore();
  };
}
if (OUTFIT.donnergott) Object.assign(OUTFIT.donnergott, { helmet: 'donnerhelm', body: '#34425e', body2: '#161e32', detail: 'rune', glow: '#8ae0ff' });
