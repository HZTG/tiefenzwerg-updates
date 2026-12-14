/* ===== Tiefenzwerg 7.5.1 – Mjölnir =====
   Thors Hammer aus dem Donner-Automaten (interner Schlüssel bleibt 'donnerkeil'):
   fliegt weit, springt von Gegner zu Gegner, kehrt auf demselben Weg zurück
   und trifft dabei jeden Gegner ein zweites Mal. Neues Aussehen: dunkler
   Schmiedestahl mit leuchtenden Runen, Lederwicklung und Bronzebeschlägen. */
{
  const MJ = 'donnerkeil';
  if (typeof WTYPES !== 'undefined' && WTYPES[MJ]) {
    const W = WTYPES[MJ];
    W.name = 'Mjölnir';
    W.desc = 'Fliegt weit, springt von Gegner zu Gegner und trifft jeden auf Hin- und Rückweg';
    W.pierce = true; W.mjol = true;
    if (typeof LEGEND_NAMES !== 'undefined') LEGEND_NAMES[MJ] = 'Mjölnir, der Zermalmer';
    if (typeof MYTHIC_NAMES !== 'undefined') MYTHIC_NAMES[MJ] = 'Mjölnir · Weltenzertrümmerer';

    /* ---------- Aussehen ---------- */
    const lg = (g, x1, y1, x2, y2, st) => { const gr = g.createLinearGradient(x1, y1, x2, y2); st.forEach((c, i) => gr.addColorStop(i / (st.length - 1), c)); return gr; };
    const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
    const BRZ = ['#f0c878', '#b07a32', '#5a3812'];
    // leuchtende Rune: weicher Schein + heller Kern
    const glowLine = (g, segs, w = 0.75) => {
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = 'rgba(80,190,255,.35)'; g.lineWidth = w * 3.2; for (const s of segs) { g.beginPath(); s.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = '#0c1a28'; g.lineWidth = w * 1.7; for (const s of segs) { g.beginPath(); s.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
      g.strokeStyle = '#bff0ff'; g.lineWidth = w; for (const s of segs) { g.beginPath(); s.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
      g.restore();
    };
    function mjDraw(g) {
      g.lineJoin = 'round'; g.lineCap = 'round';
      // Gewitterschein hinter dem Kopf
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75; g.drawImage(glowSpr('#6ac8ff'), -21, -33, 42, 42); g.restore();

      /* Griff – kurz, wie es die Sage erzählt */
      rr(g, -2.7, -6, 5.4, 19.5, 1.3); g.lineWidth = 1.2; fs(g, lg(g, -2.7, 0, 2.7, 0, ['#24140c', '#6e4428', '#3a2214', '#1c0f08']), OL);
      g.save(); rr(g, -2.7, -6, 5.4, 19.5, 1.3); g.clip();
      for (let y = -7; y < 15; y += 2.3) { // Lederwicklung
        g.strokeStyle = 'rgba(10,5,2,.85)'; g.lineWidth = 0.7; ln(g, -3, y, 3, y + 2.1);
        g.strokeStyle = 'rgba(220,170,120,.28)'; g.lineWidth = 0.45; ln(g, -3, y + 0.7, 3, y + 2.8);
      }
      g.restore();
      for (const y of [0.5, 7.5]) { // Bronzebänder
        rr(g, -3.3, y, 6.6, 1.8, 0.6); g.lineWidth = 0.7; fs(g, lg(g, 0, y, 0, y + 1.8, BRZ), OL);
        g.fillStyle = 'rgba(255,240,200,.7)'; g.fillRect(-2.6, y + 0.35, 5.2, 0.35);
      }
      // Knauf mit Runenstein
      poly(g, [[-3.6, 13.2], [3.6, 13.2], [2.8, 16.6], [0, 18.6], [-2.8, 16.6]]); g.lineWidth = 1; fs(g, lg(g, -3.6, 13, 3.6, 18, BRZ), OL);
      g.beginPath(); g.arc(0, 15.4, 1.35, 0, TAU); g.lineWidth = 0.6; fs(g, '#1a3a5a', OL);
      g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSpr('#7ad8ff'), -3.2, 12.2, 6.4, 6.4); g.restore();
      g.fillStyle = '#dff8ff'; g.beginPath(); g.arc(-0.4, 15, 0.45, 0, TAU); g.fill();
      // Kragen unter dem Kopf
      rr(g, -4.4, -7.6, 8.8, 2.8, 0.9); g.lineWidth = 0.9; fs(g, lg(g, 0, -7.6, 0, -4.8, BRZ), OL);
      g.fillStyle = OL; for (const x of [-2.6, 0, 2.6]) { g.beginPath(); g.arc(x, -6.2, 0.45, 0, TAU); g.fill(); }

      /* Kopf – geschmiedeter Block mit ausgestellten Schlagflächen */
      const HEAD = [[-13.6, -20.2], [-12.6, -21], [-10, -19], [10, -19], [12.6, -21], [13.6, -20.2], [13.6, -5.2], [12.6, -4.4], [10, -6.4], [-10, -6.4], [-12.6, -4.4], [-13.6, -5.2]];
      poly(g, HEAD); g.lineWidth = 1.5; fs(g, lg(g, 0, -21, 0, -4.4, ['#dfe6f0', '#8994a6', '#535c6c', '#323844', '#1c2029']), OL);
      g.save(); poly(g, HEAD); g.clip();
      // dunkle Mitte / Schmiedetextur
      g.fillStyle = 'rgba(20,24,32,.22)'; g.fillRect(-14, -13.4, 28, 7.2);
      for (const [x, y, w, a] of [[-8.5, -16.8, 3.2, 0.3], [6.1, -9.4, 2.6, 0.25], [-7.2, -9.0, 2.2, 0.2], [7.4, -15.6, 2.4, 0.3], [-5.6, -13, 1.6, 0.2], [5.4, -12.4, 1.8, 0.2]]) {
        g.strokeStyle = `rgba(235,245,255,${a + 0.15})`; g.lineWidth = 0.35; ln(g, x, y, x + w, y - w * 0.35); // Kratzer
      }
      for (const [x, y, r] of [[-11.5, -7.5, 1.6], [11.6, -7.2, 1.3], [-6.5, -7, 1.2], [8.4, -18, 1]]) { g.fillStyle = 'rgba(10,8,6,.28)'; g.beginPath(); g.ellipse(x, y, r * 1.5, r * 0.8, 0, 0, TAU); g.fill(); }
      g.restore();
      // Schlagflächen links/rechts
      for (const s of [-1, 1]) {
        poly(g, [[s * 10, -19], [s * 12.6, -21], [s * 13.6, -20.2], [s * 13.6, -5.2], [s * 12.6, -4.4], [s * 10, -6.4]]);
        g.lineWidth = 1; fs(g, lg(g, s * 10, 0, s * 13.6, 0, s < 0 ? ['#e8eef8', '#6a7484', '#3a404c'] : ['#3a404c', '#7a8494', '#cfd8e6']), OL);
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.5; ln(g, s * 12.9, -19.6, s * 12.9, -6);
        g.fillStyle = '#c8d0dc'; for (const y of [-17.4, -8.2]) { g.beginPath(); g.arc(s * 11.4, y, 0.75, 0, TAU); g.lineWidth = 0.4; fs(g, '#c8d0dc', OL); }
      }
      // Rillen mit Runenband auf den Seitenflächen
      for (const y of [-16.6, -8.8]) {
        g.strokeStyle = 'rgba(8,10,14,.8)'; g.lineWidth = 0.6; ln(g, -9.6, y, -4.8, y); ln(g, 4.8, y, 9.6, y);
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.4; ln(g, -9.6, y + 0.55, -4.8, y + 0.55); ln(g, 4.8, y + 0.55, 9.6, y + 0.55);
      }
      // Seitenrunen: Raidho (Reise) links, Gebo (Gabe) rechts
      glowLine(g, [[[-7.9, -10.6], [-7.9, -14.8]], [[-7.9, -14.8], [-6.3, -13.8], [-7.9, -12.8], [-6.2, -10.6]]], 0.55);
      glowLine(g, [[[5.8, -14.6], [8.6, -10.8]], [[8.6, -14.6], [5.8, -10.8]]], 0.55);
      // erhabene Mittelplatte mit Thurisaz – Thors Rune
      rr(g, -4.6, -19.6, 9.2, 13.8, 1.2); g.lineWidth = 1.1; fs(g, lg(g, -4.6, -19.6, 4.6, -5.8, ['#b8c2d2', '#5a6476', '#2a303c']), OL);
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 0.45; ln(g, -3.6, -18.9, 3.6, -18.9);
      g.strokeStyle = 'rgba(0,0,0,.45)'; ln(g, -3.6, -6.5, 3.6, -6.5);
      for (const [x, y] of [[-3.4, -18.3], [3.4, -18.3], [-3.4, -7.1], [3.4, -7.1]]) { g.beginPath(); g.arc(x, y, 0.62, 0, TAU); g.lineWidth = 0.35; fs(g, '#d8dee8', OL); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85; g.drawImage(glowSpr('#5ac0ff'), -6.5, -19, 13, 13); g.restore();
      glowLine(g, [[[-1.1, -16.8], [-1.1, -8.6]], [[-1.1, -15.2], [1.9, -12.7], [-1.1, -10.2]]], 0.85);
      // Oberkante glänzt
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.6; ln(g, -9.6, -18.4, -5, -18.4); ln(g, 5, -18.4, 9.6, -18.4);
      // kleine Entladungen an den Ecken
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(170,235,255,.95)'; g.lineWidth = 0.55;
      g.beginPath(); g.moveTo(13.4, -20.8); g.lineTo(15.4, -22.6); g.lineTo(14.6, -23.4); g.lineTo(16.8, -25.4); g.stroke();
      g.beginPath(); g.moveTo(-13.4, -4.8); g.lineTo(-15.6, -3.2); g.lineTo(-14.8, -2.2); g.lineTo(-17, -0.6); g.stroke();
      g.restore();
    }
    // Sprite-Cache: wird im Flug pro Bild mehrfach gezeichnet
    let SPR = null;
    const SC = 6, BX = 26, BY = 30;
    function mjSprite() {
      if (SPR) return SPR;
      SPR = document.createElement('canvas'); SPR.width = BX * 2 * SC; SPR.height = BY * 2 * SC;
      const x = SPR.getContext('2d'); x.scale(SC, SC); x.translate(BX, BY);
      try { mjDraw(x); } catch (e) { }
      return SPR;
    }
    if (typeof WF !== 'undefined') WF[MJ] = g => { g.drawImage(mjSprite(), -BX, -BY, BX * 2, BY * 2); };
    if (typeof W_BASE_CACHE !== 'undefined') for (const k in W_BASE_CACHE) if (k.startsWith(MJ + '|')) delete W_BASE_CACHE[k];
    if (typeof WI_SPRITE !== 'undefined' && WI_SPRITE && WI_SPRITE.clear) try { WI_SPRITE.clear(); } catch (e) { }

    /* ---------- Flug ---------- */
    const HOPS = 7, JUMP = 320;
    function mjStep(s, dt) {
      if (!s.mj) {
        s.mj = { ph: 0, out: 0.8, outT: 0, hops: 0, tgt: null, path: [], bt: 0, lx: p.x, ly: p.y, tr: [] };
        s.rico = 0; s.bounce = 0; s.pierce = true; s.life = 7;
      }
      const m = s.mj, spd = W.spd * 1.3;
      s.t += dt; s.life -= dt; s.spin += dt * 24;
      let dead = s.life <= 0;
      const back = () => { if (m.ph === 1) return; m.ph = 1; m.bt = 0; s.hit.clear(); m.tgt = null; };
      if (m.ph === 0) {
        m.out -= dt; m.outT += dt;
        if (m.tgt && (m.tgt.hp <= 0 || m.tgt.under || s.hit.has(m.tgt))) m.tgt = null;
        if (m.tgt) { const a = Math.atan2(m.tgt.y - s.y, m.tgt.x - s.x); s.vx = Math.cos(a) * spd; s.vy = Math.sin(a) * spd; }
        else { const v = Math.hypot(s.vx, s.vy) || 1; s.vx *= spd / v; s.vy *= spd / v; }
        if ((m.out <= 0 && !m.tgt) || m.outT > 2.6) back();
      } else {
        m.bt += dt;
        // zurück über die getroffenen Gegner, in umgekehrter Reihenfolge, dann in die Hand
        while (m.path.length) { const e = m.path[m.path.length - 1]; if (e.hp <= 0 || e.under || s.hit.has(e)) m.path.pop(); else break; }
        const tg = m.bt < 2.4 && m.path.length ? m.path[m.path.length - 1] : p;
        const a = Math.atan2(tg.y - s.y, tg.x - s.x), sp = spd * (tg === p ? 1.25 : 1.1);
        s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp;
        if (tg === p && Math.hypot(p.x - s.x, p.y - s.y) < 22) {
          dead = true;
          effects.push({ type: 'ring', x: p.x, y: p.y, r: 26, life: 0.22, max: 0.22, col: '160,230,255' });
          spark(p.x, p.y - 6, '#bfefff', 6, 130, 2, 0.25);
        }
        if (m.bt > 4) dead = true;
      }
      const px = s.x, py = s.y;
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (m.ph === 0 && !m.tgt && rockAt(s.x, s.y)) { s.x = px; s.y = py; spark(s.x, s.y, '#cfd6dc', 3, 100, 2, 0.2); back(); }
      m.tr.push(s.x, s.y); if (m.tr.length > 16) m.tr.splice(0, 2);
      if (!dead) for (const e of enemies) {
        if (e.hp <= 0 || e.under || e.spawnT > 0.3 || s.hit.has(e)) continue;
        if ((s.x - e.x) ** 2 + (s.y - e.y) ** 2 >= (e.r + s.r) ** 2) continue;
        s.hit.add(e);
        effects.push({ type: 'bolt', x1: m.lx, y1: m.ly, x2: e.x, y2: e.y, life: 0.16 });
        m.lx = e.x; m.ly = e.y;
        hitEnemy(e, s);
        if (m.ph === 0) {
          m.path.push(e); m.hops++;
          const n = m.hops < HOPS ? nearestTarget(e.x, e.y, s.hit, JUMP) : null;
          m.tgt = n;
          if (n) m.out = Math.max(m.out, Math.hypot(n.x - s.x, n.y - s.y) / spd + 0.15);
          else m.out = Math.max(m.out, 0.22);
        }
      }
      return !dead;
    }
    const _us = updateShots;
    updateShots = function (dt) {
      let mine = null;
      for (let i = pshots.length - 1; i >= 0; i--) { const s = pshots[i]; if (s && s.kind === MJ && !s.bomb) { (mine || (mine = [])).push(s); pshots.splice(i, 1); } }
      const r = _us.apply(this, arguments);
      if (mine) for (let i = mine.length - 1; i >= 0; i--) { const s = mine[i]; let ok = false; try { ok = mjStep(s, dt); } catch (e) { ok = false; } if (ok) pshots.push(s); }
      return r;
    };

    /* ---------- Flug-Optik: Blitzspur + Knistern ---------- */
    const _ds = drawShot;
    drawShot = function (s) {
      if (s && s.kind === MJ && s.mj) {
        const m = s.mj, tr = m.tr;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        if (tr.length >= 4 && GFX.quality) {
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          for (const [w, c] of [[6, 'rgba(70,170,255,.22)'], [2.2, 'rgba(190,240,255,.8)']]) {
            ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
            for (let i = 0; i < tr.length; i += 2) { const j = (i % 4 ? 3 : -3) * (w > 3 ? 0.4 : 1); i ? ctx.lineTo(tr[i] + j, tr[i + 1] - j) : ctx.moveTo(tr[i], tr[i + 1]); }
            ctx.lineTo(s.x, s.y); ctx.stroke();
          }
        }
        ctx.drawImage(glowSpr('#6ac8ff'), s.x - 30, s.y - 30, 60, 60);
        if (GFX.quality) {
          ctx.strokeStyle = 'rgba(200,245,255,.9)'; ctx.lineWidth = 1.2;
          const k = Math.floor(s.t * 24);
          for (let i = 0; i < 2; i++) {
            const a = Math.sin(k * 3.7 + i * 2.1) * Math.PI, r1 = 10, r2 = 22 + (k + i) % 3 * 3;
            ctx.beginPath(); ctx.moveTo(s.x + Math.cos(a) * r1, s.y + Math.sin(a) * r1);
            ctx.lineTo(s.x + Math.cos(a + 0.35) * (r1 + r2) / 2, s.y + Math.sin(a + 0.35) * (r1 + r2) / 2);
            ctx.lineTo(s.x + Math.cos(a - 0.1) * r2, s.y + Math.sin(a - 0.1) * r2); ctx.stroke();
          }
        }
        ctx.restore();
        ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1.35, 1.35); ctx.translate(-s.x, -s.y);
        try { return _ds.apply(this, arguments); } finally { ctx.restore(); }
      }
      return _ds.apply(this, arguments);
    };
  }
}
