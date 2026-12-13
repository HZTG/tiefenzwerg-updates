/* ===== Tiefenzwerg 6.1 – Unendlichkeitsmodus überarbeitet =====
   Tief unten sammeln sich zu viele Runen, Würfe, Begleiter und Partikel. Deshalb:
   · Runen-Verschmelzung: ab Tiefe 6 (mit ≥ 5 Effekt-Runen) können Runen zu einem Runenkern eingeschmolzen werden.
     Die Runen verschwinden (mit all ihren Effekten), ihr Wert geht als Schaden in den Kern; der Kern feuert einen einzigen,
     ruhigen Kernstoß rundum. Weniger Gewusel – gleiche oder höhere Stärke.
   · Partikel-Budget: je tiefer, desto sparsamer Funken/Ringe/Schadenszahlen. */
const MELT_VAL = { multi: 0.3, front: 0.3, diag: 0.22, side: 0.15, rear: 0.12, pierce: 0.2, ricochet: 0.18, bounce: 0.1, fire: 0.15, ice: 0.12, bolt: 0.18, boom: 0.2,
  orb: 0.15, thunder: 0.2, frostnova: 0.18, ravens: 0.2, poison: 0.15, meteor: 0.25, mirror: 0.25, wolf: 0.2, tornado: 0.2, runenova: 0.18, gjallar: 0.18, einherjer: 0.25,
  giant: 0.12, muspel: 0.35, fimbul: 0.35, mjolnir: 0.35, gefolge: 0.35, sturmhorn: 0.35 };
function meltable() { return p && p.skills ? Object.keys(p.skills).filter(k => MELT_VAL[k] && p.skills[k] > 0 && SKILL[k]) : []; }
function meltReady() { return !!(run && run.endless && run.room >= 6 && meltable().length >= 5); }
// Wurf-Runen multiplizieren die Zahl der Treffer → so viel Schaden geht in den Kern über; Effekt-Runen zählen dazu
const MELT_MUL = { front: 0.85, multi: 0.9, diag: 0.8, side: 0.35, rear: 0.25, mirror: 0.2 };
function meltValue(ids) { let mul = 1, add = 0;
  for (const k of ids) { const l = p.skills[k] || 1; if (MELT_MUL[k]) mul *= 1 + MELT_MUL[k] * l; else add += MELT_VAL[k] * l; }
  // 6.7: abnehmende Kurve + Deckel – der Kern soll ersetzen, nicht alles onehitten
  const raw = mul * (1 + add); return Math.min(2.2, Math.sqrt(raw) * 0.95 - 1 + 0.05); }
const pcs = v => Math.round(v * 100) + ' %';

/* Level-Up: zusätzliche Karte „Runen verschmelzen“ (kostet keine Wahl) */
{
  const _lu = showLevelUp;
  showLevelUp = function () {
    _lu.apply(this, arguments);
    try {
      if (!meltReady()) return;
      const cards = $('panelBody').querySelector('.cards'); if (!cards) return;
      const n = meltable().length;
      const b = document.createElement('button'); b.className = 'card rcard meltCard'; b.style.setProperty('--rr', '#ffd86a');
      b.innerHTML = rich(`<canvas class="meltCv" width="96" height="96"></canvas><span><i class="rrTag">Runenschmiede</i><b>Runen verschmelzen</b><br><span class="small">${n} Effekt-Runen zu einem Runenkern einschmelzen – weniger Gewusel, ähnliche Stärke. Kostet keine Wahl.</span></span>`);
      cards.appendChild(b); meltIcon(b.querySelector('canvas'));
      b.onclick = () => { sfx('magic'); openMelt(); };
    } catch (e) { }
  };
}
function meltIcon(c) {
  const g = c.getContext('2d'), t = time; g.clearRect(0, 0, 96, 96); g.save(); g.translate(48, 48);
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#ffd86a'), -44, -44, 88, 88); g.restore();
  g.strokeStyle = '#ffe9a8'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.stroke();
  for (let i = 0; i < 6; i++) { const a = t * 0.8 + i * TAU / 6; g.save(); g.translate(Math.cos(a) * 26, Math.sin(a) * 26); g.strokeStyle = '#fff4d0'; g.lineWidth = 2; drawRune(g, i, 0, 0, 7); g.restore(); }
  g.beginPath(); g.moveTo(0, -14); g.lineTo(12, 0); g.lineTo(0, 14); g.lineTo(-12, 0); g.closePath(); g.lineWidth = 2; fs(g, lgrad(g, '#fff4d0', '#c98a1a', -14, 14), OL);
  g.restore();
}
function openMelt() {
  const ids = meltable(), sel = new Set(ids.filter(k => !['shield', 'revive'].includes(k)));
  const draw = () => {
    const v = meltValue([...sel]), core = (p.core || 0);
    $('panelBody').innerHTML = rich(`<div class="center small">Wähle die Runen, die im Runenkern aufgehen sollen. Sie verschwinden samt Effekten – ihr Wert wird zu Schaden.</div>
      <div class="meltGrid">${ids.map(k => `<button class="meltChip${sel.has(k) ? ' on' : ''}" data-m="${k}"><canvas class="scv sm" width="48" height="48" data-sk="${k}"></canvas><span>${SKILL[k].name}${p.skills[k] > 1 ? ' ×' + p.skills[k] : ''}</span></button>`).join('')}</div>
      <div class="meltSum"><b>Runenkern ${core ? 'Stufe ' + (p.coreN || 1) + ' → ' + ((p.coreN || 1) + 1) : '(neu)'}</b><br>+${pcs(v)} Angriff · Kernstoß rundum alle 2,6 s (${pcs(0.4 + 0.12 * ((p.coreN || 0) + 1))} Angriff)</div>`);
    paintCanvases($('panelBody'));
    $('panelBody').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const k = b.dataset.m; sel.has(k) ? sel.delete(k) : sel.add(k); sfx('click'); draw(); });
  };
  showPanel('{star} Runenschmiede', '', [
    { label: '{fire} Verschmelzen', cls: 'gold', fn: () => { if (sel.size < 2) { toast('Mindestens 2 Runen wählen', '#ffcf6b'); return; } doMelt([...sel]); showLevelUp(); } },
    { label: 'Zurück', fn: () => showLevelUp() },
  ]);
  draw();
}
function doMelt(ids) {
  const v = meltValue(ids), k = 1 + v;
  for (const id of ids) delete p.skills[id];
  p.melted = p.melted || {}; for (const id of ids) p.melted[id] = 1;
  p.mods.atk *= k; p.atk *= k; p.core = (p.core || 0) + v; p.coreN = (p.coreN || 0) + 1; p.coreCd = 1;
  p.wolves = null; p.ravens = null; p.tornados = []; p.rshards = [];
  toast(`{star} Runenkern Stufe ${p.coreN}: +${pcs(v)} Angriff`, '#ffd86a'); sfx('level');
  effects.push({ type: 'ring', x: p.x, y: p.y, r: 140, life: 0.7, max: 0.7, col: '255,216,106' });
  run.melts = (run.melts || 0) + ids.length;
}
// eingeschmolzene Runen werden nicht mehr angeboten
{ const _sp = skillPool; skillPool = function () { const L = _sp.apply(this, arguments); return p && p.melted ? L.filter(s => !p.melted[s.id]) : L; }; }

/* Kernstoß + Kern-Zeichnung */
{
  const _ru = runeUpdate;
  runeUpdate = function (dt) {
    _ru(dt);
    if (!p || !p.core) return;
    p.coreCd = (p.coreCd || 0) - dt;
    if (p.coreCd <= 0) {
      const R = 175, live = enemies.filter(e => e.hp > 0 && !e.under && !e.passive && Math.hypot(e.x - p.x, e.y - p.y) < R + e.r);
      if (live.length) { p.coreCd = 2.6;
        const d = p.atk * (0.4 + 0.12 * Math.min(p.coreN, 6)) * cheats().dmgMul;
        for (const e of live) damageEnemy(e, d, Math.random() < p.crit, true);
        effects.push({ type: 'ring', x: p.x, y: p.y, r: R, life: 0.35, max: 0.35, col: '255,216,106' }); p.coreFx = 0.35;
      } else p.coreCd = 0.3;
    }
    p.coreFx = Math.max(0, (p.coreFx || 0) - dt);
  };
  const _rd = runeDraw;
  runeDraw = function () {
    _rd();
    if (!p || !p.core) return;
    const n = Math.min(8, 3 + p.coreN), R = 30 + Math.min(10, p.coreN * 2), k = p.coreFx > 0 ? 1 + p.coreFx * 1.4 : 1;
    ctx.save(); ctx.translate(p.x, p.y - 4); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,216,106,${0.28 + p.coreFx})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, 6, R * k, R * 0.42 * k, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < n; i++) { const a = time * 1.1 + i * TAU / n, x = Math.cos(a) * R * k, y = 6 + Math.sin(a) * R * 0.42 * k;
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 1.6; drawRune(ctx, i % 8, x, y, 5); }
    ctx.restore();
  };
}

/* Partikel-Budget im Unendlichkeitsmodus */
{
  const deep = () => run && run.endless ? clamp((run.room - 8) / 32, 0, 1) : 0; // 0 bis Tiefe 8, 1 ab Tiefe 40
  const _sp = spark;
  spark = function (x, y, col, n = 6, spd, size, life) {
    const d = deep(); if (!d) return _sp.apply(this, arguments);
    if (parts.length > (GFX.quality ? 240 : 130) - d * 80) return;
    return _sp(x, y, col, Math.max(1, Math.round(n * (1 - d * 0.6))), spd, size, life);
  };
  const _at = addText;
  addText = function (x, y, txt, col, big) {
    const d = deep(); if (d && !big && texts.length > 18 - d * 10) return;
    return _at.apply(this, arguments);
  };
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    const d = deep();
    if (d) {
      const capP = Math.round((GFX.quality ? 300 : 160) * (1 - d * 0.35)); if (parts.length > capP) parts.splice(0, parts.length - capP);
      const capE = Math.round(80 * (1 - d * 0.4)); if (effects.length > capE) { let over = effects.length - capE; for (let i = 0; i < effects.length && over > 0; i++) if (effects[i].type === 'ring' || effects[i].type === 'rune') { effects.splice(i--, 1); over--; } }
      if (decals.length > 60) decals.splice(0, decals.length - 60);
    }
    return r;
  };
}
