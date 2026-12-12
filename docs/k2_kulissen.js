'use strict';
/* =====================================================================
   Kapitel 2 – Menü-Kulissen für Level 21–40
   Jede Region hat ihre eigene Kulisse; die 5 Level einer Region variieren
   Tageslicht, Farbe und ein Wahrzeichen (Wrack, Spielbrett, Hirsch, Drache …)
   ===================================================================== */
function k2Sc(i) { const C = CHAPTERS[K2_FIRST - 1 + i]; return { C, k: i % 5, acc: hexRgb(C.accent || '#ffffff'), glow: hexRgb(C.glow || C.accent || '#ffffff') }; }

/* ---------- Ægirs Grund (unter Wasser) ---------- */
function k2ScSee(i) {
  const { C, k, glow } = k2Sc(i);
  return {
    bg(g, r) {
      kGrad(g, 0, H, [shade('#1a7a8a', k * -6), shade('#0e4a62', k * -5), shade('#083048', -k * 4), '#04121c']);
      kGlow(g, W / 2, -40, 380, '200,255,255', 0.35);
      // ferne Riffkämme
      kRidge(g, r, 420, 50, 34, 'rgba(10,60,80,.75)');
      kRidge(g, r, 470, 40, 26, 'rgba(6,40,58,.9)');
      if (k === 3 || k === 4) { // Wrack der Naglfar / Ráns Halle: Schiffsrumpf
        g.save(); g.translate(W / 2 + (k === 3 ? 40 : -60), 430); g.rotate(k === 3 ? -0.12 : 0.08);
        g.fillStyle = '#1e2a2a'; g.beginPath(); g.moveTo(-190, -40); g.quadraticCurveTo(-120, 40, 0, 46); g.quadraticCurveTo(140, 40, 200, -60); g.lineTo(170, -40); g.quadraticCurveTo(0, -10, -160, -30); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(120,180,170,.25)'; g.lineWidth = 2; for (let y = -26; y < 40; y += 12) { g.beginPath(); g.moveTo(-160, y); g.quadraticCurveTo(0, y + 30, 180, y - 30); g.stroke(); }
        g.fillStyle = '#18221f'; g.fillRect(-10, -220, 12, 200); g.save(); g.rotate(-0.3); g.fillRect(-60, -170, 120, 8); g.restore();
        g.fillStyle = 'rgba(160,200,180,.25)'; g.beginPath(); g.moveTo(0, -210); g.lineTo(80, -120); g.lineTo(6, -100); g.closePath(); g.fill();
        g.restore();
      }
      if (k === 4) { // Ráns Netz spannt sich über die Szene
        g.strokeStyle = 'rgba(220,210,170,.28)'; g.lineWidth = 1.5;
        for (let x = -40; x < W + 40; x += 34) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 30, 160, x - 10, 300); g.stroke(); }
        for (let y = 20; y < 300; y += 30) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(W / 2, y + 40 - y * 0.1, W, y); g.stroke(); }
      }
      kFloor(g, 520, '#c8b080', '#4a3a24');
      for (let n = 0; n < 7; n++) { g.strokeStyle = 'rgba(255,240,200,.18)'; g.lineWidth = 2; g.beginPath(); const y = 540 + n * 30; for (let x = 0; x <= W; x += 10) g.lineTo(x, y + Math.sin(x * 0.04 + n) * 4); g.stroke(); }
      // Korallen
      const cols = ['#ff7a8a', '#ffb070', '#c890ff', '#7ae0d0'];
      for (let n = 0; n < 9; n++) { const x = r() * W, y = 530 + r() * 120, s = 0.8 + r() * 1.2, c = cols[(n + k) % 4];
        g.strokeStyle = c; g.lineCap = 'round'; const br = (x0, y0, a, l, w, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); if (d) { br(x1, y1, a - 0.5, l * 0.75, w * 0.7, d - 1); br(x1, y1, a + 0.45, l * 0.72, w * 0.7, d - 1); } };
        br(x, y, -Math.PI / 2, 22 * s, 6 * s, 3); }
      for (let n = 0; n < 14; n++) { const x = r() * W, y = 560 + r() * 200; g.fillStyle = r() < 0.5 ? '#f0d8c0' : '#ffd0e0'; g.beginPath(); g.arc(x, y, 4 + r() * 3, Math.PI, TAU); g.fill(); }
      kVignette(g, 0.55);
    },
    fx(g, t) {
      kAdd(g, () => { for (let n = 0; n < 5; n++) { const x = 60 + n * 110 + Math.sin(t * 0.3 + n) * 30; g.fillStyle = `rgba(200,255,255,${0.05 + Math.sin(t * 0.7 + n * 1.3) * 0.03})`; g.beginPath(); g.moveTo(x - 20, 0); g.lineTo(x + 20, 0); g.lineTo(x + 90, 560); g.lineTo(x + 10, 560); g.closePath(); g.fill(); } });
      // Tang wiegt sich
      for (const [x, h, c] of [[30, 300, '#1e5a3a'], [70, 220, '#2a7a4a'], [480, 280, '#1e5a3a'], [520, 200, '#2a7a4a']]) { g.strokeStyle = c; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 620); for (let s = 1; s <= 10; s++) g.lineTo(x + Math.sin(t * 1.2 + s * 0.6 + x) * s * 2.2, 620 - s * h / 10); g.stroke(); }
      // Fischschwarm
      const fx = ((t * 34) % (W + 300)) - 150; g.fillStyle = `rgba(${glow},.75)`;
      for (let n = 0; n < 9; n++) { const x = fx + (n % 3) * 22 + Math.sin(t * 3 + n) * 3, y = 200 + Math.floor(n / 3) * 16 + Math.sin(t * 2 + n) * 4; g.beginPath(); g.ellipse(x, y, 7, 3, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x - 11, y - 4); g.lineTo(x - 11, y + 4); g.fill(); }
      g.strokeStyle = 'rgba(220,250,255,.6)'; g.lineWidth = 1.2;
      const N = Math.round(26 * [0.3, 0.65, 1][GFX.particles ?? 2]); for (let n = 0; n < N; n++) { const a = kHash(n, 41), sp = 30 + kHash(n, 42) * 40, y = 640 - kFrac(t * sp / 660 + kHash(n, 43)) * 660, x = a * W + Math.sin(t * 2 + n) * 6; g.beginPath(); g.arc(x, y, 1.5 + kHash(n, 44) * 3, 0, TAU); g.stroke(); }
      if (C.boss && k === 1) kAdd(g, () => { kGlow(g, W / 2, 300, 120 + Math.sin(t * 2) * 10, '150,240,255', 0.18); });
    },
  };
}

/* ---------- Iðavöllr (Wiese der neuen Welt) ---------- */
function k2ScWiese(i) {
  const { k, glow } = k2Sc(i);
  const dusk = k === 1 || k === 4, sky = dusk ? ['#ffb07a', '#ffd8a0', '#c8e0a8'] : ['#7ac8ff', '#bfe6ff', '#e8f4d0'];
  return {
    bg(g, r) {
      kGrad(g, 0, 470, sky);
      g.fillStyle = dusk ? 'rgba(255,240,200,.9)' : 'rgba(255,255,230,.95)'; circ(g, dusk ? 140 : 420, dusk ? 300 : 110, dusk ? 46 : 32); kGlow(g, dusk ? 140 : 420, dusk ? 300 : 110, 180, '255,240,190', 0.5);
      // Hügelketten
      const hill = (base, amp, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, base - Math.sin(x * 0.008 + ph) * amp - Math.sin(x * 0.021 + ph * 2) * amp * 0.3); g.lineTo(W, H); g.closePath(); g.fill(); };
      hill(400, 40, dusk ? '#8aa870' : '#8ac8a0', r() * 6); hill(440, 30, dusk ? '#6a9a50' : '#6ab870', r() * 6);
      if (k === 2 || k === 4) { // Spielbrett auf dem Feld
        g.save(); g.translate(W / 2, 520); g.scale(1, 0.38); for (let a = -4; a < 4; a++) for (let b = -4; b < 4; b++) { g.fillStyle = (a + b) & 1 ? 'rgba(255,230,150,.55)' : 'rgba(120,90,40,.45)'; g.fillRect(a * 34, b * 34, 34, 34); } g.restore();
        for (const [x, y, s] of [[200, 500, 1], [330, 520, 1.1], [260, 470, 0.8]]) { g.fillStyle = '#ffd040'; g.beginPath(); g.ellipse(x, y, 10 * s, 4 * s, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 8 * s, y); g.lineTo(x - 3 * s, y - 20 * s); g.lineTo(x + 3 * s, y - 20 * s); g.lineTo(x + 8 * s, y); g.fill(); circ(g, x, y - 24 * s, 6 * s); }
      } else if (k === 1) { // Rabenhügel: kahler Baum
        g.save(); kTree(g, 420, 430, 300, '#3a3020', 0.1); g.restore();
      } else { // Ruine eines goldenen Tempels
        for (const x of [90, 150, 390, 450]) { const h = 90 + r() * 70; g.fillStyle = '#e8d8a0'; g.fillRect(x - 10, 440 - h, 20, h); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x + 4, 440 - h, 6, h); g.fillStyle = '#d8c080'; g.fillRect(x - 14, 440 - h - 8, 28, 8); }
        g.fillStyle = '#d8c080'; g.fillRect(70, 330, 110, 12);
      }
      kFloor(g, 470, '#5aa850', '#2a5a28');
      for (let n = 0; n < 220; n++) { const x = r() * W, y = 470 + Math.pow(r(), 0.7) * 500, h = 6 + (y - 470) * 0.05; g.strokeStyle = r() < 0.5 ? '#3a8a3a' : '#6ac85a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - h); g.stroke(); }
      const fl = ['#ffe070', '#ff8ab0', '#ffffff', '#9ac8ff']; for (let n = 0; n < 40; n++) { g.fillStyle = fl[n % 4]; circ(g, r() * W, 490 + r() * 460, 2 + r() * 1.5); }
      kVignette(g, 0.35);
    },
    fx(g, t) {
      g.fillStyle = 'rgba(255,255,255,.75)';
      for (let n = 0; n < 4; n++) { const x = ((t * (8 + n * 3) + n * 180) % (W + 200)) - 100, y = 60 + n * 50; ell(g, x, y, 50, 14); ell(g, x + 30, y - 8, 30, 12); ell(g, x - 26, y - 4, 26, 10); }
      if (k === 1) { g.fillStyle = '#1a1a22'; for (let n = 0; n < 3; n++) { const a = t * 0.6 + n * 2.1, x = 400 + Math.cos(a) * (90 + n * 20), y = 200 + Math.sin(a) * 40, w = Math.sin(t * 8 + n) * 6; g.beginPath(); g.moveTo(x - 14, y + w); g.lineTo(x, y); g.lineTo(x + 14, y + w); g.lineTo(x, y + 3); g.closePath(); g.fill(); } }
      kParts(g, t, 30, 61, 'float', '#fff6b0', 1.5, 1, [0, 300, W, 700]);
      for (let n = 0; n < 3; n++) { const x = 100 + n * 160 + Math.sin(t * 0.8 + n) * 50, y = 520 + Math.cos(t * 1.1 + n) * 30, w = Math.abs(Math.sin(t * 12 + n)) * 6; g.fillStyle = ['#ffb0d0', '#fff0a0', `rgb(${glow})`][n]; ell(g, x - 3, y, w, 4); ell(g, x + 3, y, w, 4); }
    },
  };
}

/* ---------- Hoddmímis Holt (Hain) ---------- */
function k2ScHain(i) {
  const { k, glow } = k2Sc(i);
  return {
    bg(g, r) {
      kGrad(g, 0, H, [shade('#2a4a2a', k * 4), shade('#1a3a22', k * 2), '#0e2214', '#06120a']);
      kGlow(g, W / 2, 120, 320, '230,255,180', 0.22);
      for (let n = 0; n < 7; n++) { const x = n * 90 + r() * 40 - 20, w = 20 + r() * 26; g.fillStyle = `rgba(14,34,20,${0.5 + n % 2 * 0.2})`; g.fillRect(x - w / 2, 0, w, 520); }
      if (k === 4) { // Eikþyrnir auf dem Hügel
        g.save(); g.translate(W / 2, 430); g.fillStyle = '#0c1a10';
        g.beginPath(); g.ellipse(0, 0, 70, 30, 0, 0, TAU); g.fill(); g.fillRect(-55, 0, 10, 60); g.fillRect(-30, 0, 10, 64); g.fillRect(30, 0, 10, 64); g.fillRect(50, 0, 10, 60);
        g.beginPath(); g.moveTo(50, -10); g.lineTo(80, -60); g.lineTo(100, -54); g.lineTo(76, -4); g.fill(); g.beginPath(); g.ellipse(94, -62, 20, 12, 0.3, 0, TAU); g.fill();
        g.strokeStyle = '#0c1a10'; g.lineCap = 'round'; const br = (x0, y0, a, l, w, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); if (d) { br(x1, y1, a - 0.45, l * 0.75, w * 0.7, d - 1); br(x1, y1, a + 0.4, l * 0.72, w * 0.7, d - 1); } };
        br(88, -70, -Math.PI / 2 - 0.5, 40, 6, 4); br(100, -70, -Math.PI / 2 + 0.3, 40, 6, 4);
        g.restore();
      } else if (k === 3) { // Dornenhecken
        g.strokeStyle = '#1a2a12'; g.lineWidth = 3; for (let n = 0; n < 40; n++) { const x = r() * W, y = 380 + r() * 120; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 30, x + 60, y + (r() - 0.5) * 30); g.stroke(); }
      }
      // große Stämme vorne
      for (const [x, w] of [[20, 70], [W - 30, 80], [140, 34], [W - 150, 40]]) { const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, '#1a120a'); gr.addColorStop(0.4, '#4a3420'); gr.addColorStop(1, '#140e08'); g.fillStyle = gr; g.fillRect(x - w / 2, 0, w, 560); g.fillStyle = 'rgba(90,150,60,.5)'; for (let y = 0; y < 560; y += 30) if (r() < 0.5) g.fillRect(x - w / 2, y, w * 0.4, 18); }
      kFloor(g, 520, '#2a4a22', '#0a1a0a');
      for (let n = 0; n < 30; n++) { const x = r() * W, y = 540 + r() * 380; g.fillStyle = '#e8e0c8'; g.fillRect(x - 1.5, y - 6, 3, 7); g.fillStyle = n % 3 ? '#d8603a' : '#e8c070'; g.beginPath(); g.ellipse(x, y - 6, 7, 5, 0, Math.PI, 0); g.fill(); }
      for (let n = 0; n < 60; n++) { g.fillStyle = r() < 0.5 ? '#4a8a3a' : '#3a6a2a'; g.beginPath(); g.ellipse(r() * W, 520 + r() * 440, 6 + r() * 8, 3 + r() * 3, r() * 3, 0, TAU); g.fill(); }
      kVignette(g, 0.6);
    },
    fx(g, t) {
      kAdd(g, () => { for (let n = 0; n < 4; n++) { const x = 120 + n * 110; g.fillStyle = `rgba(230,255,180,${0.05 + Math.sin(t * 0.5 + n * 1.7) * 0.025})`; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x + 120, 600); g.lineTo(x + 40, 600); g.closePath(); g.fill(); } });
      kAdd(g, () => { const N = Math.round(22 * [0.3, 0.65, 1][GFX.particles ?? 2]); for (let n = 0; n < N; n++) { const x = kHash(n, 51) * W + Math.sin(t * 0.5 + n) * 40, y = 260 + kHash(n, 52) * 380 + Math.cos(t * 0.7 + n * 2) * 26, bl = Math.pow(Math.abs(Math.sin(t * (0.8 + kHash(n, 53)) + n)), 3); kGlow(g, x, y, 10, k === 4 ? '170,230,255' : '220,255,140', 0.5 * bl); g.fillStyle = `rgba(250,255,200,${bl})`; circ(g, x, y, 1.6); } });
      if (k === 4) kAdd(g, () => { for (let n = 0; n < 6; n++) { const y = 340 + ((t * 40 + n * 20) % 120); g.fillStyle = `rgba(160,230,255,${0.6 - ((t * 40 + n * 20) % 120) / 200})`; ell(g, W / 2 + 80 + n * 6, y, 1.5, 3); } });
      kParts(g, t, 16, 57, 'fall', `rgba(${glow},.8)`, 2, 18, [0, 0, W, 600]);
    },
  };
}

/* ---------- Gimlé (goldene Halle über den Wolken) ---------- */
function k2ScGimle(i) {
  const { k } = k2Sc(i);
  const dark = k === 4;
  return {
    bg(g, r) {
      kGrad(g, 0, H, dark ? ['#1a1030', '#3a2a5a', '#c8a060', '#fff0c8'] : ['#ffe8b0', '#fff4d8', '#d8ecff', '#ffffff']);
      kGlow(g, W / 2, 200, 360, '255,236,170', dark ? 0.25 : 0.5);
      // Halle mit goldenem Dach
      g.save(); g.translate(W / 2, 360);
      g.fillStyle = dark ? '#6a5030' : '#f0d070'; g.beginPath(); g.moveTo(-170, -60); g.lineTo(0, -170); g.lineTo(170, -60); g.closePath(); g.fill();
      g.strokeStyle = dark ? '#3a2a18' : '#c8a040'; g.lineWidth = 2; for (let n = 1; n < 8; n++) { g.beginPath(); g.moveTo(-170 + n * 21, -60); g.lineTo(-170 + n * 21 + (n < 4 ? 30 : n > 4 ? -30 : 0) * 0, -60 - (n < 4 ? n : 8 - n) * 26); g.stroke(); }
      for (let n = -3; n <= 3; n++) { g.fillStyle = dark ? '#8a7050' : '#fff4d8'; g.fillRect(n * 48 - 9, -60, 18, 120); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(n * 48 + 3, -60, 6, 120); }
      g.fillStyle = dark ? '#5a4028' : '#e8c060'; g.fillRect(-180, 60, 360, 14); g.fillRect(-180, -66, 360, 10);
      g.fillStyle = '#ffd040'; circ(g, 0, -110, 14); g.restore();
      if (k === 2) { // Schildtor
        for (const x of [70, W - 70]) { g.fillStyle = '#d8b860'; g.fillRect(x - 14, 260, 28, 230); for (let n = 0; n < 4; n++) { g.fillStyle = ['#c8302a', '#2a6ac8', '#e8c040', '#3a8a3a'][n]; circ(g, x, 290 + n * 50, 16); g.fillStyle = '#ffd040'; circ(g, x, 290 + n * 50, 4); } }
      }
      // Wolkenbänke
      for (let n = 0; n < 4; n++) { const y = 440 + n * 60; g.fillStyle = dark ? `rgba(${200 - n * 20},${180 - n * 20},${220 - n * 10},.9)` : `rgba(255,255,255,${0.75 + n * 0.06})`; for (let x = -40; x < W + 60; x += 46) { const s = 30 + r() * 26; ell(g, x + r() * 20, y + r() * 16, s, s * 0.5); } }
      kVignette(g, dark ? 0.6 : 0.2);
    },
    fx(g, t) {
      kAdd(g, () => { for (let n = 0; n < 8; n++) { const a = -Math.PI / 2 + (n - 3.5) * 0.22 + Math.sin(t * 0.3) * 0.05; g.fillStyle = `rgba(255,240,180,${0.05 + Math.sin(t + n) * 0.02})`; g.beginPath(); g.moveTo(W / 2, 250); g.lineTo(W / 2 + Math.cos(a - 0.05) * 600, 250 + Math.sin(a - 0.05) * 600); g.lineTo(W / 2 + Math.cos(a + 0.05) * 600, 250 + Math.sin(a + 0.05) * 600); g.closePath(); g.fill(); } });
      if (k === 4) { // Níðhöggr kreist am Himmel
        const a = t * 0.5, x = W / 2 + Math.cos(a) * 200, y = 150 + Math.sin(a * 2) * 40, d = Math.sin(a) > 0 ? -1 : 1, fl = Math.sin(t * 6) * 14;
        g.save(); g.translate(x, y); g.scale(d, 1); g.fillStyle = '#1a0e2a';
        g.beginPath(); g.ellipse(0, 0, 30, 9, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(24, -2); g.lineTo(44, -8); g.lineTo(40, 4); g.fill();
        g.beginPath(); g.moveTo(-28, 0); g.quadraticCurveTo(-50, 10, -70, 2); g.lineTo(-30, 4); g.fill();
        g.beginPath(); g.moveTo(-6, -4); g.lineTo(-20, -40 - fl); g.lineTo(14, -10); g.fill(); g.beginPath(); g.moveTo(-6, 4); g.lineTo(-24, 30 + fl); g.lineTo(12, 6); g.fill();
        g.fillStyle = '#c890ff'; circ(g, 38, -5, 1.6); g.restore();
      } else kParts(g, t, 30, 71, 'twinkle', '#fff6c0', 2.4, 1, [0, 0, W, 460]);
      g.fillStyle = dark ? 'rgba(200,180,220,.5)' : 'rgba(255,255,255,.7)';
      for (let n = 0; n < 3; n++) { const x = ((t * (10 + n * 4) + n * 220) % (W + 240)) - 120, y = 470 + n * 70; ell(g, x, y, 60, 16); ell(g, x + 30, y - 10, 34, 14); }
    },
  };
}

for (let i = 0; i < 20; i++) {
  const reg = K2_LEVELS[i][0];
  SCENES[K2_FIRST + i] = ({ see: k2ScSee, wiese: k2ScWiese, hain: k2ScHain, gimle: k2ScGimle })[reg](i);
}
