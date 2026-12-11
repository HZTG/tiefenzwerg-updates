/* Tiefenzwerg – unverwechselbare Outfits (v3.1)
   Jedes Outfit bekommt eine eigene Silhouette: neue Helme, Rückenteile und kleine Effekte. */
(function () {
  const lin = (g, y0, y1, a, b) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
  const fxOn = () => !(typeof GFX !== 'undefined' && GFX && GFX.particles === 0);
  const dome = (g, col, r = 11, cy = -14) => {
    g.beginPath(); g.arc(0, cy, r, Math.PI, 0); g.closePath(); fs(g, lin(g, cy - r, cy + 1, shade(col, 35), shade(col, -25)), OL);
    g.fillStyle = 'rgba(255,255,255,.32)'; ell(g, -4, cy - r * 0.55, 3.5, 1.8);
  };
  const band = (g, col, y = -16.5, w = 24) => { rr(g, -w / 2, y, w, 3.4, 1); fs(g, col, OL); };
  const glowDot = (g, x, y, r, col, a = 1) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.globalAlpha *= a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
  };

  /* ---------------- neue Helme ---------------- */
  const HELM = {
    // Brillenhelm mit Augenschutz (Runenkrieger)
    spangen(g, o, t) {
      g.beginPath(); g.moveTo(-11.5, -14); g.quadraticCurveTo(-10.5, -25, 0, -31); g.quadraticCurveTo(10.5, -25, 11.5, -14); g.closePath();
      fs(g, lin(g, -31, -13, shade(o.helm, 45), shade(o.helm, -30)), OL);
      g.strokeStyle = '#b8893a'; g.lineWidth = 2;
      ln(g, 0, -30, 0, -15); g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(-7, -24, -8.5, -15); g.moveTo(0, -30); g.quadraticCurveTo(7, -24, 8.5, -15); g.stroke();
      g.lineWidth = 1.3; g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, -4.5, -23, 1.6, 3);
      band(g, '#c9a24a');
      g.fillStyle = '#7a5a20'; for (let i = -9; i <= 9; i += 4.5) circ(g, i, -14.8, 0.8);
      // Augenschutz
      g.strokeStyle = OL; g.lineWidth = 3.4;
      g.beginPath(); g.arc(-3, -11, 3.6, Math.PI * 0.95, Math.PI * 2.05); g.stroke(); g.beginPath(); g.arc(5, -11, 3.6, Math.PI * 0.95, Math.PI * 2.05); g.stroke();
      g.strokeStyle = shade(o.helm, 10); g.lineWidth = 1.8;
      g.beginPath(); g.arc(-3, -11, 3.6, Math.PI * 0.95, Math.PI * 2.05); g.stroke(); g.beginPath(); g.arc(5, -11, 3.6, Math.PI * 0.95, Math.PI * 2.05); g.stroke();
      rr(g, 0, -14, 2, 7.5, 1); g.lineWidth = 1; fs(g, shade(o.helm, 5), OL); g.lineWidth = 1.3;
      g.fillStyle = '#e0c060'; circ(g, 0, -30.5, 1.4);
    },
    // Jarlshelm mit Rosshaar-Kamm und Wangenschutz (Runenjarl)
    jarlhelm(g, o, t) {
      const pl = o.plume || '#c8281e', sw = Math.sin(t * 3) * 1.2;
      g.beginPath(); g.moveTo(3, -24); g.quadraticCurveTo(1, -36, -10, -34); g.quadraticCurveTo(-19 - sw, -31, -21 - sw, -19);
      g.quadraticCurveTo(-16, -26, -9, -28); g.quadraticCurveTo(-3, -28.5, -1, -23); g.closePath(); fs(g, lin(g, -36, -18, shade(pl, 40), shade(pl, -30)), OL);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.7;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(1 - i * 2.5, -26); g.quadraticCurveTo(-6 - i * 2, -32 + i, -14 - i * 1.5 - sw, -28 + i * 2.5); g.stroke(); }
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 10.3, -10, 3, 6, s * -0.15, 0, TAU); g.lineWidth = 1.2; fs(g, shade(o.helm, -15), OL); g.fillStyle = '#e0c060'; circ(g, s * 10.3, -8, 0.9); }
      g.lineWidth = 1.3; dome(g, o.helm);
      band(g, o.ring || '#e0c060');
      rr(g, -2, -27, 4, 4, 1); fs(g, o.ring || '#e0c060', OL);
      rr(g, 0, -15, 2.2, 7, 1); fs(g, shade(o.helm, -10), OL);
    },
    // Eiskrone (Reifwächter)
    icecrown(g, o, t) {
      dome(g, o.helm, 10.6, -13.5);
      g.save(); g.globalAlpha = 0.35 * pulse(t, 2); g.fillStyle = o.glow || '#bfefff'; circ(g, 0, -24, 10); g.restore();
      const sp = [[-9.5, 6, -0.5], [-5, 9, -0.25], [0, 13, 0], [5, 9, 0.25], [9.5, 6, 0.5], [-2.5, 6, -0.1], [2.5, 6, 0.1]];
      for (const [x, h, r] of sp) crystalSpike(g, x, -17.5 + Math.abs(x) * 0.12, '#cdeeff', h, r);
      rr(g, -11.5, -18, 23, 3.4, 1.4); fs(g, lin(g, -18, -14.6, '#f4fbff', '#8ec8ea'), OL);
      g.fillStyle = o.glow || '#7fd8ff'; circ(g, 0, -16.3, 1.4); circ(g, -6.5, -16.3, 0.9); circ(g, 6.5, -16.3, 0.9);
    },
    // Knochenschädel mit zerfetzter Kapuze (Hel-Wanderer)
    skull(g, o, t) {
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * 9.5, -18); g.quadraticCurveTo(s * 15.5, -9, s * 13, 1); g.lineTo(s * 11.5, -2); g.lineTo(s * 10.5, 2); g.quadraticCurveTo(s * 10, -8, s * 8, -12); g.closePath();
        fs(g, o.helm, OL);
      }
      g.beginPath(); g.arc(0, -15, 11.5, Math.PI * 0.98, Math.PI * 2.02); g.quadraticCurveTo(10, -12.5, 6, -13); g.lineTo(-6, -13); g.quadraticCurveTo(-10, -12.5, -11.5, -14.6); g.closePath();
      fs(g, lin(g, -27, -12, '#f6f0dc', '#b8ac8a'), OL);
      g.strokeStyle = 'rgba(60,40,20,.45)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-6, -25); g.lineTo(-4, -22); g.lineTo(-6, -20); g.moveTo(5, -26); g.lineTo(6, -23); g.stroke(); g.lineWidth = 1.3;
      for (const ex of [-4.3, 4.8]) { g.fillStyle = '#120c0a'; ell(g, ex, -19.2, 3, 2.6); glowDot(g, ex, -19.2, 3.4, o.glow || '#7dffb0', pulse(t, 3, 0.5)); g.fillStyle = '#e8fff0'; circ(g, ex, -19.2, 0.8); }
      g.fillStyle = '#120c0a'; g.beginPath(); g.moveTo(0.3, -17.5); g.lineTo(-1.2, -14.8); g.lineTo(1.8, -14.8); g.closePath(); g.fill();
      g.fillStyle = '#f0ead6'; for (let i = -7; i <= 7; i += 2.8) { rr(g, i - 1.1, -14.2, 2.2, 2.6, 0.6); g.lineWidth = 0.6; fs(g, '#f0ead6', OL); }
      g.lineWidth = 1.3;
    },
    // Lederkappe mit hochgeschobener Brille (Tunnelspäher)
    cap(g, o, t) {
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 10.2, -9.5, 3.2, 5.6, 0, 0, TAU); fs(g, shade(o.helm, -15), OL); }
      dome(g, o.helm, 10.8, -14);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.8; ln(g, 0, -24.5, 0, -15); g.lineWidth = 1.3;
      g.fillStyle = '#2a201a'; g.fillRect(-11, -19.5, 22, 2.6);
      for (const ex of [-3.5, 4.5]) {
        g.beginPath(); g.arc(ex, -19.5, 3.4, 0, TAU); fs(g, '#8a7a5a', OL);
        g.globalAlpha = 0.85; g.fillStyle = lin(g, -22, -17, '#d8fff0', o.glow || '#6ad8a0'); circ(g, ex, -19.5, 2.4); g.globalAlpha = 1;
        g.fillStyle = 'rgba(255,255,255,.7)'; circ(g, ex - 0.9, -20.4, 0.8);
      }
      // Feder
      g.beginPath(); g.moveTo(-9, -21); g.quadraticCurveTo(-17, -28, -16, -34); g.quadraticCurveTo(-11, -29, -8, -22); g.closePath(); g.lineWidth = 1; fs(g, '#d84a2a', OL); g.lineWidth = 1.3;
    },
    // Kopftuch mit Knoten (Essenmeister)
    bandana(g, o, t) {
      const c = o.cloth || '#b8321e';
      g.beginPath(); g.moveTo(-10.6, -12.5); g.quadraticCurveTo(-11.5, -24, 0, -24.5); g.quadraticCurveTo(11.5, -24, 10.6, -12.5); g.quadraticCurveTo(0, -16, -10.6, -12.5); g.closePath();
      fs(g, lin(g, -25, -12, shade(c, 30), shade(c, -25)), OL);
      g.fillStyle = 'rgba(255,240,220,.85)'; for (const [x, y] of [[-6, -20], [-1, -22], [4, -20.5], [7.5, -17], [-8, -15.5], [1, -17.5]]) circ(g, x, y, 0.9);
      const w = Math.sin(t * 6) * 1.2;
      for (const [a, b] of [[-17, -16], [-16.5, -9]]) { g.beginPath(); g.moveTo(-10, -15); g.quadraticCurveTo(-13, (a + b) / 2 - 3, a + w, b + w * 0.5); g.lineTo(a + 2.5 + w, b + 1.5); g.quadraticCurveTo(-12, -13, -10, -13); g.closePath(); g.lineWidth = 1; fs(g, shade(c, -10), OL); }
      g.beginPath(); g.arc(-10.5, -14.3, 2, 0, TAU); fs(g, shade(c, -20), OL); g.lineWidth = 1.3;
      // Rußfleck + Schweißbrille um den Hals? -> nur Ruß
      g.fillStyle = 'rgba(30,20,15,.35)'; ell(g, 6.5, -8.5, 2, 1.2);
    },
    // Würfelhut (Würfelknecht)
    dicehat(g, o, t) {
      dome(g, o.helm2 || '#a82a2a', 10.5, -13.5);
      band(g, '#f0e6d0', -16.5, 22);
      const tl = Math.sin(t * 2) * 0.06;
      g.save(); g.translate(0, -18); g.rotate(-0.12 + tl);
      const top = [[0, -16], [9, -12], [0, -8], [-9, -12]], left = [[-9, -12], [0, -8], [0, 0], [-9, -4]], right = [[0, -8], [9, -12], [9, -4], [0, 0]];
      const face = (pts, col) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.lineWidth = 1.2; fs(g, col, OL); };
      face(left, '#e2d6bc'); face(right, '#c9bb9c'); face(top, '#fffaf0');
      g.fillStyle = '#c0201a'; circ(g, 0, -12, 1.5);
      g.fillStyle = '#1a120a'; circ(g, -6.3, -8.2, 1); circ(g, -2.7, -3.8, 1); circ(g, 2.7, -7, 1); circ(g, 6.3, -9, 1); circ(g, 4.5, -4, 1);
      g.restore(); g.lineWidth = 1.3;
    },
    // Sonnenhelm (Morgenröte-Wächter) – Strahlen liegen im Rückenteil
    sunhelm(g, o, t) {
      dome(g, o.helm);
      band(g, '#e8a02a');
      g.save(); g.translate(0, -20.5); g.rotate(t * 0.6);
      g.fillStyle = '#ffcf4a'; for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(-1.3, -3); g.lineTo(0, -6.2); g.lineTo(1.3, -3); g.closePath(); g.fill(); }
      g.restore();
      g.beginPath(); g.arc(0, -20.5, 3.4, 0, TAU); fs(g, lin(g, -24, -17, '#fff6c0', '#ff9a2a'), OL);
      rr(g, -1.2, -16.5, 2.4, 8, 1); fs(g, shade(o.helm, -15), OL);
    },
    // Goldene Gesichtsmaske (Ahnenwächter)
    mask(g, o, t) {
      dome(g, o.helm);
      rr(g, -1.6, -27, 3.2, 12, 1.2); fs(g, '#e8b83a', OL);
      g.beginPath(); g.moveTo(-10.5, -16.5); g.lineTo(10.5, -16.5); g.lineTo(10, -10); g.quadraticCurveTo(7, -6.5, 3.5, -6.8); g.lineTo(2, -9); g.lineTo(0, -9); g.lineTo(-1.5, -6.8);
      g.quadraticCurveTo(-7, -6.5, -10, -10); g.closePath(); fs(g, lin(g, -17, -6, '#fff0a8', '#c8901a'), OL);
      g.strokeStyle = 'rgba(120,70,10,.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-8, -15); g.quadraticCurveTo(-3.5, -16, -0.5, -14); g.moveTo(9, -15); g.quadraticCurveTo(5, -16, 2, -14); g.stroke();
      for (const ex of [-3.5, 5]) { g.fillStyle = '#140e08'; ell(g, ex, -11.6, 2.4, 1.3); glowDot(g, ex, -11.6, 3.2, o.glow || '#9ad8ff', pulse(t, 2.5, 0.6)); }
      g.lineWidth = 1.3; band(g, o.ring || '#ffd24a', -18.5);
    },
    // Silberreif mit Abendstern (Abendstern-Jarl)
    circlet(g, o, t) {
      g.beginPath(); g.arc(0, -13.5, 10.6, Math.PI, 0); g.quadraticCurveTo(9, -17, 4, -16); g.quadraticCurveTo(0, -18.5, -4, -16); g.quadraticCurveTo(-9, -17, -10.6, -13.5); g.closePath();
      fs(g, lin(g, -25, -13, shade(o.helm, 25), shade(o.helm, -20)), OL);
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 0.8; for (const x of [-6, -2, 3, 7]) { g.beginPath(); g.moveTo(x, -23); g.quadraticCurveTo(x - 1, -19, x - 0.5, -17); g.stroke(); }
      g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.moveTo(-10.6, -15); g.quadraticCurveTo(0, -19.5, 10.6, -15); g.stroke();
      g.strokeStyle = '#e8ecff'; g.lineWidth = 1.6; g.stroke(); g.lineWidth = 1.3;
      glowDot(g, 0.5, -19, 9, o.glow || '#c8a8ff', pulse(t, 2.2, 0.5));
      g.save(); g.translate(0.5, -19); g.rotate(Math.sin(t) * 0.15); star5(g, 4.6, 1.9); g.lineWidth = 1; fs(g, lin(g, -4, 4, '#ffffff', '#c8b0ff'), OL); g.restore();
      g.lineWidth = 1.3;
    },
    // Schleier mit Schicksalsspindeln (Nornenweber)
    veil(g, o, t) {
      const c = o.helm, w = Math.sin(t * 2.5) * 1.2;
      g.beginPath(); g.moveTo(-9, -19); g.quadraticCurveTo(-16, -8, -15 - w, 10); g.lineTo(-9 - w, 12); g.quadraticCurveTo(-12, 0, -10.5, -10); g.closePath(); fs(g, lin(g, -20, 12, shade(c, 25), shade(c, -30)), OL);
      g.beginPath(); g.moveTo(9, -19); g.quadraticCurveTo(15, -10, 13.5 + w * 0.5, 2); g.lineTo(10.5, 0); g.quadraticCurveTo(11, -8, 10.5, -11); g.closePath(); fs(g, lin(g, -20, 2, shade(c, 25), shade(c, -30)), OL);
      g.beginPath(); g.arc(0, -13.5, 11, Math.PI, 0); g.quadraticCurveTo(8, -17, 0, -17.5); g.quadraticCurveTo(-8, -17, -11, -13.5); g.closePath(); fs(g, lin(g, -25, -13, shade(c, 35), shade(c, -15)), OL);
      g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 0.8; for (const x of [-5, 0, 5]) { g.beginPath(); g.moveTo(x, -24); g.quadraticCurveTo(x * 1.4, -20, x * 1.6, -17.5); g.stroke(); }
      g.strokeStyle = OL; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-10.6, -16.5); g.quadraticCurveTo(0, -20, 10.6, -16.5); g.stroke(); g.strokeStyle = '#ffd84a'; g.lineWidth = 1.4; g.stroke();
      for (const [x, h, col] of [[-5.5, 6, '#ffd84a'], [0.5, 8, '#c8a8ff'], [6.5, 6, '#7ae0ff']]) { g.lineWidth = 1; rr(g, x - 0.8, -18.5 - h, 1.6, h, 0.6); fs(g, '#e8dcc0', OL); g.beginPath(); g.ellipse(x, -18.8 - h * 0.45, 2, 1.6, 0, 0, TAU); fs(g, col, OL); }
      g.lineWidth = 1.3;
    },
    // Münzhelm (Goldrausch-Jarl)
    coinhelm(g, o, t) {
      dome(g, o.helm);
      const coin = (x, y, rx = 3, ry = 1.4) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.lineWidth = 0.9; fs(g, '#ffd84a', OL); g.fillStyle = '#c8901a'; ell(g, x, y, rx * 0.55, ry * 0.5); };
      coin(1, -25.5); coin(0, -27.5); coin(1.5, -29.5); coin(0.5, -31.5, 3, 1.4);
      band(g, '#c8901a');
      for (let i = -9; i <= 9; i += 4.5) { g.beginPath(); g.arc(i, -14.8, 2, 0, TAU); g.lineWidth = 0.8; fs(g, '#ffe680', OL); }
      g.fillStyle = '#3ad08a'; circ(g, 0, -20.5, 1.7); g.fillStyle = 'rgba(255,255,255,.7)'; circ(g, -0.5, -21, 0.6);
      g.lineWidth = 1.3;
    },
    // Gewundene Widderhörner (Loki)
    lokihorns(g, o, t) {
      for (const s of [-1, 1]) {
        const p = () => { g.beginPath(); g.moveTo(s * 6.5, -21); g.bezierCurveTo(s * 15, -33, s * 24, -22, s * 17, -13.5); g.bezierCurveTo(s * 13, -9, s * 10.5, -15, s * 14, -17); };
        g.lineCap = 'round'; p(); g.strokeStyle = OL; g.lineWidth = 5.4; g.stroke(); p(); g.strokeStyle = '#c8b060'; g.lineWidth = 3.4; g.stroke();
        g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 0.7; for (let k = 0; k < 4; k++) { const a = -0.9 + k * 0.55; ln(g, s * (15 + Math.cos(a) * 3), -22 + Math.sin(a) * 3, s * (15 + Math.cos(a) * 5.5), -22 + Math.sin(a) * 5.5); }
      }
      g.lineWidth = 1.3; dome(g, o.helm);
      g.beginPath(); g.moveTo(-11, -15); g.lineTo(-6, -18.5); g.lineTo(-3, -15.5); g.lineTo(0, -19); g.lineTo(3, -15.5); g.lineTo(6, -18.5); g.lineTo(11, -15); g.lineTo(11, -13.5); g.lineTo(-11, -13.5); g.closePath();
      fs(g, o.trim || '#ffd84a', OL);
      glowDot(g, 0, -21.5, 5, o.glow || '#7dff6a', pulse(t, 3, 0.5)); g.fillStyle = o.glow || '#7dff6a'; circ(g, 0, -21.5, 1.6);
    },
    // Wanderhut mit Mondsichel (Mondwanderer)
    moonhat(g, o, t) {
      const c = o.helm, bend = Math.sin(t * 1.5) * 0.8;
      g.beginPath(); g.moveTo(-9, -17); g.quadraticCurveTo(-4, -26, 4 + bend, -30); g.quadraticCurveTo(11 + bend, -34, 13 + bend, -31); g.quadraticCurveTo(7, -27, 9, -17); g.closePath();
      fs(g, lin(g, -34, -16, shade(c, 30), shade(c, -25)), OL);
      g.beginPath(); g.ellipse(0, -16.5, 16.5, 3.8, 0, 0, TAU); fs(g, lin(g, -20, -12.5, shade(c, 15), shade(c, -35)), OL);
      rr(g, -8.8, -20.5, 17.6, 3, 1); fs(g, o.trim || '#dfe6ff', OL);
      g.save(); g.translate(1.5, -25); g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.arc(1.6, -0.9, 3, 0, TAU, true); g.fillStyle = '#fff6c8'; g.fill('evenodd'); g.restore();
      g.fillStyle = '#fff6c8'; g.globalAlpha = pulse(t, 4, 0.3); circ(g, 13 + bend, -31, 1.3); g.globalAlpha = 1;
    },
    // Untergangshelm mit brennenden Hörnern (Ragnarök)
    doomhorns(g, o, t) {
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * 8.5, -20); g.quadraticCurveTo(s * 21, -20, s * 18.5, -33); g.quadraticCurveTo(s * 15.5, -24, s * 8, -24); g.closePath();
        fs(g, lin(g, -33, -19, '#5a4040', '#140a0a'), OL);
        const f = 1 + Math.sin(t * 9 + s) * 0.2;
        g.save(); g.translate(s * 18.5, -33);
        g.fillStyle = '#ff6a1a'; g.beginPath(); g.moveTo(-2.4, 1.5); g.quadraticCurveTo(0, -6 * f, 2.4, 1.5); g.closePath(); g.fill();
        g.fillStyle = '#ffe080'; g.beginPath(); g.moveTo(-1.1, 1); g.quadraticCurveTo(0, -3 * f, 1.1, 1); g.closePath(); g.fill();
        g.restore();
      }
      dome(g, o.helm);
      rr(g, -10.5, -17, 21, 9.5, 2.5); fs(g, lin(g, -17, -7, '#3a2a2a', '#120808'), OL);
      g.save(); g.globalAlpha = pulse(t, 5, 0.6); g.fillStyle = o.glow || '#ff6a2a';
      rr(g, -8.5, -13.4, 18, 2, 1); g.fill(); rr(g, 0, -13.4, 2, 6, 1); g.fill(); g.restore();
      glowDot(g, 0.5, -12.4, 9, 'rgba(255,110,40,.55)', pulse(t, 5, 0.5));
      g.fillStyle = '#8a7060'; for (const x of [-8, 9]) circ(g, x, -15.3, 0.9);
    },
  };
  const _helm = drawHelmet;
  drawHelmet = function (g, o, t) {
    const f = HELM[o.helmet];
    if (!f) return _helm(g, o, t);
    g.save(); g.lineWidth = 1.3; g.lineJoin = 'round'; g.lineCap = 'round'; f(g, o, t); g.restore();
  };

  /* ---------------- neue Bartform: Zwillingszöpfe ---------------- */
  const _beard = drawBeard;
  drawBeard = function (g, o, t) {
    if (o.beardStyle !== 'twin') return _beard(g, o, t);
    _beard(g, Object.assign({}, o, { beardStyle: 'full' }), t);
    const sw = Math.sin(t * 3) * 0.6;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) { const x = s * (5.5 + i * 0.4) + sw * i * 0.3, y = 2 + i * 3.4; g.beginPath(); g.ellipse(x, y, 2.4, 2, s * 0.3, 0, TAU); g.lineWidth = 1; fs(g, i % 2 ? o.beard2 : o.beard, OL); }
      rr(g, s * 7.2 - 2.4 + sw, 13.3, 4.8, 2.4, 0.8); fs(g, o.ring || '#e0c060', OL);
    }
    g.lineWidth = 1.3;
  };

  /* ---------------- Rückenteile & Effekte ---------------- */
  const orbit = (g, t, n, sp, rx, ry, cy, front, draw) => {
    for (let i = 0; i < n; i++) { const a = t * sp + i * TAU / n, s = Math.sin(a); if ((s >= 0) !== front) continue; g.save(); g.translate(Math.cos(a) * rx, cy + s * ry); g.globalAlpha *= 0.65 + 0.35 * (s + 1) / 2; draw(g, i, a); g.restore(); }
  };
  const fall = (g, t, n, sp, x0, x1, y0, y1, draw) => {
    if (!fxOn()) return;
    for (let i = 0; i < n; i++) { const p = (t * sp + i / n) % 1, x = x0 + (x1 - x0) * ((i * 0.618) % 1) + Math.sin(t * 2 + i) * 1.5, y = y0 + (y1 - y0) * p; g.save(); g.globalAlpha *= Math.sin(p * Math.PI); g.translate(x, y); draw(g, i, p); g.restore(); }
  };
  const shard = (g, col) => { g.beginPath(); g.moveTo(0, -4.5); g.lineTo(2, 0); g.lineTo(0, 4.5); g.lineTo(-2, 0); g.closePath(); g.lineWidth = 0.8; fs(g, col, OL); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(0, -4.5); g.lineTo(2, 0); g.lineTo(0, 0); g.closePath(); g.fill(); };
  const starS = (g, col, r = 3) => { star5(g, r, r * 0.45); g.lineWidth = 0.7; fs(g, col, OL); };
  const leaf = (g, a) => { g.rotate(a); g.beginPath(); g.moveTo(0, -3.2); g.quadraticCurveTo(2.4, 0, 0, 3.2); g.quadraticCurveTo(-2.4, 0, 0, -3.2); g.lineWidth = 0.7; fs(g, '#7ad04a', OL); g.strokeStyle = 'rgba(0,0,0,.3)'; ln(g, 0, -2.6, 0, 2.6); };
  const coin = (g) => { g.beginPath(); g.ellipse(0, 0, 2.4, 2.4, 0, 0, TAU); g.lineWidth = 0.7; fs(g, '#ffd84a', OL); g.fillStyle = '#c8901a'; ell(g, 0, 0, 1.1, 1.1); };
  const die = (g, n) => { rr(g, -2.8, -2.8, 5.6, 5.6, 1.2); g.lineWidth = 0.8; fs(g, '#fffaf0', OL); g.fillStyle = '#1a120a'; const P = { 1: [[0, 0]], 3: [[-1.4, -1.4], [0, 0], [1.4, 1.4]], 5: [[-1.4, -1.4], [1.4, -1.4], [0, 0], [-1.4, 1.4], [1.4, 1.4]] }[n]; P.forEach(([x, y]) => circ(g, x, y, 0.6)); };
  const wisp = (g, col, t, i) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 4.5); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 4.5, 0, TAU); g.fill(); g.fillStyle = col; g.globalAlpha *= 0.5; g.beginPath(); g.moveTo(-1.6, 0); g.quadraticCurveTo(-3 + Math.sin(t * 6 + i) * 2, 5, 0, 9); g.quadraticCurveTo(1, 4, 1.6, 0); g.fill(); };
  const bolt = (g, s) => { g.beginPath(); g.moveTo(0, -6 * s); g.lineTo(2.5, -1); g.lineTo(-0.5, -0.5); g.lineTo(1.5, 6 * s); g.strokeStyle = '#ffffff'; g.lineWidth = 2.2; g.stroke(); g.strokeStyle = '#7ac8ff'; g.lineWidth = 1.1; g.stroke(); };

  const SKX = {
    rune: {
      back(g, o, t) {
        g.save(); g.translate(-10, 0); g.rotate(-0.15);
        g.beginPath(); g.arc(0, 0, 12, 0, TAU); fs(g, '#7a3a1e', OL);
        g.fillStyle = '#c8b070'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 11, -0.4, 1.2); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 11, 2.7, 4.3); g.closePath(); g.fill();
        g.strokeStyle = '#a9b4bf'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 11.3, 0, TAU); g.stroke();
        g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.lineWidth = 1.2; fs(g, lin(g, -3, 3, '#e8f0f8', '#7a8898'), OL);
        g.restore();
      },
    },
    shadow: {
      back(g, o, t) {
        g.save(); g.translate(-8, -6); g.rotate(-0.75);
        rr(g, -1.6, -6, 3.2, 26, 1.2); fs(g, '#5a3a22', OL);
        rr(g, -7, -13, 14, 8, 1.5); fs(g, lin(g, -13, -5, '#5a5a62', '#22222a'), OL);
        g.fillStyle = 'rgba(255,140,60,.8)'; g.fillRect(-6, -7, 12, 1);
        g.restore();
      },
      front(g, o, t) { fall(g, t, 4, 0.35, -12, 12, 4, -34, (g, i, p) => { g.fillStyle = 'rgba(60,60,70,.55)'; circ(g, 0, 0, 2 + p * 3); }); },
    },
    crystal: {
      back(g, o, t) { orbit(g, t, 3, 1.4, 19, 6, -2, false, g => shard(g, o.glow)); },
      front(g, o, t) { orbit(g, t, 3, 1.4, 19, 6, -2, true, g => shard(g, o.glow)); },
    },
    berserk: {
      back(g, o, t) {
        g.save(); g.translate(-2, -4); g.rotate(-0.55);
        rr(g, -1.5, -12, 3, 32, 1.2); fs(g, '#4a2e1a', OL);
        g.beginPath(); g.moveTo(1, -14); g.quadraticCurveTo(13, -18, 12, -6); g.quadraticCurveTo(7, -9, 1, -6); g.closePath(); fs(g, lin(g, -18, -6, '#e8eef4', '#7a8898'), OL);
        g.beginPath(); g.moveTo(-1, -14); g.quadraticCurveTo(-9, -15, -8, -8); g.quadraticCurveTo(-5, -9, -1, -7); g.closePath(); fs(g, '#9aa4b0', OL);
        g.restore();
      },
      front(g, o, t) {
        g.strokeStyle = 'rgba(40,110,220,.85)'; g.lineWidth = 1.4;
        for (const [x, y] of [[-7.6, -9.5], [-6, -9], [-4.4, -8.6]]) ln(g, x, y, x - 0.4, y + 2.6);
        ln(g, 7.2, -9.5, 8.4, -7.2); g.lineWidth = 1.3;
      },
    },
    frost: {
      front(g, o, t) {
        fall(g, t, 6, 0.28, -20, 20, -32, 14, (g) => { g.strokeStyle = '#e8f8ff'; g.lineWidth = 0.8; for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); ln(g, -2, 0, 2, 0); } });
        if (fxOn()) { const p = (t * 0.7) % 1; g.save(); g.globalAlpha *= 0.5 * Math.sin(p * Math.PI); g.fillStyle = '#e8f8ff'; circ(g, 8 + p * 7, -5 - p * 3, 1.5 + p * 2.5); g.restore(); }
      },
    },
    helwalker: {
      back(g, o, t) { orbit(g, t, 3, 1.1, 18, 7, -6, false, (g, i) => wisp(g, o.glow || '#7dffb0', t, i)); },
      front(g, o, t) { orbit(g, t, 3, 1.1, 18, 7, -6, true, (g, i) => wisp(g, o.glow || '#7dffb0', t, i)); },
    },
    scout: {
      back(g, o, t) {
        rr(g, -19, -8, 11, 18, 3); fs(g, lin(g, -8, 10, '#8a6a3a', '#5a4020'), OL);
        rr(g, -19, -8, 11, 6, 3); fs(g, '#a07a44', OL);
        g.fillStyle = '#3a2a14'; g.fillRect(-15.5, -3, 4, 1.4);
        g.beginPath(); g.ellipse(-14, 11, 6, 2.6, 0, 0, TAU); g.lineWidth = 1.4; g.strokeStyle = OL; g.stroke(); g.strokeStyle = '#c8a870'; g.lineWidth = 0.9; g.stroke(); g.lineWidth = 1.3;
        const sw = Math.sin(t * 3) * 0.12;
        g.save(); g.translate(-19, -10); g.rotate(sw);
        g.strokeStyle = OL; g.lineWidth = 1; ln(g, 0, 0, 0, 3);
        rr(g, -2.8, 3, 5.6, 7, 1.5); fs(g, '#3a3a3a', OL);
        glowDot(g, 0, 6.5, 8, 'rgba(255,220,120,.6)', pulse(t, 5, 0.7));
        g.fillStyle = '#ffe9a0'; rr(g, -1.6, 4.4, 3.2, 4.2, 1); g.fill();
        g.restore();
      },
    },
    smith: {
      back(g, o, t) {
        g.save(); g.translate(-6, -4); g.rotate(-0.5);
        rr(g, -1.4, -10, 2.8, 26, 1); fs(g, '#5a3a22', OL);
        rr(g, -5.5, -15, 11, 6.5, 1.2); fs(g, lin(g, -15, -8, '#9a9aa2', '#3a3a42'), OL);
        g.restore();
      },
      front(g, o, t) {
        if (!fxOn()) return;
        for (let i = 0; i < 5; i++) { const p = (t * 1.3 + i / 5) % 1, a = -1.9 + i * 0.35; g.save(); g.globalAlpha *= 1 - p; g.fillStyle = i % 2 ? '#ffd060' : '#ff8a2a'; circ(g, 17 + Math.cos(a) * p * 12, 2 + Math.sin(a) * p * 14 + p * p * 8, 1); g.restore(); }
      },
    },
    dawn: {
      back(g, o, t) {
        g.save(); g.translate(0, -16); g.rotate(t * 0.25);
        glowDot(g, 0, 0, 22, 'rgba(255,190,90,.55)', 1);
        for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(-2.2, -13); g.lineTo(0, -21 - (i % 2) * 3); g.lineTo(2.2, -13); g.closePath(); g.lineWidth = 0.8; fs(g, i % 2 ? '#ffb040' : '#ffe080', OL); }
        g.restore();
      },
    },
    thunder: {
      back(g, o, t) { glowDot(g, 0, -6, 24, 'rgba(110,170,255,.45)', pulse(t, 6, 0.4)); },
      front(g, o, t) {
        const k = Math.floor(t * 7) % 4;
        const P = [[-17, -18, 1], [16, -24, -1], [-15, 4, -1], [18, -4, 1]];
        g.save(); g.globalAlpha *= 0.9; const [x, y, s] = P[k]; g.translate(x, y); bolt(g, s); g.restore();
        if (k % 2) { g.save(); g.globalAlpha *= 0.6; const [x2, y2, s2] = P[(k + 2) % 4]; g.translate(x2, y2); g.scale(0.7, 0.7); bolt(g, s2); g.restore(); }
      },
    },
    dusk: {
      back(g, o, t) { fall(g, t, 5, 0.08, -22, 22, -34, 8, (g, i) => { g.globalAlpha *= pulse(t, 3 + i, 0.3); starS(g, '#e8dcff', 1.8); }); },
    },
    yggdrasil: {
      front(g, o, t) { fall(g, t, 5, 0.22, -20, 20, -36, 14, (g, i, p) => leaf(g, p * 6 + i)); },
    },
    ragnarok: {
      back(g, o, t) {
        if (!fxOn()) { glowDot(g, 0, -6, 22, 'rgba(255,80,20,.45)', 1); return; }
        for (let i = 0; i < 7; i++) { const x = -16 + i * 5.3, h = 14 + Math.sin(t * 7 + i * 1.7) * 4 + (i % 2) * 5; g.save(); g.globalAlpha *= 0.75; g.fillStyle = lin(g, 12 - h * 2, 12, 'rgba(255,230,120,.0)', 'rgba(255,90,20,.85)'); g.beginPath(); g.moveTo(x - 4, 12); g.quadraticCurveTo(x - 3, 12 - h, x + Math.sin(t * 5 + i) * 2, 10 - h * 1.8); g.quadraticCurveTo(x + 3, 12 - h, x + 4, 12); g.closePath(); g.fill(); g.restore(); }
      },
      front(g, o, t) {
        fall(g, t, 5, 0.5, -16, 16, 10, -34, (g) => { g.fillStyle = '#ffb040'; circ(g, 0, 0, 0.9); });
      },
    },
    starforged: {
      back(g, o, t) { orbit(g, t, 4, 0.9, 20, 7, -6, false, (g, i, a) => { g.rotate(a); starS(g, '#fff6c0', 3); }); },
      front(g, o, t) { orbit(g, t, 4, 0.9, 20, 7, -6, true, (g, i, a) => { g.rotate(a); starS(g, '#fff6c0', 3); }); },
    },
    wuerfel: {
      back(g, o, t) { orbit(g, t, 2, 1.6, 20, 5, -4, false, (g, i, a) => { g.rotate(a * 0.5); die(g, i ? 5 : 3); }); },
      front(g, o, t) { orbit(g, t, 2, 1.6, 20, 5, -4, true, (g, i, a) => { g.rotate(a * 0.5); die(g, i ? 5 : 3); }); },
    },
    goldrausch: {
      back(g, o, t) {
        g.save(); g.translate(-14, 4);
        g.beginPath(); g.moveTo(-4, -7); g.quadraticCurveTo(-10, 2, -6, 8); g.lineTo(6, 8); g.quadraticCurveTo(10, 2, 4, -7); g.closePath(); fs(g, lin(g, -8, 8, '#c8a060', '#7a5a2a'), OL);
        rr(g, -4.5, -9, 9, 3, 1); fs(g, '#5a3a1a', OL);
        g.fillStyle = '#ffd84a'; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 2.5);
        g.restore();
      },
      front(g, o, t) { fall(g, t, 5, 0.4, -18, 18, -34, 14, (g, i, p) => { g.scale(Math.cos(t * 6 + i), 1); coin(g); }); },
    },
    nornen: {
      back(g, o, t) {
        g.save(); g.translate(-12, -2); g.rotate(0.35);
        rr(g, -1, -20, 2, 34, 1); fs(g, '#8a6a4a', OL);
        g.beginPath(); g.ellipse(0, -10, 4.5, 6.5, 0, 0, TAU); fs(g, '#e8dcff', OL);
        g.strokeStyle = 'rgba(120,90,170,.6)'; g.lineWidth = 0.7; for (let k = -5; k <= 3; k += 2) ln(g, -4, -10 + k, 4, -10 + k + 1.5);
        g.restore();
      },
      back2(g, o, t) {
        g.save(); g.globalAlpha *= 0.9;
        const cols = ['#ffd84a', '#c8a8ff', '#7ae0ff'];
        cols.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 0.9; g.beginPath(); for (let k = 0; k <= 20; k++) { const x = -21 + k * 2.1, y = -6 + Math.sin(k * 0.5 + t * 2.4 + i * 2.1) * 3 - i * 4; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
        g.restore(); g.lineWidth = 1.3;
      },
    },
    loki: {
      front(g, o, t) {
        const w = Math.sin(t * 3) * 1;
        g.lineCap = 'round';
        const p = () => { g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-13, -6, -5, -4.5); g.quadraticCurveTo(4, -3, 10, -6 + w); };
        p(); g.strokeStyle = OL; g.lineWidth = 4.6; g.stroke(); p(); g.strokeStyle = '#3aa03a'; g.lineWidth = 2.8; g.stroke();
        g.strokeStyle = '#ffd84a'; g.lineWidth = 0.9; g.setLineDash([1.5, 2.5]); p(); g.stroke(); g.setLineDash([]);
        g.beginPath(); g.ellipse(12, -6.6 + w, 3.4, 2.4, -0.2, 0, TAU); g.lineWidth = 1.1; fs(g, '#3aa03a', OL);
        g.fillStyle = '#ffd84a'; circ(g, 13, -7.6 + w, 0.8);
        if (Math.sin(t * 5) > 0.2) { g.strokeStyle = '#e03a3a'; g.lineWidth = 0.7; ln(g, 15, -6 + w, 17.5, -5.5 + w); }
        g.lineWidth = 1.3;
        fall(g, t, 3, 0.5, -14, 14, -26, -40, (g) => { glowDot(g, 0, 0, 3.5, o.glow || '#7dff6a', 1); });
      },
    },
    mondwanderer: {
      back(g, o, t) {
        g.save(); g.translate(-3, -14);
        glowDot(g, 0, 0, 24, 'rgba(200,216,255,.45)', pulse(t, 1.5, 0.7));
        g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.arc(6, -4, 15, 0, TAU, true); g.fillStyle = 'rgba(240,244,255,.75)'; g.fill('evenodd');
        g.restore();
      },
      front(g, o, t) { fall(g, t, 3, 0.1, -20, 20, -30, 6, (g, i) => { g.globalAlpha *= pulse(t, 4 + i, 0.2); starS(g, '#ffffff', 1.5); }); },
    },
    ahnenwaechter: {
      back(g, o, t) {
        if (!fxOn()) { glowDot(g, 0, -8, 22, 'rgba(150,210,255,.4)', 1); return; }
        for (let i = 0; i < 6; i++) { const x = -15 + i * 6, h = 16 + Math.sin(t * 4 + i * 2) * 4; g.save(); g.globalAlpha *= 0.5; g.fillStyle = lin(g, 10 - h * 2.2, 10, 'rgba(200,230,255,0)', 'rgba(140,200,255,.8)'); g.beginPath(); g.moveTo(x - 4, 10); g.quadraticCurveTo(x - 4, 10 - h, x + Math.sin(t * 3 + i) * 2.5, 6 - h * 2); g.quadraticCurveTo(x + 4, 10 - h, x + 4, 10); g.closePath(); g.fill(); g.restore(); }
      },
    },
  };

  const _dd = drawDwarf;
  drawDwarf = function (g, x, y, face, sc, o, st) {
    const S = o && SKX[o.id];
    if (!S) return _dd(g, x, y, face, sc, o, st);
    const s = st || {}, t = s.t || 0, mv = !!s.moving, walk = mv ? Math.sin(t * 14) : 0, bob = mv ? -Math.abs(walk) * 1.3 : Math.sin(t * 2.5) * 0.5;
    const layer = (f) => { if (!f) return; g.save(); g.translate(x, y); g.scale(face * sc, sc); g.translate(0, bob); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 1.3; try { f(g, o, t); } catch (e) { } g.restore(); };
    layer(S.back2); layer(S.back);
    _dd(g, x, y, face, sc, o, s);
    layer(S.front);
  };

  /* ---------------- Outfits neu zuordnen ---------------- */
  const SET = {
    rune: { helmet: 'spangen', cape: null },
    jarl: { helmet: 'jarlhelm', beardStyle: 'twin', plume: '#c8281e', cape: null },
    frost: { helmet: 'icecrown', glow: '#7fd8ff' },
    helwalker: { helmet: 'skull', glow: '#7dffb0' },
    scout: { helmet: 'cap', beardStyle: 'full' },
    smith: { helmet: 'bandana', cloth: '#b8321e' },
    wuerfel: { helmet: 'dicehat', helm2: '#a82a2a' },
    dawn: { helmet: 'sunhelm', beardStyle: 'braided' },
    ahnenwaechter: { helmet: 'mask', glow: '#9ad8ff' },
    dusk: { helmet: 'circlet', beardStyle: 'long' },
    goldrausch: { helmet: 'coinhelm', beardStyle: 'forked' },
    loki: { helmet: 'lokihorns' },
    mondwanderer: { helmet: 'moonhat', beardStyle: 'forked' },
    ragnarok: { helmet: 'doomhorns', beardStyle: 'forked' },
    nornen: { helmet: 'veil', beardStyle: 'braided' },
  };
  for (const o of OUTFITS) if (SET[o.id]) for (const [k, v] of Object.entries(SET[o.id])) { if (v === null) delete o[k]; else o[k] = v; }
})();
