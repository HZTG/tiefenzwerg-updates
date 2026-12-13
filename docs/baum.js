/* ===== Tiefenzwerg – Götter-Talente als Fähigkeitenbaum am Weltenbaum (v2.1) =====
   Unten die Wurzeln (Startknoten), oben die Krone. Jedes Talent braucht seinen Eltern-Ast. */

const TREE = {
  root:    { x: 0.50, row: 0 },
  atk:     { x: 0.17, row: 1, par: 'root' },
  crit:    { x: 0.37, row: 1, par: 'root' },
  spd:     { x: 0.63, row: 1, par: 'root' },
  hp:      { x: 0.83, row: 1, par: 'root' },
  critdmg: { x: 0.27, row: 2, par: 'crit' },
  gold:    { x: 0.50, row: 2, par: 'root' },
  move:    { x: 0.67, row: 2, par: 'spd' },
  armor:   { x: 0.87, row: 2, par: 'hp' },
  boss:    { x: 0.13, row: 3, par: 'atk' },
  dodge:   { x: 0.34, row: 3, par: 'critdmg' },
  xp:      { x: 0.53, row: 3, par: 'gold' },
  regen:   { x: 0.78, row: 3, par: 'armor' },
  hel:     { x: 0.18, row: 4, par: 'boss' },
  njord:   { x: 0.46, row: 4, par: 'xp' },
  baldr:   { x: 0.67, row: 4, par: 'regen' },
  idun:    { x: 0.88, row: 4, par: 'regen' },
  bragi:   { x: 0.38, row: 5, par: 'njord' },
  frigg:   { x: 0.62, row: 5, par: 'njord' },
  ullr:    { x: 0.08, row: 2, par: 'atk' },
  sif:     { x: 0.93, row: 3, par: 'armor' },
  vali:    { x: 0.31, row: 4, par: 'dodge' },
  surtr:   { x: 0.13, row: 5, par: 'hel' },
  eir:     { x: 0.87, row: 5, par: 'idun' },
  hodr:    { x: 0.2,  row: 6, par: 'surtr' },
  gerd:    { x: 0.5,  row: 6, par: 'bragi' },
  vidar:   { x: 0.8,  row: 6, par: 'eir' },
  gungnir: { x: 0.14, row: 7, par: 'hodr', key: true },
  draupnir:{ x: 0.38, row: 7, par: 'gerd', key: true },
  megin:   { x: 0.62, row: 7, par: 'gerd', key: true },
  walhall: { x: 0.86, row: 7, par: 'vidar', key: true },
  ygg:     { x: 0.5,  row: 8, par: 'megin', key: true, apex: true },
};
const TREE_ROWS = [0.95, 0.85, 0.75, 0.65, 0.55, 0.45, 0.345, 0.225, 0.075];
const TREE_TIERNAME = { 1: 'Götter der Kraft', 3: 'Götter der Wacht', 6: 'Götter der List', 10: 'Götter des Lebens', 15: 'Götter des Schicksals', 20: 'Söhne & Töchter Asgards', 25: 'Schlusssteine – Schätze der Götter', 30: 'Die Krone' };
const TREE_TIERROW = { 1: 1, 3: 2, 6: 3, 10: 4, 15: 5, 20: 6, 25: 7, 30: 8 };

const TIER_RAR = { 1: 0, 3: 1, 6: 2, 10: 2, 15: 3, 20: 3, 25: 4, 30: 4 };
function treeRar(k) { return k === 'root' ? 0 : TIER_RAR[UPG[k].tier || 1]; }
function treeLv(k) { return k === 'root' ? 1 : save.up[k] || 0; }
function treeState(k) {
  if (k === 'root') return 'root';
  const u = UPG[k], l = treeLv(k);
  if ((u.tier || 1) > save.mineLv) return 'lock';
  if (l >= u.max) return 'max';
  if (l > 0) return 'own';
  return treeLv(TREE[k].par) > 0 ? 'open' : 'need';
}

/* ---------- Zeichnung des Weltenbaums ---------- */
function treeEdgePts(k, w, h) {
  const n = TREE[k], P = TREE[n.par], x1 = n.x * w, y1 = TREE_ROWS[n.row] * h;
  let x0, y0;
  if (n.par === 'root') { x0 = w * 0.5 + (n.x - 0.5) * w * 0.06; y0 = TREE_ROWS[n.row] * h + h * 0.06; }
  else { x0 = P.x * w; y0 = TREE_ROWS[P.row] * h; }
  const cx = x0 + (x1 - x0) * 0.15, cy = y1 + (y0 - y1) * 0.55;
  return [x0, y0, cx, cy, x1, y1];
}
function bez(t, x0, y0, cx, cy, x1, y1) { const u = 1 - t; return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]; }

function drawYggdrasil(g, w, h) {
  const rng = mulberry32(4242), rr_ = (a, b) => a + rng() * (b - a), ground = h * 0.91;
  const glowLine = (col, blur, lw, fn) => { g.save(); g.shadowColor = col; g.shadowBlur = blur; g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; fn(); g.restore(); };
  // Nebelhimmel in Blau
  const sky = g.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, '#040814'); sky.addColorStop(0.35, '#0a1830'); sky.addColorStop(0.75, '#0c2038'); sky.addColorStop(1, '#0a1622');
  g.fillStyle = sky; g.fillRect(0, 0, w, ground);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const x = rr_(0, w), y = rr_(0, h * 0.7), r = rr_(40, 120); const ng = g.createRadialGradient(x, y, 1, x, y, r); ng.addColorStop(0, `rgba(${rng() < 0.6 ? '90,170,255' : '170,220,255'},${rr_(0.04, 0.09)})`); ng.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ng; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 180; i++) { const y = rr_(0, h * 0.75); g.fillStyle = `rgba(${rng() < 0.3 ? '160,220,255' : '240,248,255'},${rr_(0.25, 0.9) * (1 - y / h)})`; g.fillRect(rr_(0, w), y, rr_(0.7, 1.8), rr_(0.7, 1.8)); }
  // schimmernde Lichtschleier
  for (const [col, y0, amp] of [['140,220,255', 0.05, 20], ['220,240,255', 0.1, 26], ['90,160,255', 0.16, 16]]) {
    g.beginPath(); g.moveTo(0, h * y0);
    for (let x = 0; x <= w; x += 8) g.lineTo(x, h * y0 + Math.sin(x * 0.02 + y0 * 40) * amp);
    g.lineTo(w, h * y0 + 70); g.lineTo(0, h * y0 + 70); g.closePath();
    const ag = g.createLinearGradient(0, h * y0 - amp, 0, h * y0 + 70); ag.addColorStop(0, `rgba(${col},.2)`); ag.addColorStop(1, `rgba(${col},0)`); g.fillStyle = ag; g.fill();
  }
  g.restore();
  // ferne Eisberge
  g.fillStyle = '#0a1424'; g.beginPath(); g.moveTo(0, ground);
  for (let x = 0; x <= w; x += 18) g.lineTo(x, ground - 30 - Math.abs(Math.sin(x * 0.013)) * 70 - rr_(0, 14)); g.lineTo(w, ground); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(180,220,255,.25)'; g.lineWidth = 1; g.stroke();
  // Krone hinten: leuchtende Blütenwolken
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 80; i++) { const a = rr_(Math.PI, TAU), d = rr_(0.1, 1), x = w * 0.5 + Math.cos(a) * w * 0.54 * d, y = h * 0.2 + Math.sin(a) * h * 0.16 * d, r = rr_(16, 38);
    const lg = g.createRadialGradient(x, y, 1, x, y, r); lg.addColorStop(0, `rgba(${rng() < 0.5 ? '120,200,255' : '200,235,255'},.16)`); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.restore();
  // gefrorener Boden
  const eg = g.createLinearGradient(0, ground, 0, h); eg.addColorStop(0, '#162a40'); eg.addColorStop(1, '#04080e');
  g.fillStyle = eg; g.fillRect(0, ground, w, h - ground);
  g.fillStyle = 'rgba(220,240,255,.55)'; g.fillRect(0, ground - 2, w, 3);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(200,230,255,${rr_(0.05, 0.25)})`; g.fillRect(rr_(0, w), rr_(ground, h), rr_(1, 2.5), rr_(1, 2.5)); }
  // Wurzeln mit Leuchtadern
  g.lineCap = 'round';
  const roots = [];
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1, sp = 0.18 + i * 0.06; let x = w * 0.5, y = h * 0.935, a = Math.PI / 2 + side * sp * 2.2, wd = 16 - i; const pts = [[x, y]];
    for (let k = 0; k < 10; k++) { const nx = x + Math.cos(a) * 17, ny = y + Math.sin(a) * 8; g.strokeStyle = '#3a4a5e'; g.lineWidth = Math.max(2, wd); ln(g, x, y, nx, ny); x = nx; y = ny; pts.push([x, y]); a += side * rr_(0.02, 0.18); wd *= 0.83; }
    roots.push(pts);
  }
  glowLine('#7fd8ff', 8, 1.3, () => { for (const pts of roots) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } });
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(150,220,255,.55)'; g.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) drawRune(g, i, w * (0.2 + i * 0.15), h * (0.97 + (i % 2) * 0.012), 1.6);
  g.restore();
  // Stamm: bleiche, silbrig-blaue Rinde
  const tb = h * 0.96, tt = h * 0.13;
  const trunk = (side) => { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, y = tb + (tt - tb) * t, half = w * (0.095 - 0.062 * t) + Math.sin(t * 9) * 3 + (t < 0.1 ? (0.1 - t) * w * 0.7 : 0); pts.push([w * 0.5 + side * half, y]); } return pts; };
  const L = trunk(-1), Rt = trunk(1);
  g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); Rt.slice().reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath();
  const tg = g.createLinearGradient(w * 0.4, 0, w * 0.6, 0); tg.addColorStop(0, '#2a3a50'); tg.addColorStop(0.42, '#8aa2bc'); tg.addColorStop(0.6, '#5a7088'); tg.addColorStop(1, '#1c2838');
  g.fillStyle = tg; g.fill(); g.strokeStyle = '#0a121c'; g.lineWidth = 2; g.stroke();
  g.save(); g.clip(); g.strokeStyle = 'rgba(10,20,35,.45)'; g.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) { const x0 = w * (0.41 + i * 0.016); g.beginPath(); g.moveTo(x0, tb); for (let y = tb; y > tt; y -= 12) g.lineTo(x0 + (w * 0.5 - x0) * (1 - (y - tt) / (tb - tt)) * 0.6 + Math.sin(y * 0.05 + i) * 2, y); g.stroke(); }
  // leuchtende Runenader im Stamm
  glowLine('#9ae4ff', 12, 2, () => { g.beginPath(); for (let y = tb - 10; y > tt + 10; y -= 6) g.lineTo(w * 0.5 + Math.sin(y * 0.045) * w * 0.02, y); g.stroke(); });
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 0.8; g.beginPath(); for (let y = tb - 10; y > tt + 10; y -= 6) g.lineTo(w * 0.5 + Math.sin(y * 0.045) * w * 0.02, y); g.stroke();
  glowLine('#bff0ff', 8, 1.6, () => { for (let i = 0; i < 6; i++) drawRune(g, i + 2, w * 0.5 + (i % 2 ? 10 : -10), tt + (tb - tt) * (0.15 + i * 0.13), 1.5); });
  g.restore();
  // Äste
  for (const k of Object.keys(TREE)) {
    if (k === 'root') continue;
    const [x0, y0, cx, cy, x1, y1] = treeEdgePts(k, w, h), row = TREE[k].row, lw = Math.max(4, 15 - row * 1.4);
    g.strokeStyle = '#0a121c'; g.lineWidth = lw + 3; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
    g.strokeStyle = '#5a6e86'; g.lineWidth = lw; g.stroke();
    g.strokeStyle = 'rgba(200,230,255,.18)'; g.lineWidth = 2; g.stroke();
    for (let i = 1; i < 4; i++) { const [lx, ly] = bez(i / 4, x0, y0, cx, cy, x1, y1); g.save(); g.translate(lx, ly); g.rotate(rr_(-2, 2)); g.fillStyle = `rgba(${150 + rng() * 60 | 0},${210 + rng() * 40 | 0},255,.75)`; ell(g, 0, -5, 2.6, 5.5); g.restore(); }
  }
  // Krone vorne: schwebende Lichtblätter
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) { const a = rr_(Math.PI * 1.02, Math.PI * 1.98), d = rr_(0.3, 1), x = w * 0.5 + Math.cos(a) * w * 0.5 * d, y = h * 0.19 + Math.sin(a) * h * 0.14 * d;
    g.fillStyle = `rgba(${rng() < 0.5 ? '170,225,255' : '235,248,255'},${rr_(0.25, 0.7)})`; g.save(); g.translate(x, y); g.rotate(rr_(0, TAU)); ell(g, 0, 0, rr_(1.5, 3), rr_(3, 6)); g.restore(); }
  g.restore();
  // Nebel am Boden
  const mg = g.createLinearGradient(0, h * 0.84, 0, h * 0.93); mg.addColorStop(0, 'rgba(180,220,255,0)'); mg.addColorStop(1, 'rgba(180,220,255,.14)'); g.fillStyle = mg; g.fillRect(0, h * 0.84, w, h * 0.09);
}
/* aktive Äste: goldener Saft + wandernde Lichtfunken */
function treeAnimate(cv, bg) {
  const g = cv.getContext('2d'), dpr = cv.width / cv.clientWidth || 1, w = cv.clientWidth, h = cv.clientHeight;
  // 7.4.6: Der Baum selbst liegt als festes Bild darunter (wird nur einmal gemalt). Hier wird nur noch die
  // Leuchtschicht gezeichnet – und davon nur der Streifen, den man gerade sieht.
  bg.className = 'treeBgCv'; cv.parentElement.insertBefore(bg, cv);
  let lastF = 0, band0 = 0, band1 = 0;
  const step = (now) => {
    if (!cv.isConnected || curTab !== 'power') return;
    if ((now && !tzUiDue(now, lastF)) || (typeof cvVisible === 'function' && !cvVisible(cv))) { requestAnimationFrame(step); return; }
    lastF = now || 0;
    const B = treeBand(cv, h); if (!B) { requestAnimationFrame(step); return; }
    const t = performance.now() / 1000;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, Math.min(band0, B[0]) - 2, w, Math.max(band1, B[1]) - Math.min(band0, B[0]) + 4); band0 = B[0]; band1 = B[1];
    g.save(); g.beginPath(); g.rect(0, B[0], w, B[1] - B[0]); g.clip();
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const k of Object.keys(TREE)) {
      if (k === 'root' || treeLv(k) <= 0) continue;
      const P = treeEdgePts(k, w, h); if (Math.max(P[1], P[5]) < B[0] - 20 || Math.min(P[1], P[5]) > B[1] + 20) continue;
      const mx = treeState(k) === 'max';
      g.strokeStyle = mx ? 'rgba(200,240,255,.7)' : 'rgba(120,210,255,.4)'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(P[0], P[1]); g.quadraticCurveTo(P[2], P[3], P[4], P[5]); g.stroke();
      for (let i = 0; i < 3; i++) {
        const f = (t * 0.45 + i / 3 + TREE[k].x) % 1, [x, y] = bez(f, ...P);
        g.drawImage(treeSpark(), x - 9, y - 9, 18, 18);
      }
    }
    // pulsierendes Wurzelherz
    const rx = w * 0.5, ry = TREE_ROWS[0] * h, pr = 30 + Math.sin(t * 2.4) * 5;
    if (ry + pr * 2 > B[0] && ry - pr * 2 < B[1]) {
      const hg = g.createRadialGradient(rx, ry, 2, rx, ry, pr * 1.8); hg.addColorStop(0, 'rgba(200,240,255,.65)'); hg.addColorStop(1, 'rgba(90,170,255,0)');
      g.fillStyle = hg; g.fillRect(rx - pr * 2, ry - pr * 2, pr * 4, pr * 4);
    }
    g.restore();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
/* sichtbarer Streifen einer Baum-Leinwand (in ihren CSS-Pixeln), oder null */
function treeBand(cv, h) {
  const pb = $('pageBody'); if (!pb) return null;
  const r = cv.getBoundingClientRect(), q = pb.getBoundingClientRect();
  const y0 = Math.max(0, q.top - r.top), y1 = Math.min(h, q.bottom - r.top);
  return y1 > y0 ? [y0, y1] : null;
}
let TREE_SPARK = null;
function treeSpark() { // Lichtfunke als fertiges Bildchen statt pro Funke ein neuer Verlauf
  if (TREE_SPARK) return TREE_SPARK;
  const c = document.createElement('canvas'); c.width = c.height = 36; const g = c.getContext('2d');
  const gr = g.createRadialGradient(18, 18, 0, 18, 18, 18); gr.addColorStop(0, 'rgba(235,250,255,.95)'); gr.addColorStop(1, 'rgba(120,200,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 36, 36); return (TREE_SPARK = c);
}

/* ---------- Seite ---------- */
let treeFirstOpen = true;
renderPower = function () {
  const b = baseStats(), body = $('pageBody'), keepScroll = !treeFirstOpen && body ? body.scrollTop : null;
  const spent = Object.keys(UPG).reduce((s, k) => s + treeLv(k), 0), total = Object.values(UPG).reduce((s, u) => s + u.max, 0);
  const nodes = Object.keys(TREE).map(k => {
    const n = TREE[k], st = treeState(k);
    if (k === 'root') return `<button class="tnode root" style="left:${n.x * 100}%;top:${TREE_ROWS[0] * 100}%" data-tn="root"><span class="tn-ic">{tree}</span></button>`;
    const u = UPG[k], l = treeLv(k), pc = Math.round(l / u.max * 100);
    const ra = treeRar(k);
    return `<button class="tnode ${st}${n.key ? ' key' : ''}${n.apex ? ' apex' : ''} tr${ra}" style="left:${n.x * 100}%;top:${TREE_ROWS[n.row] * 100}%;--p:${pc}%;--rc:${RARITY[ra].col}" data-tn="${k}">
      <span class="tn-ic">${st === 'lock' ? '{lock}' : `{t_${k}}`}</span><i class="tn-lv">${st === 'lock' ? 'Stufe ' + u.tier : st === 'max' ? 'MAX' : l + '/' + u.max}</i></button>`;
  }).join('');
  const bands = Object.entries(TREE_TIERROW).map(([tier, row]) => {
    const lock = +tier > save.mineLv;
    return `<div class="tband${lock ? ' lock' : ''}" style="top:${(TREE_ROWS[row] - 0.055) * 100}%"><span>${lock ? `{lock} Minenstufe ${tier}` : TREE_TIERNAME[tier]}</span></div>`;
  }).join('');
  const part = (key, list, label, stat) => {
    const l = save.forge[key], cur = list[l], next = list[l + 1];
    return `<div class="row"><span class="ic">${key === 'weapon' ? '{forge}' : '{shield}'}</span><span class="grow"><b>${label}: ${cur.name}</b><br><span class="small">+${Math.round(cur.pct * 100)} % ${stat}</span></span>
      ${next ? `<button class="btn blue" data-fg="${key}" ${save.gems < next.cost ? 'disabled' : ''}>{gem} ${next.cost}</button>` : '<b>MAX</b>'}</div>`;
  };
  pageSet('{tree} Yggdrasil – Götterbaum', `
    <div class="treeHead"><div>{gold} <b>${fmt(save.gold)}</b></div><div>{star} <b>${spent}</b> / ${total} Talentpunkte</div></div>
    ${mineBarHtml()}
    <div class="hint">Tippe auf einen Knoten. Jeder Ast wächst aus dem darunter – Gold lässt den Weltenbaum erstrahlen.</div>
    <div class="treeWrap" id="treeWrap"><canvas id="treeCv"></canvas>${bands}${nodes}</div>
    <div class="sec">{sword} Deine Werte</div>
    <div class="statgrid big">
      <div><span>{sword} Angriff</span><b>${Math.round(b.atk)}</b></div><div><span>{heart} Leben</span><b>${b.hp}</b></div>
      <div><span>{speed} Würfe/s</span><b>${b.aspd.toFixed(2)}</b></div><div><span>{crit} Krit</span><b>${Math.round(b.crit * 100)} %</b></div>
    </div>
    <div class="statgrid small4">
      <div><span>{t_critdmg} Krit-Schaden</span><b>×${b.critMul.toFixed(2)}</b></div><div><span>{t_armor} Schutz</span><b>${Math.round(b.armor * 100)} %</b></div>
      <div><span>{t_dodge} Ausweichen</span><b>${Math.round(b.dodge * 100)} %</b></div><div><span>{t_regen} Regeneration</span><b>${(regenEff(b.regen, b.healMul) * 100).toFixed(2)} %/s</b></div>
    </div>
    <div class="sec">Schmiede (Juwelen)</div>${part('weapon', WEAPONS, 'Veredelung', 'Angriff (alle Waffen)')}${part('armor', ARMORS, 'Rüstung', 'Leben')}`);
  // Baum zeichnen
  const wrap = $('treeWrap'), cv = $('treeCv'), w = wrap.clientWidth, h = wrap.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (w > 0 && h > 0) {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
    const bgc = bg.getContext('2d'); bgc.scale(dpr, dpr); drawYggdrasil(bgc, w, h);
    treeAnimate(cv, bg);
  }
  $('pageBody').querySelectorAll('[data-tn]').forEach(el => el.onclick = () => openTreeNode(el.dataset.tn));
  $('pageBody').querySelectorAll('[data-fg]').forEach(bt => bt.onclick = () => {
    const k = bt.dataset.fg, list = k === 'weapon' ? WEAPONS : ARMORS, next = list[save.forge[k] + 1];
    if (next && save.gems >= next.cost) { save.gems -= next.cost; save.forge[k]++; persist(); sfx('buy'); renderPage(); }
  });
  // beim ersten Öffnen zu den Wurzeln scrollen
  requestAnimationFrame(() => {
    const bd = $('pageBody'); if (!bd) return;
    if (keepScroll !== null) bd.scrollTop = keepScroll;
    else { const tw = $('treeWrap'); bd.scrollTop = Math.max(0, tw.offsetTop + tw.offsetHeight - bd.clientHeight + 10); }
    treeFirstOpen = false;
  });
};
const _baum_setTab = setTab;
setTab = function (t) { if (t === 'power' && curTab !== 'power') treeFirstOpen = true; _baum_setTab(t); };

function openTreeNode(k) {
  if (k === 'root') {
    showPanel('{tree} Herz der Wurzeln', `<div class="center tdIc">{tree}</div><div class="hint center">Aus dem Herzen des Weltenbaums wachsen alle Äste.<br>Beginne mit <b>Tyrs Kraft</b>, <b>Odins Auge</b>, <b>Sleipnirs Hast</b>, <b>Ymirs Zähigkeit</b> oder <b>Freyrs Reichtum</b>.</div>`, [{ label: '{check} OK', cls: 'green', fn: hidePanel }]);
    return;
  }
  const u = UPG[k], l = treeLv(k), st = treeState(k), cost = upgCost(k, l), par = TREE[k].par;
  const parName = par === 'root' ? 'Herz der Wurzeln' : UPG[par].name;
  let req = '';
  if (st === 'lock') req = `<div class="hint center">{lock} Wird mit <b>Minenstufe ${u.tier}</b> freigeschaltet (aktuell ${save.mineLv}).</div>`;
  else if (st === 'need') req = `<div class="hint center">{lock} Benötigt zuerst <b>${parName}</b> (mind. Stufe 1).</div>`;
  const kids = Object.keys(TREE).filter(c => TREE[c].par === k).map(c => UPG[c].name);
  const html = `<div class="center tdIc">{t_${k}}</div>
    <div class="center"><b style="font-size:1rem;color:${RARITY[treeRar(k)].col}">${u.name}</b> <span class="lv">Stufe ${l} / ${u.max}</span></div>
    <div class="center"><span class="rarTag tr${treeRar(k)}" style="--rc:${RARITY[treeRar(k)].col}">${RARITY[treeRar(k)].name}es Talent</span></div>
    <div class="lvbar"><i style="width:${l / u.max * 100}%"></i><span>${l} / ${u.max}</span></div>
    <div class="statgrid"><div><span>Pro Stufe</span><b class="small">${u.desc}</b></div><div><span>Wächst aus</span><b class="small">${parName}</b></div></div>
    ${kids.length ? `<div class="small center" style="margin-top:.3rem">Öffnet den Weg zu: ${kids.join(', ')}</div>` : ''}
    ${req}
    ${st === 'own' || st === 'open' ? `<div class="costs"><span class="${save.gold >= cost ? '' : 'no'}">{gold} ${fmt(save.gold)} / ${fmt(cost)}</span></div>` : ''}`;
  const btns = [];
  if (st === 'own' || st === 'open') btns.push({ label: `{up} Wachsen lassen ({gold} ${fmt(cost)})`, cls: save.gold >= cost ? 'gold' : '', fn: () => {
    if (save.gold < cost) { sfx('error'); return; }
    save.gold -= cost; save.up[k]++; persist(); sfx('buy'); renderPage(); openTreeNode(k);
    const el = document.querySelector(`[data-tn="${k}"]`); if (el) { el.classList.add('grow'); }
  } });
  btns.push({ label: 'Schließen', fn: hidePanel });
  showPanel(`${u.name}`, html, btns);
}

/* ===== Erweiterung: neue Talente & Schlusssteine ===== */
Object.assign(UPG, {
  ullr:     { name: 'Ullrs Bogen',       desc: '+2 % Angriff (prozentual)',                     max: 25, base: 150, tier: 3 },
  sif:      { name: 'Sifs Goldhaar',     desc: '+3 % Leben (prozentual)',                       max: 25, base: 170, tier: 6 },
  vali:     { name: 'Valis Rache',       desc: '+1 % Schaden je 10 % fehlendem Leben',         max: 15, base: 280, tier: 10 },
  surtr:    { name: 'Surtrs Funke',      desc: '+3 % Chance, Gegner in Brand zu setzen',       max: 10, base: 900, tier: 15 },
  eir:      { name: 'Eirs Heilkunst',    desc: 'Heilt 0,4 % Leben pro besiegtem Gegner',       max: 10, base: 850, tier: 15 },
  hodr:     { name: 'Hödurs Blindwurf',  desc: '+2 % Chance auf einen zweiten Wurf',           max: 15, base: 1500, tier: 20 },
  gerd:     { name: 'Gerds Garten',      desc: '+4 % Juwelen am Ende jedes Laufs',             max: 15, base: 1400, tier: 20 },
  vidar:    { name: 'Vidars Vergeltung', desc: 'Wirft 6 % des erlittenen Schadens zurück',     max: 15, base: 1600, tier: 20 },
  gungnir:  { name: 'Gungnir',           desc: 'Jeder 6. Treffer ist ein Krit mit doppeltem Krit-Schaden', max: 1, base: 40000, tier: 25, key: true },
  draupnir: { name: 'Draupnir',          desc: '+25 % Gold – Elite & Bosse lassen einen Goldregen fallen', max: 1, base: 35000, tier: 25, key: true },
  megin:    { name: 'Megingjörd',        desc: '+12 % Angriff und +12 % Leben',                max: 1, base: 45000, tier: 25, key: true },
  ygg:      { name: 'Herz Yggdrasils',   desc: 'Mythisch: +10 % Angriff, Leben, Tempo, Gold & Erfahrung', max: 1, base: 120000, tier: 30, key: true },
  walhall:  { name: 'Ruf Walhalls',      desc: 'Einmal pro Lauf: statt zu fallen mit 50 % Leben zurück', max: 1, base: 50000, tier: 25, key: true },
});
['ullr', 'sif', 'vali', 'surtr', 'eir', 'hodr', 'gerd', 'vidar', 'gungnir', 'draupnir', 'megin', 'walhall', 'ygg'].forEach(k => { UPG[k].ic = `{t_${k}}`; if (typeof save.up[k] !== 'number') save.up[k] = 0; save.up[k] = clamp(save.up[k] | 0, 0, UPG[k].max); });

/* eigene Symbole */
Object.assign(TAL_BG, { ullr: ['#c8f08a', '#2a4a0a'], sif: ['#ffe07a', '#6a3a08'], vali: ['#ff8a6a', '#4a0a0a'], surtr: ['#ffb03a', '#4a0a02'], eir: ['#a8ffd0', '#0a4a2a'],
  hodr: ['#c8c8ff', '#1a1a4a'], gerd: ['#9affe0', '#0a3a3a'], vidar: ['#d8d0c0', '#2a2a32'], gungnir: ['#ffe9a0', '#3a1a5a'], draupnir: ['#fff0a0', '#7a4a08'], megin: ['#ffb07a', '#5a1a0a'], walhall: ['#fff4d0', '#3a2a5a'], ygg: ['#d8f4ff', '#0a2a5a'] });
Object.assign(TICON, {
  ullr: g => { g.lineCap = 'round'; for (const [lw, c] of [[5, OL], [2.6, '#c89a5a']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(-4, 0, 13, -1.2, 1.2); g.stroke(); }
    g.strokeStyle = '#e8e0d0'; g.lineWidth = 1; ln(g, -4 + Math.cos(-1.2) * 13, Math.sin(-1.2) * 13, -4 + Math.cos(1.2) * 13, Math.sin(1.2) * 13);
    for (const [lw, c] of [[4, OL], [2, '#e8e0d0']]) { g.strokeStyle = c; g.lineWidth = lw; ln(g, -10, 0, 12, 0); }
    g.beginPath(); g.moveTo(14, 0); g.lineTo(8, -4); g.lineTo(8, 4); g.closePath(); g.lineWidth = 1; fs(g, '#c8d0d8', OL); },
  sif: g => { g.lineCap = 'round'; for (let i = -1; i <= 1; i++) for (const [lw, c] of [[5.5, OL], [3.2, '#ffd34d']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(i * 6, -13); g.bezierCurveTo(i * 6 + 8, -5, i * 6 - 8, 3, i * 6, 13); g.stroke(); }
    g.fillStyle = '#fff4c0'; circ(g, -3, -8, 1.4); circ(g, 4, 2, 1.2); },
  vali: g => { g.save(); g.rotate(0.6); UI.sword(g); g.restore(); g.save(); g.rotate(-0.6); g.scale(-1, 1); UI.sword(g); g.restore(); },
  surtr: g => { g.beginPath(); g.moveTo(0, 15); g.bezierCurveTo(-14, 10, -12, -4, -3, -15); g.bezierCurveTo(-3, -6, 4, -6, 5, -12); g.bezierCurveTo(14, -2, 13, 10, 0, 15); g.closePath(); g.lineWidth = 2; fs(g, '#ff7a2a', OL);
    g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-7, 9, -6, 1, -1, -5); g.bezierCurveTo(1, 1, 6, 2, 6, 6); g.bezierCurveTo(6, 11, 3, 13, 0, 13); g.closePath(); g.fillStyle = '#ffe07a'; g.fill(); },
  eir: g => { g.beginPath(); g.ellipse(-5, 2, 6, 12, -0.5, 0, TAU); g.lineWidth = 1.8; fs(g, '#6ad08a', OL); g.beginPath(); g.ellipse(6, 0, 5, 10, 0.5, 0, TAU); fs(g, '#8af0a8', OL);
    g.fillStyle = '#fff'; g.strokeStyle = OL; g.lineWidth = 1.5; g.beginPath(); g.rect(4, 5, 10, 3.5); g.rect(7.25, 1.75, 3.5, 10); g.fill(); g.fillStyle = '#e83a3a'; g.fillRect(4.5, 5.5, 9, 2.5); g.fillRect(7.75, 2.25, 2.5, 9); },
  hodr: g => { for (const dy of [-5, 5]) { for (const [lw, c] of [[4.5, OL], [2.2, '#e8e0d0']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; ln(g, -12, dy, 9, dy); } g.beginPath(); g.moveTo(14, dy); g.lineTo(7, dy - 4); g.lineTo(7, dy + 4); g.closePath(); g.lineWidth = 1; fs(g, '#c8c8ff', OL); }
    g.fillStyle = '#1a1a2a'; g.fillRect(-15, -14, 30, 4); },
  gerd: g => { g.save(); g.scale(0.8, 0.8); UI.gem(g); g.restore(); g.fillStyle = '#6ab83a'; for (const [x, a] of [[-11, -0.6], [11, 0.6]]) { g.save(); g.translate(x, 8); g.rotate(a); ell(g, 0, 0, 3, 7); g.restore(); } },
  vidar: g => { g.beginPath(); g.moveTo(0, -15); g.lineTo(12, -9); g.lineTo(10, 6); g.lineTo(0, 15); g.lineTo(-10, 6); g.lineTo(-12, -9); g.closePath(); g.lineWidth = 2; fs(g, '#9aa0a8', OL);
    g.fillStyle = '#ff6a4a'; for (const [x, y] of [[0, -18], [15, -10], [-15, -10]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x * 0.6 + 2, y * 0.6 + 3); g.lineTo(x * 0.6 - 2, y * 0.6 + 3); g.closePath(); g.fill(); }
    g.strokeStyle = '#ffe07a'; g.lineWidth = 2; g.lineCap = 'round'; ln(g, -5, -2, 0, 4); ln(g, 0, 4, 6, -5); },
  gungnir: g => { g.lineCap = 'round'; for (const [lw, c] of [[5, OL], [2.6, '#a07a4a']]) { g.strokeStyle = c; g.lineWidth = lw; ln(g, -13, 13, 8, -8); }
    g.beginPath(); g.moveTo(15, -15); g.lineTo(4, -9); g.lineTo(9, -4); g.closePath(); g.lineWidth = 1.4; fs(g, '#e8f0ff', OL);
    g.save(); g.shadowColor = '#c27bff'; g.shadowBlur = 6; g.strokeStyle = '#d8a8ff'; g.lineWidth = 1.4; drawRune(g, 0, -4, 4, 0.9); g.restore(); },
  draupnir: g => { for (const [r, lw, c] of [[11, 7, OL], [11, 4.5, '#ffd34d']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, 11, 3.6, 4.6); g.stroke();
    for (const [x, y] of [[-12, -12], [13, -11], [12, 13]]) { g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.lineWidth = 1; fs(g, '#ffe07a', OL); } },
  megin: g => { rr(g, -16, -6, 32, 12, 3); g.lineWidth = 2; fs(g, '#7a4a2a', OL); rr(g, -6, -9, 12, 18, 2); fs(g, '#ffcf3a', OL);
    g.fillStyle = '#7a4a2a'; g.fillRect(-2.5, -5, 5, 10); g.fillStyle = '#ffe9a0'; for (const x of [-12, 12]) circ(g, x, 0, 1.6); },
  ygg: g => { g.save(); g.shadowColor = '#9ae4ff'; g.shadowBlur = 8; g.lineCap = 'round';
    for (const [lw, c] of [[5, OL], [2.6, '#e8f6ff']]) { g.strokeStyle = c; g.lineWidth = lw; ln(g, 0, 14, 0, -4); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(s * 10, -2, s * 12, -12); g.stroke(); g.beginPath(); g.moveTo(0, 14); g.quadraticCurveTo(s * 8, 12, s * 14, 16); g.stroke(); } }
    g.fillStyle = '#9ae4ff'; for (const [x, y] of [[0, -9], [-12, -14], [12, -14], [-7, -6], [7, -6]]) circ(g, x, y, 3); g.restore(); },
  walhall: g => { g.beginPath(); g.arc(0, 3, 11, Math.PI, 0); g.lineTo(11, 8); g.lineTo(-11, 8); g.closePath(); g.lineWidth = 2; fs(g, '#c8ccd4', OL);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 9, -2); g.quadraticCurveTo(s * 20, -10, s * 17, -16); g.quadraticCurveTo(s * 15, -8, s * 9, -6); g.closePath(); g.lineWidth = 1.4; fs(g, '#fff4d0', OL); }
    g.fillStyle = '#ffd34d'; g.fillRect(-11, 4, 22, 3); g.fillStyle = OL; g.fillRect(-1, -6, 2, 12); },
});

/* Wirkung */
const _bm_baseStats = baseStats;
baseStats = function () {
  const r = _bm_baseStats(), u = save.up;
  const yg = u.ygg ? 1.1 : 1;
  r.atk *= (1 + (u.ullr || 0) * 0.02) * (u.megin ? 1.12 : 1) * yg;
  r.aspd *= yg; r.xpMul *= yg; r.gold *= yg;
  r.hp = Math.round(r.hp * (1 + (u.sif || 0) * 0.03) * (u.megin ? 1.12 : 1) * yg);
  if (u.draupnir) r.gold *= 1.25;
  return r;
};
const _bm_playerDamage = playerDamage;
playerDamage = function () {
  const u = save.up;
  if (u.gungnir) { run.gHits = (run.gHits || 0) + 1; if (run.gHits % 6 === 0) { const c = p.crit, m = p.critMul; p.crit = 1; p.critMul = m * 2; const r = _bm_playerDamage(); p.crit = c; p.critMul = m; return r; } }
  const r = _bm_playerDamage();
  if (u.vali && p.maxHp > 0) r.d *= 1 + u.vali * 0.01 * (1 - p.hp / p.maxHp) * 10;
  return r;
};
const _bm_hitEnemy = hitEnemy;
hitEnemy = function (e, s) {
  _bm_hitEnemy(e, s);
  if (save.up.surtr && e.hp > 0 && Math.random() < save.up.surtr * 0.03) { e.burn = 3; e.burnDps = Math.max(e.burnDps || 0, p.atk * 0.35); }
};
const _bm_killEnemy = killEnemy;
killEnemy = function (e) {
  _bm_killEnemy(e);
  const u = save.up;
  if (u.eir && p && p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.004 * u.eir * (p.healMul || 1));
  if (u.draupnir && (e.elite || e.boss || e.champ) && e.type !== 'mirror') { for (let i = 0; i < 14; i++) dropPickup('gold', e.x, e.y, Math.round((5 + run.ch * 3) * p.goldMul)); addText(e.x, e.y - 55, 'Draupnir!', '#ffd34d', true); }
};
const _bm_fireVolley = fireVolley;
fireVolley = function (t) {
  _bm_fireVolley(t);
  if (save.up.hodr && Math.random() < save.up.hodr * 0.02) setTimeout(() => { if (state === 'play' && t && t.hp > 0) _bm_fireVolley(t); }, 110);
};
const _bm_hurtPlayer = hurtPlayer;
hurtPlayer = function (d) {
  const h = p ? p.hp : 0;
  _bm_hurtPlayer(d);
  const taken = h - (p ? p.hp : h);
  if (save.up.vidar && taken > 0) { const t = nearestTarget(p.x, p.y, null, 260); if (t) { damageEnemy(t, taken * 0.06 * save.up.vidar * 3, false, true); effects.push({ type: 'bolt', x1: p.x, y1: p.y, x2: t.x, y2: t.y, life: 0.18 }); } }
};
const _bm_playerDied = playerDied;
playerDied = function () {
  if (save.up.walhall && run && !run.walhall) {
    run.walhall = true; p.hp = p.maxHp * 0.5; p.inv = 2.5; ebullets = []; state = 'play';
    shake = 14; effects.push({ type: 'ring', x: p.x, y: p.y, r: 140, life: 0.7, max: 0.7, col: '255,240,200' }); spark(p.x, p.y, '#fff4d0', 30, 260, 4, 0.8);
    toast('{t_walhall} Der Ruf Walhalls holt dich zurück!', '#fff4d0'); sfx('level');
    return;
  }
  _bm_playerDied();
};
const _bm_endRun = endRun;
endRun = function (win) {
  if (save.up.gerd && run) run.gems = Math.round(run.gems * (1 + save.up.gerd * 0.04));
  _bm_endRun(win);
};
