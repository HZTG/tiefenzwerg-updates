/* ===== Tiefenzwerg – überarbeitete Räume (v1.8) =====
   Ersetzt renderFloor: verschiedene Raumstile (Steinplatten, Halle, Höhle, Boss-Arena),
   Randsteine, Lichtinseln und kapitelpassende Bodendetails. */

function rmTheme() {
  const t = CH.gb || ({ 1: 'mine', 2: 'crystal', 3: 'fire' })[run.ch] || 'mine';
  return t;
}
/* eine einzelne, leicht abgerundete Steinplatte mit Fase */
function rmFlag(g, x, y, w, h, rng, tint = 0) {
  if (w < 6 || h < 6) return;
  const base = shade(CH.floor, (rng() - 0.55) * 26 + tint);
  rr(g, x, y, w, h, 3.5); g.fillStyle = base; g.fill();
  // feine Körnung
  for (let i = 0, n = (w * h / 110) | 0; i < n; i++) {
    g.fillStyle = rng() < 0.5 ? `rgba(255,255,255,${0.025 + rng() * 0.06})` : `rgba(0,0,0,${0.05 + rng() * 0.1})`;
    g.fillRect(x + rng() * w, y + rng() * h, 1 + rng() * 1.8, 1 + rng() * 1.8);
  }
  // weiche Wölbung
  const gr = g.createLinearGradient(x, y, x + w * 0.4, y + h);
  gr.addColorStop(0, 'rgba(255,255,255,.07)'); gr.addColorStop(1, 'rgba(0,0,0,.12)');
  rr(g, x, y, w, h, 3.5); g.fillStyle = gr; g.fill();
  // Fase: Licht oben/links, Schatten unten/rechts
  g.lineWidth = 1.4;
  g.strokeStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(x + 2, y + h - 3); g.lineTo(x + 2, y + 2); g.lineTo(x + w - 3, y + 2); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(x + w - 1.5, y + 3); g.lineTo(x + w - 1.5, y + h - 1.5); g.lineTo(x + 3, y + h - 1.5); g.stroke();
  // Risse
  if (rng() < 0.22) {
    g.strokeStyle = 'rgba(0,0,0,.42)'; g.lineWidth = 1; let cx = x + rng() * w, cy = y + rng() * h; g.beginPath(); g.moveTo(cx, cy);
    for (let k = 0; k < 4; k++) { cx = clamp(cx + (rng() - 0.5) * 20, x + 2, x + w - 2); cy = clamp(cy + (rng() - 0.5) * 20, y + 2, y + h - 2); g.lineTo(cx, cy); }
    g.stroke();
  }
  // abgeplatzte Ecke
  if (rng() < 0.12) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(x + w, y + h); g.lineTo(x + w - 7, y + h); g.lineTo(x + w, y + h - 6); g.closePath(); g.fill(); }
  // Erzadern
  if (rng() < 0.07) for (let k = 0; k < 4; k++) {
    const ox = x + 5 + rng() * (w - 10), oy = y + 5 + rng() * (h - 10);
    g.fillStyle = CH.accent; g.globalAlpha = 0.7; g.fillRect(ox, oy, 2.4, 2.4); g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(ox, oy, 1, 1);
  }
}
function rmSlabs(g, rng, x0, y0, w0, h0, tint) {
  let y = y0;
  while (y < y0 + h0) {
    const h = 36 + rng() * 22; let x = x0 - rng() * 30;
    while (x < x0 + w0) { const w = 34 + rng() * 42; rmFlag(g, x + 1.5, y + 1.5, w - 3, h - 3, rng, tint); x += w; }
    y += h;
  }
}
function rmHall(g, rng) {
  const s = 62;
  for (let y = R.y, row = 0; y < R.y + R.h; y += s, row++) for (let x = R.x - 6, col = 0; x < R.x + R.w; x += s, col++) {
    const dark = (row + col) % 2 === 0;
    rmFlag(g, x + 1.5, y + 1.5, s - 3, s - 3, rng, dark ? -14 : 6);
    if (!dark && rng() < 0.5) { g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.strokeRect(x + 9, y + 9, s - 18, s - 18); }
  }
  // Laufsteg vom Tor nach unten
  const wd = 96, x = W / 2 - wd / 2;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 4, R.y, wd + 8, R.h);
  for (let y = R.y; y < R.y + R.h; y += 32) for (let k = 0; k < 3; k++) rmFlag(g, x + k * 32 + 1, y + 1, 30, 30, rng, 14);
  g.fillStyle = CH.accent; g.globalAlpha = 0.35; g.fillRect(x - 4, R.y, 3, R.h); g.fillRect(x + wd + 1, R.y, 3, R.h); g.globalAlpha = 1;
  rmRuneCircle(g, W / 2, R.y + R.h * 0.5, 92, rng, 0.33);
}
function rmCave(g, rng) {
  g.fillStyle = shade(CH.floor, -12); g.fillRect(R.x, R.y, R.w, R.h);
  for (let i = 0; i < 46; i++) {
    const x = R.x + rng() * R.w, y = R.y + rng() * R.h, r = 30 + rng() * 70, v = (rng() - 0.5) * 30;
    const gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, shade(CH.floor, v)); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 0.55; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
  }
  // flache Felsplatten
  for (let i = 0; i < 16; i++) {
    const cx = R.x + rng() * R.w, cy = R.y + rng() * R.h, r = 14 + rng() * 26, n = 7;
    g.beginPath(); for (let k = 0; k < n; k++) { const a = k * TAU / n + rng() * 0.4, q = r * (0.75 + rng() * 0.3); g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.7); } g.closePath();
    g.fillStyle = shade(CH.floor, 4 + rng() * 14); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.06)'; ell(g, cx - r * 0.2, cy - r * 0.2, r * 0.45, r * 0.22);
  }
  // Pfützen
  for (let i = 0; i < 3; i++) {
    const cx = R.x + 50 + rng() * (R.w - 100), cy = R.y + 80 + rng() * (R.h - 160), rx = 18 + rng() * 22, ry = rx * 0.45;
    g.fillStyle = 'rgba(0,0,0,.45)'; ell(g, cx, cy, rx, ry);
    g.fillStyle = 'rgba(120,160,200,.16)'; ell(g, cx, cy - 1, rx * 0.9, ry * 0.8);
    g.strokeStyle = 'rgba(220,240,255,.25)'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, rx * 0.8, ry * 0.7, 0, Math.PI * 1.15, Math.PI * 1.7); g.stroke();
  }
}
function rmArena(g, rng) {
  rmSlabs(g, rng, R.x, R.y, R.w, R.h, -10);
  const cx = W / 2, cy = R.y + 300;
  g.save(); g.beginPath(); g.arc(cx, cy, 236, 0, TAU); g.clip();
  g.fillStyle = shade(CH.floor, -48); g.fillRect(cx - 240, cy - 240, 480, 480);
  for (let ring = 0; ring < 4; ring++) {
    const r0 = 40 + ring * 49, r1 = r0 + 47, n = 8 + ring * 6, off = rng() * TAU;
    for (let k = 0; k < n; k++) {
      const a0 = off + k * TAU / n + 0.012, a1 = off + (k + 1) * TAU / n - 0.012;
      g.beginPath(); g.arc(cx, cy, r1, a0, a1); g.arc(cx, cy, r0 + 1.5, a1, a0, true); g.closePath();
      g.fillStyle = shade(CH.floor, (rng() - 0.5) * 22 + (ring % 2 ? 6 : -4)); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, r1 - 1.5, a0, a1); g.stroke();
    }
  }
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, 236, 0, TAU); g.stroke();
  g.strokeStyle = CH.accent; g.globalAlpha = 0.45; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 232, 0, TAU); g.stroke(); g.globalAlpha = 1;
  rmFlag(g, cx - 38, cy - 38, 76, 76, rng, 10);
  rmRuneCircle(g, cx, cy, 120, rng, 0.42);
}
/* leuchtender Runenkreis */
function rmRuneCircle(g, cx, cy, r, rng, a) {
  const col = CH.glow || CH.accent;
  g.save(); g.globalAlpha = a; g.shadowColor = col; g.shadowBlur = 10; g.strokeStyle = col; g.lineWidth = 2.2;
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
  g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, r - 16, 0, TAU); g.stroke();
  g.beginPath(); g.arc(cx, cy, r * 0.42, 0, TAU); g.stroke();
  const n = 12; g.lineWidth = 1.6; g.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    const ang = k * TAU / n - Math.PI / 2;
    drawRune(g, Math.floor(rng() * RUNE_GLYPHS.length), cx + Math.cos(ang) * (r - 8), cy + Math.sin(ang) * (r - 8), 1.05);
  }
  for (let k = 0; k < 3; k++) { const a0 = k * TAU / 3 - Math.PI / 2; g.beginPath(); g.moveTo(cx + Math.cos(a0) * r * 0.42, cy + Math.sin(a0) * r * 0.42); g.lineTo(cx + Math.cos(a0 + TAU / 3) * r * 0.42, cy + Math.sin(a0 + TAU / 3) * r * 0.42); g.stroke(); }
  g.restore();
  lights.push({ x: cx, y: cy, r: r * 1.2, a: 0.25 });
}
/* kapitelpassende Details */
function rmDetails(g, rng, th) {
  const rx = () => R.x + rng() * R.w, ry = () => R.y + rng() * R.h, rr_ = (a, b) => a + rng() * (b - a);
  const blot = (x, y, r, col) => { const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  if (th === 'mine' || th === 'rock') {
    for (let i = 0; i < 10; i++) { const nearWall = rng() < 0.6, cx = nearWall ? (rng() < 0.5 ? R.x + rr_(0, 40) : R.x + R.w - rr_(0, 40)) : rx(), cy = ry();
      for (let k = 0; k < 12; k++) { g.fillStyle = th === 'rock' ? `rgba(220,230,240,${rr_(0.05, 0.14)})` : `rgba(${70 + rng() * 30 | 0},${110 + rng() * 50 | 0},45,${rr_(0.1, 0.28)})`; circ(g, cx + rr_(-20, 20), cy + rr_(-14, 14), rr_(3, 9)); } }
    // Holzbohlen-Steg
    if (rng() < 0.5) { const y = R.y + rr_(200, R.h - 200); for (let x = R.x + 30; x < R.x + R.w - 30; x += 15) { g.fillStyle = shade('#6a4a2c', rr_(-15, 10)); g.fillRect(x, y, 13, 30); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + 27, 13, 3); g.fillStyle = '#2a2a2a'; circ(g, x + 3, y + 5, 1); circ(g, x + 3, y + 25, 1); } }
  } else if (th === 'crystal' || th === 'ice') {
    for (let i = 0; i < 9; i++) blot(rx(), ry(), rr_(30, 70), th === 'ice' ? 'rgba(220,245,255,.18)' : 'rgba(120,220,255,.12)');
    g.save(); g.shadowColor = '#bff4ff'; g.shadowBlur = 6; g.strokeStyle = 'rgba(200,240,255,.55)'; g.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) { let x = rx(), y = ry(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rr_(-26, 26); y += rr_(-18, 18); g.lineTo(x, y); if (rng() < 0.4) { g.moveTo(x, y); g.lineTo(x + rr_(-10, 10), y + rr_(-10, 10)); g.moveTo(x, y); } } g.stroke(); }
    g.restore();
    for (let i = 0; i < 26; i++) { const x = rx(), y = ry(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x, y, 1.4, 1.4); }
  } else if (th === 'fire') {
    g.save(); g.shadowColor = '#ff5a1a'; g.shadowBlur = 10; g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.8;
    for (let i = 0; i < 9; i++) { let x = rx(), y = ry(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += rr_(-22, 22); y += rr_(-22, 22); g.lineTo(x, y); } g.stroke(); emitters.push({ x, y, k: 'ember' }); }
    g.restore();
    for (let i = 0; i < 8; i++) blot(rx(), ry(), rr_(25, 55), 'rgba(20,10,8,.45)');
  } else if (th === 'thorn') {
    for (let i = 0; i < 10; i++) blot(rx(), ry(), rr_(30, 60), 'rgba(80,140,50,.22)');
    g.strokeStyle = '#4a3020'; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { let x = rng() < 0.5 ? R.x : R.x + R.w, y = ry(), a = x < W / 2 ? rr_(-0.5, 0.5) : Math.PI + rr_(-0.5, 0.5), wd = 7;
      for (let k = 0; k < 9; k++) { const nx = x + Math.cos(a) * 16, ny = y + Math.sin(a) * 16; g.lineWidth = wd; ln(g, x, y, nx, ny); if (rng() < 0.4) { g.fillStyle = '#6ab83a'; g.save(); g.translate(nx, ny); g.rotate(a + 1.2); ell(g, 0, -5, 2.5, 5); g.restore(); } x = nx; y = ny; a += rr_(-0.5, 0.5); wd = Math.max(2, wd - 0.6); } }
  } else if (th === 'ghost' || th === 'loki') {
    const col = th === 'ghost' ? '122,255,200' : '122,255,154';
    for (let i = 0; i < 8; i++) blot(rx(), ry(), rr_(40, 80), `rgba(${col},.07)`);
    g.save(); g.shadowColor = `rgb(${col})`; g.shadowBlur = 8; g.strokeStyle = `rgba(${col},.4)`; g.lineWidth = 1.4; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) drawRune(g, Math.floor(rng() * RUNE_GLYPHS.length), rx(), ry(), 1.6);
    if (th === 'loki') for (let i = 0; i < 3; i++) { let x = rx(), y = ry(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 12; k++) { x += 10; y += Math.sin(k * 0.9) * 8; g.lineTo(x, y); } g.stroke(); }
    g.restore();
  } else if (th === 'rune') {
    g.save(); g.shadowColor = '#ffcf6b'; g.shadowBlur = 6; g.strokeStyle = 'rgba(255,207,107,.35)'; g.lineWidth = 1.6; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) drawRune(g, Math.floor(rng() * RUNE_GLYPHS.length), rx(), ry(), 1.8);
    g.restore();
    for (let i = 0; i < 6; i++) blot(rx(), ry(), rr_(30, 60), 'rgba(0,0,0,.25)');
  } else if (th === 'rainbow') {
    const cs = ['255,90,90', '255,176,58', '255,233,90', '106,224,106', '90,176,255', '176,122,255'];
    for (let i = 0; i < 6; i++) { const y = ry(); g.fillStyle = `rgba(${cs[i]},.07)`; g.fillRect(R.x, y, R.w, 10); }
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(${pick(cs)},.6)`; g.fillRect(rx(), ry(), 1.6, 1.6); }
  }
  // Kiesel
  for (let i = 0; i < 50; i++) {
    const x = rx(), y = ry(), s = rr_(1.3, 3.6);
    g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, x + 0.8, y + 1, s, s * 0.7);
    g.fillStyle = shade(CH.rock, rr_(-10, 25)); ell(g, x, y, s, s * 0.7);
    g.fillStyle = 'rgba(255,255,255,.18)'; ell(g, x - s * 0.3, y - s * 0.3, s * 0.4, s * 0.25);
  }
}
/* Randsteine um die Spielfläche */
function rmCurb(g, rng) {
  const t = 9;
  const strip = (x, y, w, h, horiz) => {
    let p = 0; const len = horiz ? w : h;
    while (p < len) {
      const s = 18 + rng() * 16, bx = horiz ? x + p : x, by = horiz ? y : y + p, bw = horiz ? Math.min(s, len - p) : w, bh = horiz ? h : Math.min(s, len - p);
      rr(g, bx + 0.8, by + 0.8, bw - 1.6, bh - 1.6, 2); g.fillStyle = shade(CH.rock, -8 + rng() * 16); g.fill();
      g.fillStyle = 'rgba(255,255,255,.14)'; horiz ? g.fillRect(bx + 2, by + 1, bw - 4, 1.4) : g.fillRect(bx + 1, by + 2, 1.4, bh - 4);
      g.fillStyle = 'rgba(0,0,0,.35)'; horiz ? g.fillRect(bx + 2, by + bh - 2, bw - 4, 1.4) : g.fillRect(bx + bw - 2, by + 2, 1.4, bh - 4);
      p += s;
    }
  };
  strip(R.x, R.y + R.h - t, R.w, t, true);
  strip(R.x, R.y, t, R.h - t, false);
  strip(R.x + R.w - t, R.y, t, R.h - t, false);
}
renderFloor = function () {
  const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2;
  const g = c.getContext('2d'); g.scale(2, 2);
  const rng = mulberry32(run.ch * 1000 + run.room * 17 + run.seed);
  const rr_ = (a, b) => a + rng() * (b - a);
  lights = []; glowProps = []; emitters = []; roomZones = [];
  const th = rmTheme(), bossRoom = rk() === 5 || rk() === ROOMS;
  // --- Felswand ---
  g.fillStyle = CH.wall; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 520; i++) {
    const x = rng() * W, y = rng() * H;
    if (x > R.x + 6 && x < R.x + R.w - 6 && y > R.y + 6 && y < R.y + R.h - 6) continue;
    stoneBlob(g, x, y, rr_(5, 20), shade(CH.wall, rr_(-6, 24)), rng);
  }
  for (let i = 0; i < 40; i++) {
    const x = rng() * W, y = rng() * H;
    if (x > R.x - 4 && x < R.x + R.w + 4 && y > R.y - 4 && y < R.y + R.h + 4) continue;
    g.fillStyle = CH.accent; g.save(); g.translate(x, y); g.rotate(rng() * 3); g.fillRect(-2, -2, 4, 4); g.restore();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
  }
  // --- Boden ---
  g.fillStyle = shade(CH.floor, -52); g.fillRect(R.x, R.y, R.w, R.h);
  g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip();
  let style;
  if (bossRoom) style = 'arena';
  else if (run.room === 1) style = 'slabs';
  else { const r = rng(); style = r < 0.42 ? 'slabs' : r < 0.7 ? 'cave' : 'hall'; }
  if (style === 'arena') rmArena(g, rng);
  else if (style === 'hall') rmHall(g, rng);
  else if (style === 'cave') rmCave(g, rng);
  else rmSlabs(g, rng, R.x, R.y, R.w, R.h, 0);
  rmDetails(g, rng, th);
  // besondere Merkmale (1–2 pro Raum)
  if (style !== 'arena') {
    const feats = ['stream', 'ore', 'camp', 'battle', 'grates', 'shrooms'];
    if (style !== 'hall') feats.push('mosaic');
    const n = run.room === 1 ? 1 : rng() < 0.55 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const f = feats.splice(Math.floor(rng() * feats.length), 1)[0];
      ({ stream: rmStream, mosaic: rmMosaic, ore: rmOre, shrooms: rmShrooms, camp: rmCamp, battle: rmBattle, grates: rmGrates })[f](g, rng, th);
    }
    if (!roomZones.some(z => z.type === 'shroom') && run.room > 1 && rng() < 0.4) rmBifrost(g, rng);
  } else rmOre(g, rng);
  if (style !== 'hall' && style !== 'arena' && rng() < 0.35) drawRails(g, W / 2);
  // warme Lichtinseln unter den Fackeln
  for (const t of torches) { const gr = g.createRadialGradient(t.x, t.y, 4, t.x, t.y, 120); gr.addColorStop(0, 'rgba(255,190,110,.16)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(t.x - 120, t.y - 120, 240, 240); }
  rmCurb(g, rng);
  rmWalls(g, rng, th);
  g.restore();
  // Wandschatten
  const sh = (x, y, w, h, x0, y0, x1, y1, a = 0.6) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h); };
  sh(R.x, R.y, R.w, 60, 0, R.y, 0, R.y + 60, 0.75);
  sh(R.x, R.y, 40, R.h, R.x, 0, R.x + 40, 0, 0.55);
  sh(R.x + R.w - 40, R.y, 40, R.h, R.x + R.w, 0, R.x + R.w - 40, 0, 0.55);
  sh(R.x, R.y + R.h - 24, R.w, 24, 0, R.y + R.h, 0, R.y + R.h - 24, 0.45);
  // Hindernisse (weiche Kontaktschatten)
  for (const o of obstacles) { if (o.kind === 'rock' && typeof kgRockGroup === 'function') { g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, o.x + o.w / 2 + 2, o.y + o.h / 2 + 8, o.w / 2 + 6, o.h / 2 + 4); continue; } g.fillStyle = 'rgba(0,0,0,.18)'; rr(g, o.x - 4, o.y + 2, o.w + 8, o.h + 12, 16); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, o.x + 3, o.y + 8, o.w, o.h, 12); g.fill(); }
  for (const o of obstacles) if (o.kind === 'pit') drawPit(g, o, rng);
  placeProps(g, rng);
  for (const o of obstacles) if (o.kind === 'rock') { if (typeof kgRockGroup === 'function') kgRockGroup(g, o, rng); else for (let y = o.y; y < o.y + o.h; y += 50) for (let x = o.x; x < o.x + o.w; x += 50) drawRock(g, x, y, rng); }
  topWall(g, rng);
  rmWallTop(g, rng, th);
  for (let y = R.y + 40; y < R.y + R.h - 40; y += 180) for (const bx of [R.x - 17, R.x + R.w + 2]) beam(g, bx, y, 15, 96);
  // Banner an der Rückwand
  for (const bx of [R.x + 40, R.x + R.w - 40]) {
    const by = R.y - 52, col = CH.accent;
    g.fillStyle = '#3a2a1a'; g.fillRect(bx - 16, by - 2, 32, 4);
    g.beginPath(); g.moveTo(bx - 13, by); g.lineTo(bx + 13, by); g.lineTo(bx + 13, by + 38); g.lineTo(bx, by + 30); g.lineTo(bx - 13, by + 38); g.closePath();
    g.fillStyle = shade(col, -60); g.fill(); g.strokeStyle = '#140c06'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(bx - 13, by, 5, 36);
    g.save(); g.strokeStyle = col; g.lineWidth = 1.6; g.lineCap = 'round'; drawRune(g, (run.ch + (bx > W / 2 ? 2 : 0)) % RUNE_GLYPHS.length, bx, by + 15, 1.3); g.restore();
  }
  // Vignette
  const vg = g.createRadialGradient(W / 2, R.y + R.h / 2, R.h * 0.3, W / 2, R.y + R.h / 2, R.h * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  return c;
};

/* ===== v1.9: Raum-Merkmale & Wanddeko ===== */
function rmFree(x, y, r) { return !blockedAt(x, y, r, true) && x > R.x + r && x < R.x + R.w - r && y > R.y + r && y < R.y + R.h - r; }
function rmSpot(rng, r, y0 = R.y + 90, y1 = R.y + R.h - 140) {
  for (let i = 0; i < 40; i++) { const x = R.x + r + rng() * (R.w - 2 * r), y = y0 + rng() * (y1 - y0); if (rmFree(x, y, r) && Math.abs(y - (R.y + R.h - 60)) > 80) return { x, y }; }
  return null;
}
/* Bach / Magmanaht / gefrorener Bach quer durch den Raum, mit Brücke */
function rmStream(g, rng, th) {
  const y0 = R.y + 230 + rng() * (R.h - 470), amp = 10 + rng() * 10, ph = rng() * 6, w = 30;
  const yAt = x => y0 + Math.sin((x - R.x) * 0.018 + ph) * amp + Math.sin((x - R.x) * 0.047 + ph * 2) * amp * 0.35;
  const path = (off) => { g.beginPath(); for (let x = R.x - 5; x <= R.x + R.w + 5; x += 6) g.lineTo(x, yAt(x) - w / 2 - off); for (let x = R.x + R.w + 5; x >= R.x - 5; x -= 6) g.lineTo(x, yAt(x) + w / 2 + off); g.closePath(); };
  const fire = th === 'fire', ice = th === 'ice' || th === 'crystal';
  // Uferkies
  path(5); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill();
  for (let x = R.x; x < R.x + R.w; x += 7) for (const s of [-1, 1]) { g.fillStyle = shade(CH.rock, rng() * 20 - 5); ell(g, x + rng() * 4, yAt(x) + s * (w / 2 + 3 + rng() * 3), 2.5 + rng() * 2, 1.8 + rng()); }
  path(0);
  if (fire) {
    const lg = g.createLinearGradient(0, y0 - w, 0, y0 + w); lg.addColorStop(0, '#b8360a'); lg.addColorStop(0.5, '#ffb03a'); lg.addColorStop(1, '#b8360a');
    g.fillStyle = lg; g.fill();
    g.save(); g.clip();
    for (let i = 0; i < 30; i++) { const x = R.x + rng() * R.w, y = yAt(x) + (rng() - 0.5) * w * 0.6, r = 4 + rng() * 7; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + rng() * 0.5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7); } g.closePath(); g.fillStyle = 'rgba(40,14,6,.85)'; g.fill(); }
    g.shadowColor = '#ff5a1a'; g.shadowBlur = 12; g.strokeStyle = '#ffe07a'; g.lineWidth = 3;
    g.beginPath(); for (let x = R.x; x <= R.x + R.w; x += 8) g.lineTo(x, yAt(x) + Math.sin(x * 0.3) * 3); g.stroke();
    g.strokeStyle = '#ffd27a'; g.lineWidth = 1; g.stroke(); g.restore();
    for (let x = R.x + 30; x < R.x + R.w; x += 70) emitters.push({ x, y: yAt(x), k: 'ember' });
    for (let x = R.x + 40; x < R.x + R.w; x += 110) glowProps.push({ x, y: yAt(x), r: 40, col: '255,110,30', sp: 2 });
  } else {
    const gr = g.createLinearGradient(0, y0 - w, 0, y0 + w);
    gr.addColorStop(0, ice ? '#a8d8f0' : '#1c3a4a'); gr.addColorStop(0.5, ice ? '#d8f2ff' : '#2a5a6e'); gr.addColorStop(1, ice ? '#8ac0e0' : '#163040');
    g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    g.strokeStyle = ice ? 'rgba(255,255,255,.7)' : 'rgba(200,240,255,.35)'; g.lineWidth = 1.2;
    for (let i = 0; i < 26; i++) { const x = R.x + rng() * R.w, y = yAt(x) + (rng() - 0.5) * w * 0.7, l = 8 + rng() * 16; if (ice) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.6, y + (rng() - 0.5) * 10); g.lineTo(x + l, y + (rng() - 0.5) * 8); g.stroke(); } else ln(g, x, y, x + l, y); }
    g.restore();
    if (!ice) for (let x = R.x + 50; x < R.x + R.w; x += 130) glowProps.push({ x, y: yAt(x), r: 26, col: '150,220,255', sp: 3 });
  }
  path(0); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.stroke();
  // Brücke aus Bohlen
  let bx = R.x + 120 + rng() * (R.w - 240);
  if (typeof kgBridgeFree === 'function' && !kgBridgeFree(bx, yAt(bx), w)) { // Brücke nie zugestellt
    let ok = false; const off = Math.floor(rng() * 24);
    for (let i = 0; i < 24 && !ok; i++) { const c = R.x + 60 + (((i + off) % 24) + 0.5) / 24 * (R.w - 120); if (kgBridgeFree(c, yAt(c), w)) { bx = c; ok = true; } }
    if (!ok) { const yb = yAt(bx); obstacles = obstacles.filter(o => !(o.x < bx + 36 && o.x + o.w > bx - 36 && o.y < yb + w / 2 + 46 && o.y + o.h > yb - w / 2 - 46)); }
  }
  const by = yAt(bx);
  { const ys = []; for (let x = R.x; x <= R.x + R.w + 6; x += 6) ys.push(yAt(x)); if (fire) roomZones.push({ type: 'lava', ys, w, bx0: bx - 26, bx1: bx + 28 }); roomZones.push({ type: 'river', used: true, ys, w, bx0: bx - 22, bx1: bx + 24 }); }
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(bx - 24, by - w / 2 - 9, 52, w + 20);
  for (let k = 0; k < 6; k++) { const px = bx - 25 + k * 8.5; g.fillStyle = shade('#7a5232', rng() * 20 - 12); g.fillRect(px, by - w / 2 - 10, 7.5, w + 20); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(px, by - w / 2 - 10, 7.5, 1.5); g.fillStyle = '#2a2a2a'; circ(g, px + 3.7, by - w / 2 - 6, 0.9); circ(g, px + 3.7, by + w / 2 + 6, 0.9); }
  for (const s of [-1, 1]) for (const yy of [by - w / 2 - 12, by + w / 2 + 10]) { g.fillStyle = '#4a321e'; rr(g, bx + s * 29 - 3, yy - 3, 6, 8, 2); g.fill(); g.strokeStyle = '#1a0f07'; g.lineWidth = 1; g.stroke(); }
  g.strokeStyle = '#b89a6a'; g.lineWidth = 1.2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(bx + s * 29, by - w / 2 - 10); g.quadraticCurveTo(bx + s * 31, by, bx + s * 29, by + w / 2 + 12); g.stroke(); }
}
/* Zwergen-Mosaik: Sonne mit Hammer */
function rmMosaic(g, rng) {
  const p = rmSpot(rng, 80, R.y + 200, R.y + R.h - 220); if (!p) return;
  const { x, y } = p, cols = [CH.accent, shade(CH.accent, -40), '#e0b04a', shade(CH.floor, 30), '#c9c2b8'];
  g.fillStyle = 'rgba(0,0,0,.4)'; circ(g, x, y, 74);
  for (let ring = 0; ring < 5; ring++) {
    const r = 18 + ring * 11, n = 10 + ring * 7;
    for (let k = 0; k < n; k++) {
      const a = k * TAU / n + ring * 0.2, tx = x + Math.cos(a) * r, ty = y + Math.sin(a) * r;
      g.save(); g.translate(tx, ty); g.rotate(a); g.fillStyle = ring === 4 ? cols[k % 2 ? 1 : 2] : ring % 2 ? cols[0] : cols[3];
      g.globalAlpha = 0.75 + rng() * 0.25; g.fillRect(-4, -3.5, 8, 7); g.globalAlpha = 1; g.restore();
    }
  }
  // Sonnenstrahlen
  g.fillStyle = '#e0b04a'; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; g.beginPath(); g.moveTo(x + Math.cos(a - 0.12) * 20, y + Math.sin(a - 0.12) * 20); g.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); g.lineTo(x + Math.cos(a + 0.12) * 20, y + Math.sin(a + 0.12) * 20); g.fill(); }
  g.fillStyle = shade(CH.floor, -30); circ(g, x, y, 15);
  g.save(); g.translate(x, y); g.rotate(-0.6); g.fillStyle = '#c9c2b8'; g.fillRect(-1.6, -9, 3.2, 18); g.fillStyle = '#e0b04a'; g.fillRect(-7, -11, 14, 6); g.restore();
  g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 74, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 71, Math.PI, Math.PI * 1.6); g.stroke();
}
/* leuchtende Erzadern mit Kristallen */
function rmOre(g, rng) {
  const col = CH.glow || CH.accent, rgb = hexRgb(col.length === 7 ? col : '#ffb35a');
  for (let i = 0; i < 4; i++) {
    let x = R.x + 30 + rng() * (R.w - 60), y = R.y + 120 + rng() * (R.h - 260);
    g.save(); g.shadowColor = col; g.shadowBlur = 10; g.strokeStyle = col; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); const pts = [];
    for (let k = 0; k < 6; k++) { x += (rng() - 0.5) * 40; y += (rng() - 0.3) * 26; g.lineTo(x, y); pts.push([x, y]); }
    g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 0.7; g.stroke(); g.restore();
    const [cx, cy] = pts[2 + Math.floor(rng() * 3)];
    if (rmFree(cx, cy, 14)) { for (let k = 0; k < 4; k++) crystalSpike(g, cx + (k - 1.5) * 5, cy + 4, col, 9 + rng() * 9, (k - 1.5) * 0.35); glowProps.push({ x: cx, y: cy, r: 34, col: rgb, sp: 2.5 + rng() }); }
  }
}
/* Pilzring */
function rmShrooms(g, rng) {
  const p = rmSpot(rng, 60); if (!p) return;
  const col = CH.mush || '#9cff7a', rgb = hexRgb(col);
  g.fillStyle = 'rgba(80,140,60,.16)'; circ(g, p.x, p.y, 52);
  for (let k = 0; k < 10; k++) {
    const a = k * TAU / 10 + rng() * 0.2, x = p.x + Math.cos(a) * 44, y = p.y + Math.sin(a) * 30, s = 0.7 + rng() * 0.5;
    g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, x, y + 4 * s, 6 * s, 2 * s);
    g.fillStyle = '#e8e0c8'; g.fillRect(x - 1.5 * s, y - 2 * s, 3 * s, 6 * s);
    g.beginPath(); g.ellipse(x, y - 2 * s, 6 * s, 4 * s, 0, Math.PI, 0); g.closePath(); g.lineWidth = 0.8; fs(g, col, OL);
    g.fillStyle = 'rgba(255,255,255,.7)'; circ(g, x - 2 * s, y - 4 * s, 0.9 * s); circ(g, x + 2 * s, y - 3.4 * s, 0.7 * s);
    if (k % 2 === 0) glowProps.push({ x, y: y - 2, r: 22, col: rgb, sp: 1.5 + rng() * 2 });
  }
  emitters.push({ x: p.x, y: p.y, k: 'spore' });
  roomZones.push({ type: 'shroom', x: p.x, y: p.y, rx: 44, ry: 30, t: 0, used: false });
}
/* Bifröst-Kreis: Regenbogen-Runenring im Boden */
function rmBifrost(g, rng) {
  const p = rmSpot(rng, 52); if (!p) return;
  const { x, y } = p, cs = ['#ff5a5a', '#ffb03a', '#ffe95a', '#6ae06a', '#5ab0ff', '#b07aff'];
  g.fillStyle = 'rgba(0,0,0,.45)'; circ(g, x, y, 46);
  cs.forEach((c, i) => { g.strokeStyle = c; g.globalAlpha = 0.75; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 42 - i * 3.2, 0, TAU); g.stroke(); });
  g.globalAlpha = 1; g.fillStyle = shade(CH.floor, -40); circ(g, x, y, 22);
  g.save(); g.strokeStyle = '#fff4c0'; g.lineWidth = 1.4; g.lineCap = 'round'; g.shadowColor = '#fff'; g.shadowBlur = 6;
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8; drawRune(g, k, x + Math.cos(a) * 14, y + Math.sin(a) * 14, 0.7); }
  g.restore();
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; g.fillStyle = '#d8d0c0'; rr(g, x + Math.cos(a) * 49 - 3, y + Math.sin(a) * 49 - 3, 6, 6, 1.5); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke(); }
  glowProps.push({ x, y, r: 56, col: '255,240,200', sp: 2 });
  roomZones.push({ type: 'bifrost', x, y, rx: 36, ry: 36, t: 0, used: false });
}
/* verlassenes Lager */
function rmCamp(g, rng) {
  const p = rmSpot(rng, 45); if (!p) return;
  const { x, y } = p;
  // Schlafrolle
  g.save(); g.translate(x - 26, y - 4); g.rotate(-0.25);
  rr(g, -9, -18, 18, 36, 6); g.lineWidth = 1.2; fs(g, '#7a3a2a', OL);
  g.fillStyle = '#a85a3a'; g.fillRect(-9, -8, 18, 4); g.fillRect(-9, 4, 18, 4);
  rr(g, -8, -18, 16, 9, 4); fs(g, '#d8c8a8', OL); g.restore();
  // Feuerstelle
  const fx = x + 18, fy = y + 6;
  g.fillStyle = '#1a120c'; circ(g, fx, fy, 11);
  for (let k = 0; k < 9; k++) { const a = k * TAU / 9; g.beginPath(); g.ellipse(fx + Math.cos(a) * 12, fy + Math.sin(a) * 9, 4, 3, a, 0, TAU); g.lineWidth = 0.8; fs(g, shade(CH.rock, rng() * 20), OL); }
  g.strokeStyle = '#3a2414'; g.lineWidth = 2.5; ln(g, fx - 7, fy - 3, fx + 6, fy + 4); ln(g, fx - 5, fy + 5, fx + 7, fy - 4);
  g.fillStyle = '#ff7a2a'; for (let k = 0; k < 5; k++) circ(g, fx + (rng() - 0.5) * 10, fy + (rng() - 0.5) * 7, 1.2);
  emitters.push({ x: fx, y: fy, k: 'ember' }); glowProps.push({ x: fx, y: fy, r: 40, col: '255,140,50', sp: 7 });
  // Spitzhacke & Sack
  g.save(); g.translate(x + 6, y - 22); g.rotate(0.9); g.scale(0.7, 0.7); drawWeaponShape(g, 'pick', '#9a9aa0'); g.restore();
  g.beginPath(); g.ellipse(x + 40, y - 12, 8, 9, 0, 0, TAU); g.lineWidth = 1; fs(g, '#a08060', OL); g.fillStyle = '#6a5038'; g.fillRect(x + 37, y - 22, 6, 3);
}
/* Überreste eines Kampfes */
function rmBattle(g, rng) {
  for (let i = 0; i < 3; i++) {
    const p = rmSpot(rng, 24); if (!p) continue;
    const { x, y } = p;
    g.fillStyle = 'rgba(60,20,10,.22)'; ell(g, x, y, 22, 12);
    g.strokeStyle = '#d8ccb0'; g.lineWidth = 2.2; g.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const a = rng() * TAU, l = 6 + rng() * 6, bx = x + (rng() - 0.5) * 30, by = y + (rng() - 0.5) * 14; ln(g, bx, by, bx + Math.cos(a) * l, by + Math.sin(a) * l); }
    if (rng() < 0.6) { g.beginPath(); g.arc(x + 8, y - 2, 9, 0, Math.PI * 1.3); g.lineTo(x + 8, y - 2); g.closePath(); g.lineWidth = 1; fs(g, '#6a4a2a', OL); g.strokeStyle = '#8a8a90'; g.lineWidth = 1.5; g.beginPath(); g.arc(x + 8, y - 2, 7.5, 0, Math.PI * 1.3); g.stroke(); }
    if (rng() < 0.6) { g.save(); g.translate(x - 12, y + 2); g.rotate(rng() * 3); g.scale(0.55, 0.55); drawWeaponShape(g, pick(['axe', 'spear', 'hammer']), '#7a6a5a'); g.restore(); }
    g.fillStyle = '#e8e0cc'; ell(g, x - 2, y - 6, 4.5, 4); g.fillStyle = '#1a1a1a'; circ(g, x - 3.6, y - 6.5, 1); circ(g, x - 0.4, y - 6.5, 1);
  }
}
/* Bodengitter mit aufsteigendem Dunst */
function rmGrates(g, rng) {
  for (let i = 0; i < 2; i++) {
    const p = rmSpot(rng, 22); if (!p) continue;
    const { x, y } = p;
    g.fillStyle = '#050302'; rr(g, x - 16, y - 12, 32, 24, 3); g.fill();
    const gr = g.createRadialGradient(x, y, 1, x, y, 16); gr.addColorStop(0, `rgba(${hexRgb(CH.accent)},.25)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 16, y - 12, 32, 24);
    g.strokeStyle = '#4a4c52'; g.lineWidth = 2.6; for (let k = -12; k <= 12; k += 6) ln(g, x + k, y - 12, x + k, y + 12); ln(g, x - 16, y, x + 16, y);
    g.strokeStyle = '#2a2a2e'; g.lineWidth = 2; rr(g, x - 16, y - 12, 32, 24, 3); g.stroke();
    emitters.push({ x, y, k: 'spore' });
  }
}
/* Deko an Seitenwänden und in den Ecken */
function rmWalls(g, rng, th) {
  const crystalCol = { crystal: '#7fe9ff', ice: '#e0f6ff', rune: '#ffcf6b', rainbow: null, loki: '#7aff9a', ghost: '#7affc8' }[th];
  for (const side of [-1, 1]) {
    const ex = side < 0 ? R.x + 2 : R.x + R.w - 2;
    for (let i = 0; i < 4; i++) {
      const y = R.y + 70 + rng() * (R.h - 160);
      if (crystalCol !== undefined || th === 'rainbow') {
        const cols = th === 'rainbow' ? ['#ff8a8a', '#ffe08a', '#8affa0', '#8ac8ff'] : [crystalCol];
        for (let k = 0; k < 3; k++) crystalSpike(g, ex, y + k * 5 - 5, pick(cols), 10 + rng() * 10, side * (1.2 + k * 0.25 - 0.25));
        glowProps.push({ x: ex - side * 6, y, r: 26, col: hexRgb(th === 'rainbow' ? '#ffffff' : crystalCol), sp: 2 + rng() });
      } else if (th === 'thorn') {
        g.strokeStyle = '#3a2818'; g.lineWidth = 4; g.lineCap = 'round'; let x = ex, yy = y; g.beginPath(); g.moveTo(x, yy);
        for (let k = 0; k < 4; k++) { x -= side * (5 + rng() * 6); yy += 6 + rng() * 6; g.lineTo(x, yy); } g.stroke();
        g.fillStyle = '#6ab83a'; ell(g, x, yy, 3, 4.5);
      } else {
        // Stalagmiten / Felszacken
        for (let k = 0; k < 2; k++) { const yy = y + k * 9; g.beginPath(); g.moveTo(ex, yy - 6); g.lineTo(ex - side * (12 + rng() * 8), yy); g.lineTo(ex, yy + 6); g.closePath(); g.lineWidth = 1; fs(g, shade(CH.rock, rng() * 18 - 4), OL); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(ex, yy - 6); g.lineTo(ex - side * 10, yy - 1); g.lineTo(ex, yy - 2); g.fill(); }
        if (th === 'fire' && rng() < 0.5) { glowProps.push({ x: ex - side * 4, y, r: 22, col: '255,110,30', sp: 4 }); }
      }
    }
  }
  // Ecken
  const corners = [[R.x, R.y, 1, 1], [R.x + R.w, R.y, -1, 1], [R.x, R.y + R.h, 1, -1], [R.x + R.w, R.y + R.h, -1, -1]];
  for (const [cx, cy, sx, sy] of corners) {
    if (th === 'mine' || th === 'ghost' || th === 'rock' || th === 'loki') {
      g.strokeStyle = th === 'ghost' || th === 'loki' ? 'rgba(180,255,220,.35)' : 'rgba(230,230,230,.3)'; g.lineWidth = 0.8;
      for (let k = 0; k < 6; k++) { const a = (k / 5) * Math.PI / 2; ln(g, cx, cy, cx + sx * Math.cos(a) * 42, cy + sy * Math.sin(a) * 42); }
      for (let r = 10; r <= 40; r += 8) { g.beginPath(); for (let k = 0; k <= 5; k++) { const a = (k / 5) * Math.PI / 2, q = r + (k % 2 ? -2 : 0); g.lineTo(cx + sx * Math.cos(a) * q, cy + sy * Math.sin(a) * q); } g.stroke(); }
    } else if (th === 'ice' || th === 'crystal') {
      g.fillStyle = 'rgba(230,248,255,.25)'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + sx * 50, cy); g.quadraticCurveTo(cx + sx * 18, cy + sy * 18, cx, cy + sy * 50); g.closePath(); g.fill();
      for (let k = 0; k < 4; k++) crystalSpike(g, cx + sx * (8 + k * 8), cy + sy * 6, '#e8f8ff', 8 + rng() * 6, sy > 0 ? Math.PI : 0);
    } else if (th === 'rune' || th === 'rainbow') {
      for (let k = 0; k < 40; k++) { const a = rng() * Math.PI / 2, d = rng() * rng() * 46; g.fillStyle = rng() < 0.3 ? '#ffe9a0' : '#c9a24a'; g.globalAlpha = 0.55; g.fillRect(cx + sx * Math.cos(a) * d, cy + sy * Math.sin(a) * d, 1.6, 1.6); }
      g.globalAlpha = 1;
    } else if (th === 'thorn') {
      g.fillStyle = 'rgba(90,150,50,.3)'; circ(g, cx + sx * 12, cy + sy * 12, 26);
      g.fillStyle = '#6ab83a'; for (let k = 0; k < 6; k++) ell(g, cx + sx * (6 + rng() * 30), cy + sy * (6 + rng() * 30), 2.5, 4);
    } else if (th === 'fire') {
      for (let k = 0; k < 14; k++) { g.fillStyle = shade('#3a2a24', rng() * 20); circ(g, cx + sx * rng() * 34, cy + sy * rng() * 34, 2 + rng() * 4); }
    }
  }
}
/* Wanddeko oben: Erzglitzern + hängendes Moos/Eiszapfen */
function rmWallTop(g, rng, th) {
  const y = R.y + 2;
  for (let i = 0; i < 14; i++) {
    const x = R.x + rng() * R.w;
    if (Math.abs(x - W / 2) < DOOR_W / 2 + 20) continue;
    if (th === 'ice' || th === 'crystal') { g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x, y + 8 + rng() * 12); g.lineTo(x + 3, y); g.closePath(); g.fillStyle = 'rgba(220,245,255,.8)'; g.fill(); }
    else if (th === 'thorn' || th === 'mine') { g.strokeStyle = th === 'thorn' ? '#4a7a2a' : 'rgba(90,140,60,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y + 6, x - 1, y + 10 + rng() * 10); g.stroke(); }
    else if (th === 'ghost' || th === 'loki') { g.strokeStyle = 'rgba(122,255,200,.25)'; g.lineWidth = 1; ln(g, x, y, x, y + 6 + rng() * 14); }
  }
}
