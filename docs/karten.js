'use strict';
/* =====================================================================
   Karten-Feinschliff (6.5)
   · Felsen mit runden Kanten (man bleibt nicht mehr an unsichtbaren Ecken hängen)
   · Felsen als Geröll-Gruppen statt Klötze; kleine Einzelbrocken
   · neue, feinere Hindernis-Layouts
   · die Brücke über Lava ist nie mehr zugestellt
   ===================================================================== */

/* ---------- runde Kollision für Felsen ---------- */
function kgRad(o) { return o.kind === 'rock' ? Math.min(17, o.w / 2, o.h / 2) : 0; }
{
  const _po = pushOut;
  pushOut = function (e, o) {
    const rd = kgRad(o); if (!rd) return _po(e, o);
    const ix0 = o.x + rd, ix1 = o.x + o.w - rd, iy0 = o.y + rd, iy1 = o.y + o.h - rd;
    const nx = clamp(e.x, ix0, ix1), ny = clamp(e.y, iy0, iy1), dx = e.x - nx, dy = e.y - ny, d = Math.hypot(dx, dy), m = e.r + rd;
    if (d >= m) return false;
    if (d === 0) return _po(e, o);
    const k = (m - d) / d; e.x += dx * k; e.y += dy * k; return true;
  };
  const _ba = blockedAt;
  blockedAt = function (x, y, r, includePits) {
    for (const o of obstacles) {
      if (o.kind === 'pit' && !includePits) continue;
      const rd = kgRad(o), nx = clamp(x, o.x + rd, o.x + o.w - rd), ny = clamp(y, o.y + rd, o.y + o.h - rd);
      if ((x - nx) ** 2 + (y - ny) ** 2 < (r + rd) ** 2) return true;
    }
    return false;
  };
  rockAt = function (x, y) {
    if (x < R.x || x > R.x + R.w || y < R.y || y > R.y + R.h) return true;
    for (const o of obstacles) {
      if (o.kind !== 'rock' || x < o.x || x > o.x + o.w || y < o.y || y > o.y + o.h) continue;
      const rd = kgRad(o), nx = clamp(x, o.x + rd, o.x + o.w - rd), ny = clamp(y, o.y + rd, o.y + o.h - rd);
      if ((x - nx) ** 2 + (y - ny) ** 2 < rd * rd) return true;
    }
    return false;
  };
}

/* ---------- neue, feinere Layouts (Einheiten = 50 px, Bruchteile erlaubt) ---------- */
TEMPLATES.push(
  [[1.5, 4, 0.6, 0.6], [3.1, 6.6, 0.6, 0.6], [6.4, 4.4, 0.7, 0.7], [8, 7.2, 0.6, 0.6], [4.6, 9.2, 0.8, 0.8], [1.6, 10.2, 0.6, 0.6]],           // Geröllfeld
  [[2.4, 5, 0.7, 0.7], [6.9, 5, 0.7, 0.7], [2.4, 8.6, 0.7, 0.7], [6.9, 8.6, 0.7, 0.7], [4.65, 6.8, 0.7, 0.7]],                                 // Säulenhalle
  [[4, 6.2, 2, 1, 'pit'], [3.2, 6.4, 0.6, 0.6], [6.2, 6.6, 0.6, 0.6], [1.5, 10, 0.7, 0.7], [7.8, 3.5, 0.7, 0.7]],                               // Tümpel mit Steinen
  [[0, 4, 2.4, 0.7], [7.6, 6.6, 2.4, 0.7], [0, 9.2, 2.4, 0.7]],                                                                                  // Zickzack-Gang
  [[1, 3.5, 1, 1], [2, 4.5, 0.7, 0.7], [8, 8.5, 1, 1], [7.3, 9.5, 0.7, 0.7], [4.6, 6.6, 0.8, 0.8]],                                             // Felsrippen
  [[3, 5, 0.6, 0.6], [6.4, 5, 0.6, 0.6], [4.7, 3.8, 0.6, 0.6], [4.7, 6.3, 0.6, 0.6], [1, 9, 1.4, 0.7, 'pit'], [7.6, 9, 1.4, 0.7, 'pit']],      // Runenkreuz
);

/* ---------- Geröll statt Klötze ---------- */
function kgPebble(g, cx, cy, r, rng, flat) {
  const n = 7, pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2, k = 0.78 + rng() * 0.3; pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k * (flat ? 0.7 : 0.88)]); }
  if (!flat) { g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, cx + 1.5, cy + r * 0.7, r * 1.05, r * 0.35); }
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y + r * 0.22) : g.moveTo(x, y + r * 0.22)); g.closePath(); g.fillStyle = shade(CH.rock, -42); g.fill();
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
  const gr = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gr.addColorStop(0, shade(CH.rock, 28 + rng() * 10)); gr.addColorStop(1, shade(CH.rock, -26));
  g.fillStyle = gr; g.fill(); g.strokeStyle = '#120c08'; g.lineWidth = r > 9 ? 1.4 : 1; g.stroke();
  if (r > 6) { g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(pts[6][0], pts[6][1]); g.lineTo(pts[0][0], pts[0][1]); g.lineTo(pts[1][0], pts[1][1]); g.lineTo(cx, cy - r * 0.15); g.closePath(); g.fill(); }
  if (r > 10) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - r * 0.4, cy); g.lineTo(cx, cy + r * 0.25); g.lineTo(cx + r * 0.35, cy + r * 0.05); g.stroke(); }
}
function kgAccent(g, cx, cy, r, rng) {
  if (run.ch === 1 && rng() < 0.7) { g.fillStyle = 'rgba(90,150,60,.7)'; for (let i = 0; i < 4; i++) circ(g, cx - r * 0.5 + rng() * r, cy - r * 0.75 + rng() * 4, 1.5 + rng() * 2); }
  else if (run.ch === 2 && rng() < 0.5) { crystalSpike(g, cx + (rng() - 0.5) * r * 0.6, cy - r * 0.35, CH.accent, r * 0.55 + rng() * 4, (rng() - 0.5) * 0.8); glowProps.push({ x: cx, y: cy - r * 0.5, r: r, col: '127,227,255', sp: 2 + rng() }); }
  else if (rng() < 0.5) { g.fillStyle = CH.accent; g.fillRect(cx - r * 0.3 + rng() * r * 0.6, cy - r * 0.2 + rng() * r * 0.4, 2.4, 2.4); }
}
function kgRockGroup(g, o, rng) {
  if (o.w < 50 || o.h < 50) { // einzelner Brocken
    const r = Math.min(o.w, o.h) / 2 + 3, cx = o.x + o.w / 2, cy = o.y + o.h / 2 - 2;
    kgPebble(g, cx, cy, r, rng); kgAccent(g, cx, cy, r, rng);
    if (o.w > o.h * 1.6) for (let x = o.x + r; x < o.x + o.w - r * 0.6; x += r * 1.3) { kgPebble(g, x + (rng() - 0.5) * 4, cy + (rng() - 0.5) * 3, r * (0.85 + rng() * 0.2), rng); }
  } else {
    for (let y = o.y; y < o.y + o.h - 1; y += 50) for (let x = o.x; x < o.x + o.w - 1; x += 50) drawRock(g, x + (rng() - 0.5) * 5, y + (rng() - 0.5) * 4, rng);
    // Füllsteine an den Nahtstellen, damit Gruppen wie ein Felsen wirken
    for (let y = o.y; y < o.y + o.h - 1; y += 50) for (let x = o.x + 50; x < o.x + o.w - 1; x += 50) kgPebble(g, x + (rng() - 0.5) * 4, y + 30 + (rng() - 0.5) * 6, 10 + rng() * 4, rng);
    for (let y = o.y + 50; y < o.y + o.h - 1; y += 50) for (let x = o.x; x < o.x + o.w - 1; x += 50) kgPebble(g, x + 25 + (rng() - 0.5) * 6, y + 2, 10 + rng() * 3, rng);
  }
  // loses Geröll am Rand (nur Deko)
  const n = 2 + Math.floor(rng() * 3);
  for (let i = 0; i < n; i++) {
    const side = Math.floor(rng() * 4), t = rng();
    const x = side < 2 ? o.x + t * o.w : side === 2 ? o.x - 5 : o.x + o.w + 5, y = side === 0 ? o.y + o.h + 6 : side === 1 ? o.y - 3 : o.y + t * o.h;
    kgPebble(g, x, y, 2.5 + rng() * 3, rng, true);
  }
}

/* ---------- Brücke über Lava nie zugestellt ---------- */
function kgBridgeFree(bx, y, w) {
  const x0 = bx - 36, x1 = bx + 36, y0 = y - w / 2 - 46, y1 = y + w / 2 + 46;
  return !obstacles.some(o => o.x < x1 && o.x + o.w > x0 && o.y < y1 && o.y + o.h > y0);
}
