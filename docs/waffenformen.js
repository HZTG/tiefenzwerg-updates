/* ===== Tiefenzwerg 3.4 – eigene Formen für Boss- und Ritual-Waffen ===== */
const WF = {};
{
  const P = (g, pts, fill, lw = 1.3) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.lineWidth = lw; fs(g, fill, OL); };
  const shaft = (g, y1, y2, col = '#5a3a22', w = 3, x1 = 0, x2 = 0) => { g.strokeStyle = OL; g.lineWidth = w + 2; ln(g, x1, y1, x2, y2); g.strokeStyle = col; g.lineWidth = w; ln(g, x1, y1, x2, y2); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; ln(g, x1 - 0.8, y1, x2 - 0.8, y2); };
  const shine = (g, x1, y1, x2, y2, a = 0.6) => { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1; ln(g, x1, y1, x2, y2); };
  const vg = (g, y1, y2, c1, c2) => { const gr = g.createLinearGradient(0, y1, 0, y2); gr.addColorStop(0, c1); gr.addColorStop(1, c2); return gr; };
  const glow = (g, x, y, r, col) => { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr(col), x - r, y - r, r * 2, r * 2); g.restore(); };
  const gem = (g, x, y, r, col) => { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.8, y); g.lineTo(x, y + r); g.lineTo(x - r * 0.8, y); g.closePath(); g.lineWidth = 0.9; fs(g, col, OL); g.fillStyle = 'rgba(255,255,255,.7)'; circ(g, x - r * 0.25, y - r * 0.35, r * 0.25); };
  const chain = (g, pts, col = '#9aa2aa') => { g.strokeStyle = OL; g.lineWidth = 2.6; for (const [x, y, a] of pts) { g.beginPath(); g.ellipse(x, y, 2.4, 1.5, a, 0, TAU); g.stroke(); } g.strokeStyle = col; g.lineWidth = 1.2; for (const [x, y, a] of pts) { g.beginPath(); g.ellipse(x, y, 2.4, 1.5, a, 0, TAU); g.stroke(); } };
  const grip = (g, y1, y2, col = '#4a2e1a', wrap = '#c9a24a') => { rr(g, -1.8, y1, 3.6, y2 - y1, 1); g.lineWidth = 1; fs(g, col, OL); g.strokeStyle = wrap; g.lineWidth = 0.8; for (let y = y1 + 1.5; y < y2 - 0.5; y += 2.2) ln(g, -1.6, y, 1.6, y + 1); };
  const pent = (g, x, y, r, col, lw = 1) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (const i of [0, 2, 4, 1, 3, 0]) { const a = -Math.PI / 2 + i * TAU / 5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); };

  /* ---------- Ritual ---------- */
  WF.opferdolch = g => {   // gewellter Kris mit Schädelknauf und Fledermausparier
    glow(g, 0, -8, 14, '#ff2a44');
    g.beginPath(); g.moveTo(0, -19); for (let k = 0; k <= 4; k++) { const y = -16 + k * 3.2; g.lineTo((k % 2 ? 3.8 : 1.6), y); } g.lineTo(-3.2, -3); for (let k = 4; k >= 0; k--) { const y = -16 + k * 3.2; g.lineTo((k % 2 ? -1.6 : -3.8), y + 1.2); } g.closePath();
    g.lineWidth = 1.2; fs(g, vg(g, -19, -3, '#e8e4f0', '#5a5a6a'), OL);
    g.strokeStyle = '#ff3a50'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -17); for (let k = 0; k <= 4; k++) g.lineTo(k % 2 ? 1.6 : -0.6, -14 + k * 2.6); g.stroke();
    P(g, [[-8, -4], [-5, -2], [-3, -3.5], [0, -2], [3, -3.5], [5, -2], [8, -4], [6, 0], [-6, 0]], '#2a1a22', 1);
    grip(g, 0, 8, '#3a0a14', '#ff3a50');
    circ(g, 0, 10.5, 3.2); g.lineWidth = 1; fs(g, '#ece4d0', OL); g.fillStyle = '#1a0408'; circ(g, -1.1, 10.2, 0.8); circ(g, 1.1, 10.2, 0.8);
  };
  WF.blutsichel = g => {   // Sichel mit Kette, blutrote Schneide
    shaft(g, 14, -11, '#3a1a14', 3);
    chain(g, [[1.5, 8, 0.4], [-1, 5, -0.4], [1.5, 2, 0.4]], '#8a8a96');
    g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(-4, -20, -14, -17); g.quadraticCurveTo(-19, -13, -17, -4); g.quadraticCurveTo(-15, -12, -9, -13.5); g.quadraticCurveTo(-3, -13, 1, -9); g.closePath();
    g.lineWidth = 1.3; fs(g, vg(g, -20, -4, '#dcdce8', '#6a6a7a'), OL);
    g.strokeStyle = '#ff2a44'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-16.5, -6); g.quadraticCurveTo(-15, -12.5, -9, -13.5); g.stroke();
    g.fillStyle = '#ff2a44'; for (const [x, y] of [[-16.6, -3], [-12, -12.6]]) { g.beginPath(); g.moveTo(x - 0.8, y); g.quadraticCurveTo(x, y + 3, x + 0.8, y); g.fill(); }
    rr(g, -2.2, -13, 4.4, 4, 1); g.lineWidth = 1; fs(g, '#3a0a14', OL); gem(g, 0, -11, 1.6, '#ff3a50');
  };
  WF.blutstern = g => {    // fünfzackiger Wurfstern
    glow(g, 0, 0, 17, '#ff2a44');
    g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 6 : 16; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
    g.lineWidth = 1.3; fs(g, vg(g, -16, 16, '#e8e8f0', '#4a4a58'), OL);
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; shine(g, Math.cos(a) * 5, Math.sin(a) * 5, Math.cos(a) * 14, Math.sin(a) * 14, 0.45); }
    g.strokeStyle = OL; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, 6.5, 0, TAU); g.stroke(); g.strokeStyle = '#7a0a1a'; g.lineWidth = 2; g.stroke();
    pent(g, 0, 0, 5.6, '#ff3a50', 0.9); gem(g, 0, 0, 2.4, '#ff2a44');
  };

  /* ---------- Boss-Waffen ---------- */
  WF.wuehlerklaue = g => { // Maulwurfsklaue als Hacke
    shaft(g, 13, -7, '#6a4a2a', 3.2);
    P(g, [[-7, -6], [7, -6], [8, -11], [-8, -11]], '#c8a07a', 1.2);
    for (const x of [-6, 0, 6]) { g.beginPath(); g.moveTo(x - 2.2, -10); g.quadraticCurveTo(x - 1, -18, x + 2.6, -20); g.quadraticCurveTo(x + 0.4, -15, x + 2.2, -10); g.closePath(); g.lineWidth = 1.1; fs(g, '#f0e8d8', OL); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-7, -8, 14, 2);
  };
  WF.glimmzahn = g => {    // Kristallsplitter-Dolch
    glow(g, 0, -10, 14, '#7fe9ff');
    P(g, [[0, -20], [4.6, -10], [2.6, -3], [-2.6, -3], [-4.6, -11]], vg(g, -20, -3, '#e8fcff', '#3aa8d8'), 1.2);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.9; ln(g, 0, -19, 0.6, -4); ln(g, 0, -19, -3.6, -11);
    P(g, [[-6, -4], [-3, -6], [-1, -3], [-3.5, -1]], '#9af0ff', 0.9); P(g, [[6, -4], [3, -6], [1, -3], [3.5, -1]], '#9af0ff', 0.9);
    grip(g, -1, 8, '#2a3a5a', '#9af0ff'); gem(g, 0, 10, 2.4, '#7fe9ff');
  };
  WF.aschegraeber = g => { // Glutschaufel-Axt
    shaft(g, 14, -6, '#3a2418', 3);
    P(g, [[-8, -6], [8, -6], [9.5, -15], [5, -21], [-5, -21], [-9.5, -15]], vg(g, -21, -6, '#5a4a48', '#2a1a18'), 1.3);
    g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-5, -18); g.lineTo(-1, -14); g.lineTo(-3, -10); g.moveTo(3, -19); g.lineTo(1, -15); g.lineTo(5, -11); g.moveTo(0, -12); g.lineTo(2, -8); g.stroke();
    glow(g, 0, -13, 12, '#ff6a2a'); shine(g, -8, -14, -4.5, -20, 0.5);
  };
  WF.brokkhammer = g => {  // Felsenkönig-Hammer: roher Fels mit Krone
    shaft(g, 14, -6, '#5a3a22', 3.4);
    P(g, [[-13, -6], [-14, -13], [-10, -18], [-2, -17], [4, -19], [12, -16], [14, -9], [11, -5], [2, -6]], vg(g, -19, -5, '#a89888', '#5a4e44'), 1.4);
    g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, 6, -9, 4, 2); ell(g, -8, -10, 3, 1.6);
    P(g, [[-4, -15], [-4, -21], [-2, -18.5], [0, -22], [2, -18.5], [4, -21], [4, -15]], '#ffcf3a', 1);
    g.fillStyle = '#e03a3a'; circ(g, 0, -17, 1);
  };
  WF.kolossprisma = g => { // schwebendes Prisma über Kristallreif
    glow(g, 0, -9, 16, '#bff4ff');
    P(g, [[0, -21], [7, -9], [0, -2], [-7, -9]], vg(g, -21, -2, '#ffffff', '#6ac8f0'), 1.3);
    shine(g, 0, -20, 0, -3, 0.8); shine(g, -6, -9, 6, -9, 0.4);
    for (let k = 0; k < 3; k++) { const a = time * 1.5 + k * TAU / 3; P(g, [[Math.cos(a) * 11, -9 + Math.sin(a) * 4 - 2], [Math.cos(a) * 11 + 1.6, -9 + Math.sin(a) * 4], [Math.cos(a) * 11, -9 + Math.sin(a) * 4 + 2], [Math.cos(a) * 11 - 1.6, -9 + Math.sin(a) * 4]], '#e8fcff', 0.8); }
    g.strokeStyle = OL; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 6, 7, 3, 0, 0, TAU); g.stroke(); g.strokeStyle = '#9ad8f0'; g.lineWidth = 2.4; g.stroke();
    shaft(g, 9, 15, '#4a6a8a', 2.6);
  };
  WF.glutfaustkern = g => { // Glutherz in einer Klauenfaust
    glow(g, 0, -10, 16, '#ff7a2a');
    circ(g, 0, -10, 6.5); g.lineWidth = 1.2; fs(g, vg(g, -16, -4, '#fff0a0', '#ff4a1a'), OL);
    g.strokeStyle = '#8a1a0a'; g.lineWidth = 0.9; ln(g, -3, -13, 1, -9); ln(g, 1, -9, -1, -6); ln(g, 3, -13, 1, -9);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 4, -1); g.quadraticCurveTo(s * 10, -6, s * 7, -15); g.lineTo(s * 5.5, -12); g.quadraticCurveTo(s * 7, -6, s * 2, -3); g.closePath(); g.lineWidth = 1.1; fs(g, '#3a2a2a', OL); }
    P(g, [[-5, -2], [5, -2], [4, 5], [-4, 5]], '#4a3030', 1.2); grip(g, 5, 13, '#2a1a14', '#ff7a2a');
  };
  WF.durgrimbolzen = g => { // Runen-Repetierarmbrust
    rr(g, -2.6, -10, 5.2, 22, 1.5); g.lineWidth = 1.2; fs(g, '#4a3424', OL);
    for (const yo of [0, 5]) { g.strokeStyle = OL; g.lineWidth = 4; g.beginPath(); g.moveTo(-15, -2 + yo); g.quadraticCurveTo(0, -12 + yo, 15, -2 + yo); g.stroke(); g.strokeStyle = yo ? '#6a7a8a' : '#9aaaba'; g.lineWidth = 2.4; g.stroke(); }
    g.strokeStyle = '#e8e0c8'; g.lineWidth = 0.7; ln(g, -14.5, -2.5, 0, 2); ln(g, 14.5, -2.5, 0, 2);
    P(g, [[0, -19], [1.6, -14], [-1.6, -14]], '#d8e0e8', 0.9); rr(g, -4, -14, 8, 5, 1); g.lineWidth = 1; fs(g, '#2a2a34', OL);
    g.strokeStyle = '#6aaaff'; g.lineWidth = 1; drawRune(g, 3, 0, 4, 0.5); glow(g, 0, 4, 8, '#6aaaff');
  };
  WF.hrimgarspeer = g => { // Eisdreizack
    shaft(g, 16, -9, '#6a8aa8', 2.6);
    for (const [x, h] of [[-6, -15], [0, -21], [6, -15]]) P(g, [[x, h], [x + 2.2, h + 7], [x - 2.2, h + 7]], vg(g, h, h + 7, '#ffffff', '#7ac8f0'), 1);
    P(g, [[-7, -9], [7, -9], [5, -6], [-5, -6]], '#bfe8ff', 1.1);
    for (const x of [-5, 0, 5]) shine(g, x, x ? -12 : -18, x, -9, 0.6);
    g.fillStyle = '#e8f8ff'; for (const [x, y] of [[-3, 0], [2, 5], [-2, 10]]) { g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + 1, y); g.lineTo(x, y + 2); g.lineTo(x - 1, y); g.fill(); }
  };
  WF.nidgrimfoliant = g => { // Dornenbuch mit Auge
    P(g, [[-11, -13], [11, -13], [11, 11], [-11, 11]], vg(g, -13, 11, '#4a6a2a', '#1a2a0e'), 1.4);
    g.fillStyle = '#e8e0c8'; g.fillRect(9, -11, 2, 20);
    g.strokeStyle = '#2a1a0a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-11, -9); g.bezierCurveTo(-4, -14, 2, -2, 11, -7); g.moveTo(-11, 7); g.bezierCurveTo(-3, 2, 4, 13, 11, 6); g.stroke();
    g.fillStyle = '#c8b88a'; for (const [x, y] of [[-6, -10.5], [4, -6.3], [-5, 4.6], [5, 8.6]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1.2, y - 2.6); g.lineTo(x + 2, y); g.fill(); }
    g.beginPath(); g.ellipse(0, -1, 5.5, 3.4, 0, 0, TAU); g.lineWidth = 1; fs(g, '#f0e8c8', OL); g.fillStyle = '#9ad040'; circ(g, 0, -1, 2.4); g.fillStyle = '#0a0a0a'; g.fillRect(-0.5, -3, 1, 4);
  };
  WF.totenlaterne = g => { // Totenlaterne an Kette mit Geisterflamme
    chain(g, [[0, -19, 1.57], [0, -16, 0], [0, -13, 1.57]], '#7a8a80');
    P(g, [[-5, -11], [5, -11], [7, -8], [-7, -8]], '#2a3430', 1.1);
    rr(g, -6, -8, 12, 14, 2); g.lineWidth = 1.2; fs(g, 'rgba(120,255,190,.25)', OL);
    glow(g, 0, -1, 14, '#6affc0');
    g.fillStyle = '#9affd0'; g.beginPath(); g.moveTo(-2.5, 3); g.quadraticCurveTo(-3, -3, 0, -6 + Math.sin(time * 8)); g.quadraticCurveTo(3, -3, 2.5, 3); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; ell(g, 0, 1, 1, 2);
    g.strokeStyle = OL; g.lineWidth = 2.4; for (const x of [-6, 0, 6]) ln(g, x, -8, x, 6); g.strokeStyle = '#4a5a54'; g.lineWidth = 1.2; for (const x of [-6, 0, 6]) ln(g, x, -8, x, 6);
    P(g, [[-7, 6], [7, 6], [5, 9], [-5, 9]], '#2a3430', 1.1); circ(g, 0, 11, 1.6); fs(g, '#4a5a54', OL);
  };
  WF.thrymgarfels = g => { // Riesenfels mit Eisrunen und Seil
    P(g, [[-12, -2], [-10, -10], [-3, -14], [6, -13], [12, -6], [12, 4], [6, 11], [-4, 12], [-11, 7]], vg(g, -14, 12, '#a8b8c8', '#4a5a6a'), 1.4);
    g.strokeStyle = '#7fd8ff'; g.lineWidth = 1.4; drawRune(g, 5, -3, -3, 0.7); drawRune(g, 9, 5, 4, 0.55); glow(g, 0, 0, 12, '#7fd8ff');
    g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.moveTo(-11, 1); g.quadraticCurveTo(0, 5, 12, -1); g.stroke(); g.strokeStyle = '#c8a870'; g.lineWidth = 1.6; g.stroke();
    g.strokeStyle = '#c8a870'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(10, -1); g.quadraticCurveTo(15, -8, 13, -14); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, -4, -9, 4, 2);
  };
  WF.surtrstab = g => {    // Surtrs Flammenschwert
    glow(g, 0, -9, 16, '#ff6a1a');
    for (let k = 0; k < 4; k++) { const y = -16 + k * 4, f = Math.sin(time * 10 + k) * 1.2; g.fillStyle = `rgba(255,${120 + k * 30},40,.75)`; g.beginPath(); g.moveTo(-3.5, y + 3); g.quadraticCurveTo(-6.5 + f, y - 2, -2, y - 4); g.lineTo(-2.5, y + 3); g.fill(); g.beginPath(); g.moveTo(3.5, y + 3); g.quadraticCurveTo(6.5 - f, y - 2, 2, y - 4); g.lineTo(2.5, y + 3); g.fill(); }
    P(g, [[0, -21], [3.2, -16], [2.6, -3], [-2.6, -3], [-3.2, -16]], vg(g, -21, -3, '#fff0b0', '#d0400a'), 1.2);
    g.strokeStyle = '#8a1a0a'; g.lineWidth = 0.9; ln(g, 0, -18, 0, -5);
    P(g, [[-8, -4], [-4, -2.5], [4, -2.5], [8, -4], [6, -0.5], [-6, -0.5]], '#2a1a14', 1); grip(g, -0.5, 9, '#3a1a0a', '#ff7a2a'); gem(g, 0, 11, 2.2, '#ff4a1a');
  };
  WF.wandelrad = g => {    // Lokis Wandelrad: zwei Schlangen-Halbmonde
    glow(g, 0, 0, 16, '#7aff9a');
    for (const s of [0, Math.PI]) { g.save(); g.rotate(s + time * 0.6); g.beginPath(); g.arc(0, 0, 14, -0.2, 2.6); g.arc(0, 0, 9, 2.4, -0.1, true); g.closePath(); g.lineWidth = 1.2; fs(g, s ? '#ffd84a' : '#3ad06a', OL);
      g.fillStyle = s ? '#3ad06a' : '#ffd84a'; g.beginPath(); g.moveTo(Math.cos(2.6) * 14, Math.sin(2.6) * 14); g.lineTo(Math.cos(2.9) * 12.5, Math.sin(2.9) * 12.5); g.lineTo(Math.cos(2.5) * 9.5, Math.sin(2.5) * 9.5); g.fill(); g.restore(); }
    circ(g, 0, 0, 4); g.lineWidth = 1; fs(g, '#1a3a1a', OL); g.fillStyle = '#7aff9a'; circ(g, -1.2, -0.6, 0.9); circ(g, 1.2, -0.6, 0.9);
  };
  WF.gjallarspeer = g => { // Speer mit Gjallarhorn-Flügeln
    shaft(g, 16, -9, '#e8d8a8', 2.6);
    P(g, [[0, -21], [3.4, -14], [2, -9], [-2, -9], [-3.4, -14]], vg(g, -21, -9, '#fff8d8', '#c8a040'), 1.2);
    for (const s of [-1, 1]) P(g, [[s * 2, -10], [s * 10, -16], [s * 9, -12], [s * 12, -12], [s * 8, -8], [s * 2, -7]], '#f4f0e4', 1);
    g.beginPath(); g.moveTo(-1.5, -2); g.quadraticCurveTo(-9, 0, -10, 8); g.lineTo(-7, 8); g.quadraticCurveTo(-6, 2, -1.5, 1); g.closePath(); g.lineWidth = 1; fs(g, '#f0e0b8', OL);
    g.strokeStyle = '#c9a24a'; g.lineWidth = 1; ln(g, -4, 0, -3, 2); ln(g, -7, 3, -5, 4);
  };
  WF.fenrirfang = g => {   // Reißzahn-Axt mit gesprengter Kette
    shaft(g, 14, -12, '#2a2228', 3.2);
    g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(8, -20, 15, -14); g.quadraticCurveTo(12, -6, 15, 2); g.quadraticCurveTo(6, -1, 0, -4); g.closePath(); g.lineWidth = 1.3; fs(g, vg(g, -20, 2, '#f4ecd8', '#a8987a'), OL);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; ln(g, 4, -12, 8, -4);
    P(g, [[0, -11], [-5, -14], [-8, -11], [-5, -7], [0, -6]], '#3a3440', 1.2);
    chain(g, [[-3, 4, 0.5], [-6, 7, -0.3], [-8, 10.5, 0.6]]);
    g.fillStyle = '#ff3a2a'; circ(g, -4, -10.5, 1.1); glow(g, -4, -10.5, 6, '#ff3a2a');
  };
  WF.vanagordorn = g => {  // lebendiger Dornenbogen
    g.strokeStyle = OL; g.lineWidth = 5; g.beginPath(); g.moveTo(-3, -18); g.quadraticCurveTo(13, 0, -3, 18); g.stroke(); g.strokeStyle = '#6a4a22'; g.lineWidth = 3.2; g.stroke();
    g.strokeStyle = '#e8e0c8'; g.lineWidth = 0.8; ln(g, -3, -18, -3, 18);
    g.fillStyle = '#c8a870'; for (const [x, y] of [[4, -10], [7, -2], [6.6, 4], [3, 12]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - 1.2); g.lineTo(x + 0.6, y + 1.6); g.fill(); }
    for (const [x, y, a] of [[1, -15, -0.6], [8, -5, 0.4], [7, 8, -0.3], [0, 16, 0.6]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(2.5, 0, 3.2, 1.6, 0, 0, TAU); g.lineWidth = 0.8; fs(g, '#7ad04a', OL); g.restore(); }
    g.fillStyle = '#ff9ae0'; circ(g, 8.8, 0, 1.8); g.fillStyle = '#fff0a0'; circ(g, 8.8, 0, 0.7);
  };
  WF.solrunzepter = g => { // Sonnenrad auf kurzem Griff
    glow(g, 0, -9, 18, '#ffd84a');
    g.save(); g.translate(0, -9); g.rotate(time * 0.8); for (let k = 0; k < 12; k++) { g.save(); g.rotate(k * TAU / 12); P(g, [[-1.8, -7], [0, -12.5 - (k % 2) * 1.5], [1.8, -7]], k % 2 ? '#ffb03a' : '#fff0a0', 0.8); g.restore(); } g.restore();
    circ(g, 0, -9, 7); g.lineWidth = 1.3; fs(g, vg(g, -16, -2, '#fff8c0', '#e8a020'), OL);
    g.strokeStyle = '#c87a10'; g.lineWidth = 1; g.beginPath(); g.arc(0, -9, 4.5, 0, TAU); g.stroke(); drawRune(g, 1, 0, -9, 0.4);
    grip(g, -1, 13, '#7a5020', '#ffd84a');
  };
  WF.dvalinamboss = g => { // Amboss-Hammer
    shaft(g, 14, -6, '#3a2a3a', 3.4);
    P(g, [[-14, -13], [-4, -14], [8, -14], [14, -11], [8, -9], [6, -5], [-6, -5], [-6, -9], [-11, -9]], vg(g, -14, -5, '#8a7aa8', '#3a3048'), 1.4);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-12, -13, 22, 1.4);
    g.strokeStyle = '#d07aff'; g.lineWidth = 1; drawRune(g, 7, 0, -9.5, 0.45); glow(g, 0, -9.5, 8, '#b07aff');
  };
  WF.aurgelmirfrost = g => { // Eis-Runentafel
    glow(g, 0, -1, 15, '#9ae0ff');
    P(g, [[-10, -14], [6, -16], [11, -9], [10, 12], [-8, 13], [-11, 2]], vg(g, -16, 13, '#e8f8ff', '#6aa8d8'), 1.4);
    g.strokeStyle = '#2a5a8a'; g.lineWidth = 1.3; drawRune(g, 2, -4, -6, 0.5); drawRune(g, 6, 4, -6, 0.5); drawRune(g, 11, -4, 4, 0.5); drawRune(g, 14, 4, 4, 0.5);
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; ln(g, -8, -12, 4, -14); ln(g, 8, -8, 9, 8);
    g.fillStyle = '#ffffff'; for (const [x, y] of [[-10, -14], [11, -9], [-8, 13]]) { g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + 1.2, y); g.lineTo(x, y + 3); g.lineTo(x - 1.2, y); g.fill(); }
  };
}
/* Einhängen: eigene Form statt der Grundform; Glanz, Krone/Siegel bleiben */
{
  const _dws = drawWeaponShape;
  drawWeaponShape = function (g, type, metal, elemCol) {
    const f = WF[type];
    if (!f) return _dws(g, type, metal, elemCol);
    const B = BW[type];
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    if (B) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.45; g.drawImage(glowSpr(B.tint), -24, -24, 48, 48); g.restore(); }
    try { f(g); } catch (err) { }
    if (B && B.ritual) { g.translate(-11, 11); g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 5.2, 0, TAU); g.stroke(); g.fillStyle = '#3a0610'; g.fill(); g.strokeStyle = '#ff3a50'; g.lineWidth = 1.1; g.beginPath(); for (const i of [0, 2, 4, 1, 3, 0]) { const a = -Math.PI / 2 + i * TAU / 5; g.lineTo(Math.cos(a) * 4.3, Math.sin(a) * 4.3); } g.stroke(); }
    else if (B) { g.translate(-12, 12); g.scale(0.26, 0.26); UI.crown(g); }
    g.restore();
  };
}
