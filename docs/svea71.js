'use strict';
/* ================= 7.1.1 · Svea: Outfit komplett anpassbar =================
   Korsett-Form + Farbe, Unterteil (Röcke/Hose), Rüstung, Rücken (Umhang/Fell/Köcher/Schild).
   Neue Optionen hängen hinten an SV_OPTS (Standard 0 = bisheriger Look → alte Codes bleiben gleich). */
SV_OPTS.push(
  ['kors', 'Korsett', ['Schnür-Mieder', 'Lederkorsett', 'Samt & Spitze', 'Stahlkorsett', 'Unterbrust-Gürtel', 'Keins']],
  ['korc', 'Korsett-Farbe', ['Dunkelbraun', 'Schwarz', 'Weinrot', 'Smaragd', 'Nachtblau', 'Gold', 'Silber', 'Rosé']],
  ['rock', 'Unterteil', ['Mittellang', 'Bodenlang', 'Kurz', 'Lagenrock', 'Lederhose']],
  ['arm', 'Rüstung', ['Keine', 'Schulterpanzer', 'Kettenhemd', 'Brustpanzer', 'Lederrüstung', 'Walküren-Rüstung']],
  ['cape', 'Rücken', ['Nichts', 'Langer Umhang', 'Wolfsfell', 'Köcher', 'Rundschild']],
);
const SV71_COR = [null, ['#3a3440', '#16121a'], ['#8a2a3a', '#4e1020'], ['#2a7a5a', '#124030'], ['#2e3e7a', '#141c40'], ['#e0b44a', '#8a6418'], ['#d8dce4', '#7a808c'], ['#e8a0b4', '#a85a74']];
const S71 = (g, y0, y1, a, b) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
const S71STEEL = g => S71(g, -4, 10, '#eef2f6', '#7a8696'), S71GOLD = '#e8c05a';
function s71Rivet(g, x, y, r) { g.fillStyle = '#fff4c8'; circ(g, x, y, r || 0.45); }

/* ---------- Korsett-Formen (im schmalen Körper-Koordinatensystem) ---------- */
function svKors(g, ks, C1, C2, t) {
  g.lineWidth = 1.2;
  if (ks === 1) { // Lederkorsett: höher, Seitenteile, drei Schnallen
    g.beginPath(); g.moveTo(-9.6, 1.2); g.quadraticCurveTo(-4, 3.2, 1, 2.2); g.quadraticCurveTo(6, 3.2, 10.8, 1.2); g.lineTo(11, 7); g.lineTo(1, 8.6); g.lineTo(-9.8, 7); g.closePath();
    fs(g, S71(g, 1, 9, C1, C2), OL);
    g.strokeStyle = 'rgba(255,230,190,.45)'; g.lineWidth = 0.4; g.setLineDash([0.7, 0.6]);
    for (const x of [-5.6, 6.8]) { g.beginPath(); g.moveTo(x, 2.6); g.lineTo(x + (x < 0 ? -0.3 : 0.3), 7.8); g.stroke(); } g.setLineDash([]);
    for (let i = 0; i < 3; i++) { const y = 3.6 + i * 1.6; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-3.2, y - 0.45, 7.4, 0.9);
      g.lineWidth = 0.5; g.strokeStyle = S71GOLD; g.strokeRect(-0.6, y - 0.7, 2, 1.4); }
  } else if (ks === 2) { // Samtkorsett mit schwarzer Spitze + Schleife
    g.beginPath(); g.moveTo(-8.8, 2.8); g.quadraticCurveTo(1, 4.2, 10, 2.8); g.lineTo(10.6, 6.8); g.quadraticCurveTo(1, 9.2, -9.4, 6.8); g.closePath();
    fs(g, S71(g, 3, 9, C1, C2), OL);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(-3, 4.8, 1.4, 1.2, 0, 0, TAU); g.fill();
    g.fillStyle = '#16121a'; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.3;
    for (let i = 0; i < 9; i++) { const x = -8 + i * 2.2, y = 2.9 + Math.sin((i / 8) * Math.PI) * 1.2; g.beginPath(); g.arc(x, y, 1, Math.PI, TAU); g.fill(); g.stroke(); }
    for (let i = 0; i < 9; i++) { const x = -8.4 + i * 2.3, y = 6.9 + Math.sin((i / 8) * Math.PI) * 2.2; g.beginPath(); g.arc(x, y, 0.9, 0, Math.PI); g.fill(); g.stroke(); }
    g.strokeStyle = '#f4e8d8'; g.lineWidth = 0.45; for (let i = 0; i < 3; i++) { const yy = 4.4 + i * 1.1; ln(g, -0.2, yy, 2.2, yy + 1.1); ln(g, 2.2, yy, -0.2, yy + 1.1); }
    g.save(); g.translate(1, 4); g.lineWidth = 0.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 2.4, -1.6, s * 2.4, 0.2); g.quadraticCurveTo(s * 1.4, 1, 0, 0); g.closePath(); fs(g, '#16121a', 'rgba(255,255,255,.5)'); }
    g.fillStyle = '#16121a'; circ(g, 0, 0, 0.6); g.restore();
  } else if (ks === 3) { // Stahlkorsett: Plattenbänder mit Nieten
    for (let i = 0; i < 4; i++) { const y = 2.6 + i * 1.5, w = 9.8 + i * 0.35 - (i === 3 ? 0.6 : 0);
      g.beginPath(); g.moveTo(-w, y + 0.2); g.quadraticCurveTo(1, y + 1.6, w + 1, y + 0.2); g.lineTo(w + 1.2, y + 1.9); g.quadraticCurveTo(1, y + 3.3, -w - 0.2, y + 1.9); g.closePath();
      g.lineWidth = 0.9; fs(g, S71(g, y, y + 3, '#f4f6fa', C2), OL);
      g.strokeStyle = C1; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-w + 1, y + 0.7); g.quadraticCurveTo(1, y + 2, w, y + 0.7); g.stroke(); }
    for (const x of [-6, 1, 8]) s71Rivet(g, x, 4.6, 0.4);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,255,255,${0.15 + Math.sin(t * 2) * 0.08})`; g.fillRect(-4 + Math.sin(t) * 3, 2.8, 1.4, 5.4); g.restore();
  } else if (ks === 4) { // Unterbrust-Gürtel: schmal, vorne geschnürt
    g.beginPath(); g.moveTo(-10, 4.6); g.quadraticCurveTo(1, 6, 11, 4.6); g.lineTo(11.2, 7.4); g.quadraticCurveTo(1, 8.8, -10.2, 7.4); g.closePath();
    fs(g, S71(g, 4.6, 8.6, C1, C2), OL);
    g.strokeStyle = '#e8d6b0'; g.lineWidth = 0.5; for (let i = 0; i < 2; i++) { const yy = 5.6 + i * 1; ln(g, -0.2, yy, 2.2, yy + 1); ln(g, 2.2, yy, -0.2, yy + 1); }
    g.strokeStyle = '#e8d6b0'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(1, 7.6); g.quadraticCurveTo(0, 9.4, -0.6, 10.4); g.moveTo(1, 7.6); g.quadraticCurveTo(2, 9.2, 2.8, 10); g.stroke();
  }
}

/* ---------- Unterteile ---------- */
function s71Skirt(rk) {
  if (rk === 1) return (g, t, sw, D, D2) => { // bodenlang
    g.beginPath(); g.moveTo(-11.8, 3.6); g.quadraticCurveTo(-15.8, 10, -16.6 + sw, 16.4);
    for (let i = 0; i < 8; i++) { const x = -16.6 + sw + i * 4.15; g.quadraticCurveTo(x + 2.07, 17.6, x + 4.15, 16.4); }
    g.quadraticCurveTo(15.8, 10, 11.8, 3.6); g.closePath(); fs(g, S71(g, 4, 17, D, D2), OL);
    g.strokeStyle = 'rgba(40,20,8,.4)'; g.lineWidth = 0.8; for (const x of [-9, -3, 3, 9]) { g.beginPath(); g.moveTo(x * 0.8, 7.6); g.quadraticCurveTo(x + sw * 0.5, 12, x * 1.15 + sw, 16.6); g.stroke(); }
    g.strokeStyle = 'rgba(255,230,180,.5)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-16 + sw, 15.6); g.quadraticCurveTo(0 + sw, 17, 16 + sw, 15.6); g.stroke();
  };
  if (rk === 2) return (g, t, sw, D, D2) => { // kurz mit Rüschensaum
    g.fillStyle = '#fbf8f1'; g.strokeStyle = OL; g.lineWidth = 0.8;
    for (let i = 0; i < 9; i++) { const x = -12.6 + i * 3.1 + sw * 0.7; g.beginPath(); g.arc(x, 9.4, 1.6, 0, Math.PI); g.fill(); g.stroke(); }
    g.lineWidth = 1.3; g.beginPath(); g.moveTo(-11.8, 3.6); g.quadraticCurveTo(-14.4, 6.4, -14.4 + sw * 0.7, 9.2);
    g.quadraticCurveTo(0 + sw * 0.7, 10.4, 14.4 + sw * 0.7, 9.2); g.quadraticCurveTo(14.4, 6.6, 11.8, 3.6); g.closePath(); fs(g, S71(g, 4, 10.5, D, D2), OL);
    g.strokeStyle = 'rgba(40,20,8,.4)'; g.lineWidth = 0.7; for (const x of [-6, 0, 6]) ln(g, x, 7.4, x + sw * 0.5, 10.2);
  };
  if (rk === 3) return (g, t, sw, D, D2) => { // Lagenrock: drei Stufen
    const tiers = [[12.6, 15.8, D2], [10, 14.6, D], [7.4, 13.4, D2]];
    for (const [y, w, c] of tiers) { const s2 = sw * (y / 12);
      g.beginPath(); g.moveTo(-11.8, 3.6); g.lineTo(-w + s2, y); for (let i = 0; i < 6; i++) { const x = -w + s2 + i * (2 * w / 6); g.quadraticCurveTo(x + w / 6, y + 1.6, x + 2 * w / 6, y); } g.lineTo(11.8, 3.6); g.closePath();
      fs(g, S71(g, y - 5, y + 1.5, c === D ? D : '#fbf8f1', c), OL);
      g.strokeStyle = 'rgba(255,240,210,.5)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-w + s2 + 0.8, y - 0.4); g.quadraticCurveTo(s2, y + 0.8, w + s2 - 0.8, y - 0.4); g.stroke(); g.lineWidth = 1.3; }
  };
  if (rk === 4) return (g, t, sw, D) => { // Lederhose: Hüftteil (Beine siehe legs)
    g.beginPath(); g.moveTo(-11.8, 3.6); g.quadraticCurveTo(-12.8, 8, -11.6, 11.2); g.lineTo(-1.4, 11.2); g.lineTo(0.4, 9.4); g.lineTo(2.2, 11.2); g.lineTo(12.2, 11.2); g.quadraticCurveTo(13.4, 8, 11.8, 3.6); g.closePath();
    fs(g, S71(g, 4, 12, '#7a5030', '#4a2c16'), OL);
    g.strokeStyle = 'rgba(255,220,170,.4)'; g.lineWidth = 0.4; g.setLineDash([0.7, 0.6]); ln(g, 0.4, 8.6, 0.4, 3.8); g.setLineDash([]);
    g.save(); g.translate(-11.4, 4.4); g.rotate(0.12 + sw * 0.04); g.beginPath(); g.moveTo(0, 0); g.lineTo(3.4, 0); g.lineTo(2.6, 7.6); g.lineTo(-0.6, 6.6); g.closePath(); g.lineWidth = 1; fs(g, S71(g, 0, 8, D, '#2a1a10'), OL); g.restore(); // Hüfttuch
  };
  return null;
}
function s71Legs(rk) {
  if (rk === 2) return (g, bx, ly) => { // Strumpfhosen unter dem kurzen Rock
    rr(g, bx + 0.9, 8.4, 6, 5.6 + ly, 2); g.lineWidth = 1; fs(g, '#fbf8f1', OL);
    g.save(); rr(g, bx + 0.9, 8.4, 6, 5.6 + ly, 2); g.clip(); g.fillStyle = '#d84a6a'; for (let y = 8.6; y < 14; y += 1.6) g.fillRect(bx, y, 8, 0.8); g.restore();
  };
  if (rk === 4) return (g, bx, ly) => {
    rr(g, bx + 0.3, 8, 7.2, 6.4 + ly, 2); g.lineWidth = 1.1; fs(g, S71(g, 8, 15, '#7a5030', '#4a2c16'), OL);
    g.strokeStyle = 'rgba(255,220,170,.35)'; g.lineWidth = 0.4; ln(g, bx + 5.6, 9, bx + 5.6, 13 + ly);
  };
  return null;
}

/* ---------- Rüstung ---------- */
function s71Pauldron(g, gold, col) { // Schulterpanzer, Ursprung = Schultermitte
  for (let i = 2; i >= 0; i--) { g.beginPath(); g.ellipse(0, -1.4 + i * 1.6, 5.6 - i * 0.4, 3.6 - i * 0.4, 0, Math.PI, TAU); g.closePath(); g.lineWidth = 1; fs(g, col || S71(g, -6, 2, '#f2f6fa', '#7a8696'), OL); }
  g.strokeStyle = gold || '#c8ccd4'; g.lineWidth = 0.6; g.beginPath(); g.ellipse(0, -1.4, 4.6, 2.7, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  s71Rivet(g, -3.4, -2, 0.4); s71Rivet(g, 3.4, -2, 0.4);
}
function s71Wing(g, s, sc) { // kleiner Federflügel (Walküre)
  g.save(); g.scale(s * sc, sc);
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -6, 9, -8); g.quadraticCurveTo(8, -5.6, 9.6, -5.2); g.quadraticCurveTo(7.6, -3.4, 8.8, -2.6); g.quadraticCurveTo(5.4, -1.4, 6.4, 0.2); g.quadraticCurveTo(3, 1, 0, 0); g.closePath();
  g.lineWidth = 0.9; fs(g, S71(g, -8, 1, '#ffffff', '#c8d0dc'), OL);
  g.strokeStyle = 'rgba(120,130,150,.6)'; g.lineWidth = 0.4; ln(g, 2, -1, 7.6, -5.8); ln(g, 2.4, -0.2, 7, -2.4); g.restore();
}
function s71Armor(arm) { // über dem Körper (schmales Koordinatensystem)
  if (arm === 1) return g => { g.save(); g.translate(-11, -2.6); s71Pauldron(g); g.restore(); };
  if (arm === 2) return null; // Kettenhemd liegt unter dem Korsett (armU)
  if (arm === 3) return g => { // Brustpanzer + Bauchreifen
    g.beginPath(); g.moveTo(-9.4, -1.6); g.quadraticCurveTo(1, -3.2, 11, -1.6); g.quadraticCurveTo(12, 3.4, 10.2, 7.4); g.quadraticCurveTo(1, 9.6, -8.6, 7.4); g.quadraticCurveTo(-10.6, 3.4, -9.4, -1.6); g.closePath();
    g.lineWidth = 1.2; fs(g, S71STEEL(g), OL);
    g.strokeStyle = 'rgba(80,90,105,.6)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(1, -2.2); g.lineTo(1, 8.2); g.stroke();
    g.strokeStyle = S71GOLD; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-8.8, -1); g.quadraticCurveTo(1, -2.6, 10.4, -1); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-4, 2, 1.4, 3.2, 0.2, 0, TAU); g.fill();
    for (let i = 0; i < 2; i++) { const y = 8 + i * 1.7; g.beginPath(); g.moveTo(-10, y); g.quadraticCurveTo(1, y + 2, 11.4, y); g.lineTo(11.4, y + 1.6); g.quadraticCurveTo(1, y + 3.6, -10, y + 1.6); g.closePath(); g.lineWidth = 0.8; fs(g, S71(g, y, y + 3, '#e4e8ee', '#6e7a8a'), OL); }
    s71Rivet(g, -7.4, 0.4); s71Rivet(g, 9, 0.4);
    g.save(); g.translate(-11, -2.6); s71Pauldron(g, S71GOLD); g.restore();
  };
  if (arm === 4) return g => { // Lederrüstung: Brustteil, Riemen, Nieten
    g.beginPath(); g.moveTo(-8.6, -0.4); g.quadraticCurveTo(1, 1.6, 10.4, -0.4); g.lineTo(10.6, 6.6); g.quadraticCurveTo(1, 8.6, -8.8, 6.6); g.closePath();
    g.lineWidth = 1.1; fs(g, S71(g, -1, 8, '#9a6a3e', '#5a3418'), OL);
    g.strokeStyle = 'rgba(255,220,170,.45)'; g.lineWidth = 0.4; g.setLineDash([0.7, 0.6]); g.beginPath(); g.moveTo(-7.6, 0.6); g.quadraticCurveTo(1, 2.4, 9.4, 0.6); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#d8c8a0'; for (let x = -6; x <= 8; x += 2.8) for (const y of [3, 5.2]) circ(g, x, y + Math.abs(x - 1) * 0.04, 0.4);
    g.strokeStyle = '#3a2210'; g.lineWidth = 1.4; ln(g, -9, -3, 9.4, 6.4); g.fillStyle = '#c8a050'; rr(g, 1, 1.4, 2, 2, 0.3); g.fill();
    g.save(); g.translate(-11, -2.6); s71Pauldron(g, '#c8a050', S71(g, -6, 2, '#a8784a', '#5a3418')); g.restore();
  };
  if (arm === 5) return (g, t) => { // Walküren-Rüstung: Silber mit Gold, Federflügel an der Schulter
    g.beginPath(); g.moveTo(-9.2, -1.2); g.quadraticCurveTo(-4, -2.8, 1, -0.6); g.quadraticCurveTo(6, -2.8, 11, -1.2); g.quadraticCurveTo(12, 3.4, 10.2, 7.2); g.quadraticCurveTo(1, 9.4, -8.4, 7.2); g.quadraticCurveTo(-10.4, 3.4, -9.2, -1.2); g.closePath();
    g.lineWidth = 1.2; fs(g, S71STEEL(g), OL);
    g.strokeStyle = S71GOLD; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-8.6, -0.6); g.quadraticCurveTo(-4, -2, 1, 0.2); g.quadraticCurveTo(6, -2, 10.4, -0.6); g.stroke();
    g.beginPath(); g.moveTo(-8, 6.6); g.quadraticCurveTo(1, 8.8, 9.8, 6.6); g.stroke();
    g.save(); g.translate(1, 3.4); g.strokeStyle = S71GOLD; g.lineWidth = 0.7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 3, -2.4, s * 5, -1); g.quadraticCurveTo(s * 3, 0, 0, 0.6); g.stroke(); }
    g.fillStyle = '#7ac8ff'; g.beginPath(); g.moveTo(0, -1.4); g.lineTo(1.1, 0.2); g.lineTo(0, 1.8); g.lineTo(-1.1, 0.2); g.closePath(); g.fill();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 + Math.sin(t * 3) * 0.25; if (typeof glowSpr === 'function') g.drawImage(glowSpr('#7ac8ff'), -5, -5, 10, 10); g.restore();
    for (let i = 0; i < 3; i++) { const x = -7.4 + i * 7.4; g.beginPath(); g.moveTo(x - 3.4, 8.4); g.lineTo(x + 3.4, 8.4); g.lineTo(x + 3, 12.6); g.quadraticCurveTo(x, 13.8, x - 3, 12.6); g.closePath(); g.lineWidth = 0.9; fs(g, S71(g, 8, 14, '#f2f6fa', '#7a8696'), OL); g.strokeStyle = S71GOLD; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x - 2.6, 12.2); g.quadraticCurveTo(x, 13.2, x + 2.6, 12.2); g.stroke(); }
    g.save(); g.translate(-11, -2.6); s71Pauldron(g, S71GOLD); g.translate(-2, -2); s71Wing(g, -1, 0.75); g.restore();
  };
  return null;
}
function s71ArmorFront(arm) { // vorne über dem Waffenarm (unskaliert)
  if (arm === 1 || arm === 3 || arm === 5) return (g) => { g.save(); g.translate(8.6, -2.6); g.scale(0.8, 1); s71Pauldron(g, arm === 1 ? null : S71GOLD); if (arm === 5) { g.translate(2, -2); s71Wing(g, 1, 0.75); } g.restore(); };
  if (arm === 4) return (g) => { g.save(); g.translate(8.6, -2.6); g.scale(0.8, 1); s71Pauldron(g, '#c8a050', S71(g, -6, 2, '#a8784a', '#5a3418')); g.restore(); };
  if (arm === 2) return (g) => { g.save(); g.translate(8.8, -0.6); g.beginPath(); g.ellipse(0, 0, 3.8, 4.4, 0, 0, TAU); g.lineWidth = 1; fs(g, S71(g, -4, 4, '#b4bcc8', '#5e6878'), OL);
    g.clip(); g.strokeStyle = 'rgba(40,46,58,.55)'; g.lineWidth = 0.4; for (let y = -4; y < 5; y += 1.1) for (let x = -4; x < 5; x += 1.3) { g.beginPath(); g.arc(x + (Math.round(y / 1.1) % 2) * 0.65, y, 0.55, 0, Math.PI); g.stroke(); } g.restore(); };
  return null;
}
function s71Mail(g) { // Kettenhemd: Oberkörper + Saum unter dem Gürtel
  const P = () => { g.beginPath(); g.moveTo(-10.4, -1); g.quadraticCurveTo(1, -3.4, 12, -1); g.quadraticCurveTo(13.6, 5, 12.8, 11); g.lineTo(-11.4, 11); g.quadraticCurveTo(-12.4, 5, -10.4, -1); g.closePath(); };
  P(); g.lineWidth = 1.1; fs(g, S71(g, -2, 11, '#c4ccd6', '#5e6878'), OL);
  g.save(); P(); g.clip(); g.strokeStyle = 'rgba(30,36,48,.5)'; g.lineWidth = 0.4;
  for (let y = -3; y < 12; y += 1.1) for (let x = -12; x < 14; x += 1.3) { g.beginPath(); g.arc(x + (Math.round(y / 1.1) % 2) * 0.65, y, 0.55, 0, Math.PI); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(-4, 2, 2, 5, 0.2, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = '#8a94a4'; g.lineWidth = 0.8; for (let i = 0; i < 12; i++) { const x = -11 + i * 2.1; g.beginPath(); g.arc(x, 11, 0.9, 0, Math.PI); g.stroke(); }
  // Ausschnitt mit Bluse wieder sichtbar
  g.beginPath(); g.moveTo(-6.5, -2); g.lineTo(8, -2); g.lineTo(6.8, 2.2); g.quadraticCurveTo(0.8, 3.4, -5.4, 2.2); g.closePath(); g.lineWidth = 1; fs(g, '#fbf8f1', OL);
}

/* ---------- Rücken ---------- */
function s71Back(cape) {
  if (cape === 1) return (g, t, sw, walk) => { // langer Umhang
    const w = Math.sin(t * 3.2) * 1.4 + Math.abs(walk) * 2.6;
    g.beginPath(); g.moveTo(-7, -5); g.lineTo(7, -5); g.quadraticCurveTo(10, 6, 9, 17.4); g.quadraticCurveTo(-2, 19.4 + w * 0.3, -14 - w * 1.4, 17 + w * 0.4); g.quadraticCurveTo(-13, 4, -7, -5); g.closePath();
    g.lineWidth = 1.3; fs(g, S71(g, -5, 18, '#b0283a', '#5a0e1c'), OL);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.7; for (const x of [-6, 0]) { g.beginPath(); g.moveTo(x, -2); g.quadraticCurveTo(x - 2 - w * 0.3, 8, x - 4 - w, 17); g.stroke(); }
    g.strokeStyle = S71GOLD; g.lineWidth = 1; g.beginPath(); g.moveTo(9, 17.4); g.quadraticCurveTo(-2, 19.4 + w * 0.3, -14 - w * 1.4, 17 + w * 0.4); g.stroke();
  };
  if (cape === 2) return (g, t, sw, walk) => { // Wolfsfell über den Schultern
    const w = Math.sin(t * 2.6) * 0.8 + Math.abs(walk);
    g.beginPath(); g.moveTo(-10, -4); g.quadraticCurveTo(1, -8, 11, -4);
    g.quadraticCurveTo(10, 4, 6, 9); for (let i = 0; i < 7; i++) { const x = 6 - i * 3.2; g.lineTo(x - 1.6, 11.4 + (i % 2) * 1.6 + w * 0.3); g.lineTo(x - 3.2, 9.4); } g.quadraticCurveTo(-16 - w, 2, -10, -4); g.closePath();
    g.lineWidth = 1.3; fs(g, S71(g, -6, 12, '#a8a2a0', '#4e4a4a'), OL);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.5; for (let i = 0; i < 9; i++) { const x = -12 + i * 2.6; ln(g, x, 0 + (i % 3), x - 0.8, 4 + (i % 3)); }
  };
  if (cape === 3) return (g, t, sw) => { // Köcher mit Pfeilen
    g.save(); g.translate(-9.6, 2); g.rotate(-0.42 + sw * 0.02);
    for (let i = 0; i < 4; i++) { const x = -2.2 + i * 1.5; g.strokeStyle = '#8a5a2e'; g.lineWidth = 0.7; ln(g, x, -8, x, -16 - (i % 2) * 1.4);
      g.fillStyle = i % 2 ? '#e8e4dc' : '#d83a4a'; g.beginPath(); g.moveTo(x, -16 - (i % 2) * 1.4); g.lineTo(x - 0.9, -14.2 - (i % 2) * 1.4); g.lineTo(x - 0.9, -12.6 - (i % 2) * 1.4); g.lineTo(x, -13.6 - (i % 2) * 1.4); g.lineTo(x + 0.9, -12.6 - (i % 2) * 1.4); g.lineTo(x + 0.9, -14.2 - (i % 2) * 1.4); g.closePath(); g.fill(); }
    rr(g, -3.8, -9, 7.6, 18, 2.6); g.lineWidth = 1.2; fs(g, S71(g, -9, 9, '#9a6a3e', '#5a3418'), OL);
    g.strokeStyle = S71GOLD; g.lineWidth = 0.8; ln(g, -3.6, -6.6, 3.6, -6.6); ln(g, -3.6, 6, 3.6, 6);
    g.strokeStyle = 'rgba(255,220,170,.4)'; g.lineWidth = 0.4; g.setLineDash([0.7, 0.6]); ln(g, -2.4, -5.6, -2.4, 5); g.setLineDash([]); g.restore();
  };
  if (cape === 4) return (g, t, sw) => { // Rundschild (Holz, Eisenbuckel, eigenes Muster)
    g.save(); g.translate(-10.6, 1.4); g.rotate(-0.2 + sw * 0.02);
    g.beginPath(); g.arc(0, 0, 9.4, 0, TAU); g.lineWidth = 1.4; fs(g, '#7a4e2a', OL);
    g.save(); g.beginPath(); g.arc(0, 0, 8.6, 0, TAU); g.clip();
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 9, i * TAU / 6, (i + 1) * TAU / 6); g.closePath(); g.fillStyle = i % 2 ? '#2e4a7a' : '#e8dcc0'; g.fill(); }
    g.strokeStyle = 'rgba(40,20,8,.4)'; g.lineWidth = 0.5; for (let y = -8; y < 9; y += 2.4) ln(g, -9, y, 9, y + 0.6); g.restore();
    g.strokeStyle = '#8a94a4'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 8.8, 0, TAU); g.stroke();
    for (let i = 0; i < 8; i++) s71Rivet(g, Math.cos(i * TAU / 8) * 8.8, Math.sin(i * TAU / 8) * 8.8, 0.45);
    g.beginPath(); g.arc(0, 0, 2.8, 0, TAU); g.lineWidth = 1; fs(g, S71(g, -3, 3, '#f2f6fa', '#6e7a8a'), OL); g.restore();
  };
  return null;
}
function s71Front(cape) { // vorne: Fellkragen / Umhangspange / Köcherriemen
  if (cape === 1) return g => { g.fillStyle = S71GOLD; g.strokeStyle = OL; g.lineWidth = 0.8; g.beginPath(); g.arc(-4.6, -3.2, 1.3, 0, TAU); g.fill(); g.stroke(); };
  if (cape === 2) return g => { // flauschiger Fellkragen
    const P = []; for (let i = 0; i < 9; i++) { const x = -8.4 + i * 2.2, y = -2.4 + Math.pow((x - 0.6) / 9, 2) * -1.6; P.push([x, y, 1.9 - Math.abs(i - 4) * 0.08]); }
    g.strokeStyle = OL; g.lineWidth = 2.2; for (const [x, y, r] of P) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
    for (const [x, y, r] of P) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = S71(g, y - r, y + r, '#dcd6d2', '#7e7878'); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 0.45; for (const [x, y] of P) ln(g, x - 0.6, y - 0.8, x + 0.2, y - 1.4); };
  if (cape === 3) return g => { g.strokeStyle = '#4a2a14'; g.lineWidth = 1.6; ln(g, -6, -4.4, 6.4, 7.4); g.fillStyle = '#c8a050'; rr(g, -0.4, 1, 1.8, 1.8, 0.3); g.fill(); };
  if (cape === 4) return g => { g.strokeStyle = '#4a2a14'; g.lineWidth = 1.4; ln(g, -6.4, -4, 5.6, 7.6); };
  return null;
}
function s71Helm(arm) { // Kopfteil zur Walküren-Rüstung: Stirnreif mit Flügeln
  if (arm !== 5) return null;
  return (g, t) => {
    g.strokeStyle = OL; g.lineWidth = 1.8; g.beginPath(); g.ellipse(0.6, -20.6, 12.4, 3.4, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
    g.strokeStyle = S71GOLD; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#7ac8ff'; g.beginPath(); g.moveTo(0.6, -26); g.lineTo(1.8, -24.2); g.lineTo(0.6, -22.4); g.lineTo(-0.6, -24.2); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 0.5; g.stroke();
    const f = Math.sin(t * 3) * 0.06;
    g.save(); g.translate(-11.2, -21.4); g.rotate(-0.5 - f); s71Wing(g, -1, 0.8); g.restore();
    g.save(); g.translate(12.4, -21.4); g.rotate(0.5 + f); s71Wing(g, 1, 0.8); g.restore();
  };
}

const s71Chain = (a, b) => !a ? b : !b ? a : function () { a.apply(this, arguments); b.apply(this, arguments); };
{
  const _ext = svExtend;
  svExtend = function (V) {
    const E = _ext(V);
    const kc = V.korc | 0, rk = V.rock | 0, arm = V.arm | 0, cape = V.cape | 0;
    if (kc > 0) E.cor = SV71_COR[kc];
    if (rk) { E.skirt = s71Skirt(rk); E.legs = s71Legs(rk); if (rk === 1 || rk === 4 || rk === 3) E.noPetti = true; if (rk === 2) E.noPetti = true; }
    if (arm === 2) E.armU = (g, t) => s71Mail(g, t);
    E.body = s71Chain(E.body, s71Armor(arm));
    E.back = s71Chain(s71Back(cape), E.back); // Rückenteil hinter einem evtl. Kapuzenumhang
    E.front = s71Chain(E.front, s71Chain(s71Front(cape), s71ArmorFront(arm)));
    E.acc = s71Chain(E.acc, s71Helm(arm));
    return E;
  };
}
