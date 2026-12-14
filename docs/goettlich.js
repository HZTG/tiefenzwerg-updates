/* ===== Tiefenzwerg 7.5.3 – Göttliche Seltenheit: Ratatöskr =====
   Eigene Seltenheit „Göttlich“ in Yggdrasil-Türkis, stärkerer Eichelhagel
   (siehe ratatoskr.js) und neue Fähigkeit „Yggdrasils Zorn“. */
const DIV_RAR = { name: 'Göttlich', col: '#4ff0e4', col2: '#a8f8ff', rgb: '79,240,228' };
{
  if (typeof PETS !== 'undefined' && PETS.ratatoskr) {
    const P = PETS.ratatoskr;
    P.div = true;
    P.desc = 'Der göttliche Bote von Yggdrasil. Wirft mit Eicheln, ruft die Wurzeln des Weltenbaums herbei und weiß immer den neuesten Klatsch.';
  }
  if (typeof PET_AB !== 'undefined') PET_AB.ratatoskr = { n: 'Göttlicher Bote', ic: '{star}',
    d: '<b>Eichelhagel:</b> alle 1,5&nbsp;s eine Eichel (80&nbsp;% Angriff) · jede 3. ist golden (120&nbsp;%) und springt auf 5 Gegner<br><b>Yggdrasils Zorn:</b> alle 10&nbsp;s brechen Wurzeln unter der größten Gegnergruppe hervor (180&nbsp;% Angriff, verlangsamt stark) und heilen dich um 6&nbsp;%' };

  /* Karte in der Garderobe: türkis statt mythisch-rot */
  if (typeof petCard === 'function') {
    const _pc = petCard;
    petCard = function (id) {
      let h = _pc.apply(this, arguments);
      const P = PETS[id]; if (!P || !P.div) return h;
      const R4 = RARITY[P.rar];
      h = h.split(R4.col).join(DIV_RAR.col).split('>' + R4.name + '<').join('>' + DIV_RAR.name + '<');
      return h.replace('class="ocard petCard r' + P.rar, 'class="ocard petCard rDiv r' + P.rar);
    };
  }

  /* Göttlicher Schein um Ratatöskr – im Kampf und in der Garderobe */
  if (typeof petDrawAt === 'function') {
    const _pd = petDrawAt;
    petDrawAt = function (g, id, x, y, sc, face, t) {
      if (id === 'ratatoskr' && !(typeof PET_SHOW !== 'undefined' && PET_SHOW)) {
        const tt = t || time;
        g.save(); g.translate(x, y); g.scale(sc, sc); g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.55 + Math.sin(tt * 3) * 0.15; g.drawImage(glowSpr(DIV_RAR.col), -20, -34, 40, 40);
        g.globalAlpha = 1;
        for (let i = 0; i < 4; i++) { // kreisende Lichtblätter
          const a = tt * 1.8 + i * TAU / 4, rx = Math.cos(a) * 14, ry = -14 + Math.sin(a) * 5, k = 0.5 + Math.sin(tt * 4 + i) * 0.5;
          g.fillStyle = `rgba(${DIV_RAR.rgb},${0.45 + k * 0.5})`; g.beginPath(); g.ellipse(rx, ry, 1.9, 0.9, a, 0, TAU); g.fill();
        }
        g.restore();
      }
      return _pd.apply(this, arguments);
    };
  }

  /* Yggdrasils Zorn */
  const YG = { t: 4, fx: [] };
  const ygCluster = () => {
    let best = null, bn = 0;
    for (const a of enemies) {
      if (!(a.hp > 0) || a.dead || a.under || Math.hypot(a.x - p.x, a.y - p.y) > 430) continue;
      let n = 0; for (const b of enemies) if (b.hp > 0 && !b.dead && !b.under && Math.hypot(a.x - b.x, a.y - b.y) < 110) n++;
      if (n > bn) { bn = n; best = a; }
    }
    return best;
  };
  const _sr = startRun; startRun = function () { YG.t = 4; YG.fx = []; return _sr.apply(this, arguments); };
  const _up = update;
  update = function (dt) {
    const r = _up.apply(this, arguments);
    try {
      if (!(dt > 0) || typeof ratRunOk !== 'function' || !ratRunOk()) return r;
      for (let i = YG.fx.length - 1; i >= 0; i--) { YG.fx[i].t += dt; if (YG.fx[i].t > 1) YG.fx.splice(i, 1); }
      if (typeof petAb !== 'function' || petAb() !== 'ratatoskr') return r;
      YG.t -= dt;
      if (YG.t > 0) return r;
      const c = ygCluster();
      if (!c) { YG.t = 0.5; return r; }
      YG.t = 10;
      const x = c.x, y = c.y, D = p.atk * 1.8;
      if (Number.isFinite(D)) for (const o of enemies) if (o.hp > 0 && !o.dead && !o.under && Math.hypot(o.x - x, o.y - y) < 110 + (o.r || 0)) {
        damageEnemy(o, D, false, true); o.slow = Math.max(o.slow || 0, 2.5);
      }
      const heal = Math.round(p.maxHp * 0.06);
      if (p.hp > 0 && heal > 0) { p.hp = Math.min(p.maxHp, p.hp + heal); addText(p.x, p.y - 52, `+${heal}`, '#7affc0', true); }
      YG.fx.push({ x, y, t: 0, seed: Math.random() * 10 });
      addText(x, y - 60, 'Yggdrasils Zorn!', DIV_RAR.col2, true);
      shake = Math.max(shake, 4);
      spark(x, y, DIV_RAR.col, 18, 230, 3.5, 0.6);
      if (typeof sfx === 'function') sfx('boom');
    } catch (err) { }
    return r;
  };
  const _rd = runeDraw;
  runeDraw = function () {
    _rd();
    if (!YG.fx.length || state !== 'play') return;
    for (const f of YG.fx) {
      const k = f.t, grow = Math.min(1, k / 0.25), fade = k > 0.65 ? 1 - (k - 0.65) / 0.35 : 1;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      // Bodenring
      const rr_ = 30 + k * 90; ctx.strokeStyle = `rgba(${DIV_RAR.rgb},${(1 - k) * 0.9})`; ctx.lineWidth = 4 * (1 - k) + 1;
      ctx.beginPath(); ctx.ellipse(f.x, f.y + 6, rr_, rr_ * 0.42, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = fade; ctx.drawImage(glowSpr(DIV_RAR.col), f.x - 80, f.y - 60, 160, 120);
      ctx.restore();
      // Wurzeln brechen aus dem Boden
      ctx.save(); ctx.globalAlpha = fade; ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = f.seed + i * TAU / 8 + Math.sin(f.seed * 3 + i) * 0.25, L = (34 + ((i * 37 + f.seed * 10) % 30)) * grow;
        const x0 = f.x + Math.cos(a) * 10, y0 = f.y + 6 + Math.sin(a) * 4, x1 = f.x + Math.cos(a) * L, y1 = f.y + 6 + Math.sin(a) * L * 0.42;
        const tipY = y1 - 22 * grow - (i % 3) * 6, bx = (x0 + x1) / 2 + Math.cos(a + 1.4) * 8;
        for (const [w, c] of [[7, '#0e2a2a'], [4.6, '#2a5a52'], [1.8, DIV_RAR.col2]]) {
          ctx.strokeStyle = c; ctx.lineWidth = w * (0.6 + 0.4 * grow);
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(bx, (y0 + y1) / 2, x1, y1); ctx.quadraticCurveTo(x1 + Math.cos(a) * 3, (y1 + tipY) / 2, x1 + Math.cos(a) * 5, tipY); ctx.stroke();
        }
      }
      ctx.restore();
      // aufsteigende Lichtfunken
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 10; i++) { const q = (k * 1.4 + i * 0.13) % 1, x = f.x + Math.sin(i * 2.7 + f.seed) * 50 * (1 - q * 0.5), y = f.y - q * 70;
        ctx.fillStyle = `rgba(${DIV_RAR.rgb},${(1 - q) * fade})`; ctx.beginPath(); ctx.arc(x, y, 2.2 - q * 1.2, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  };
}
/* Freischalt-Feier: „GÖTTLICH!“ in Türkis statt „MYTHISCH!“ */
if (typeof blessShow === 'function') {
  const _bs = blessShow;
  blessShow = function (E) {
    const div = E && E.kind === 'pet' && typeof PETS !== 'undefined' && PETS[E.id] && PETS[E.id].div;
    if (!div) return _bs.apply(this, arguments);
    const had = RARITY[5]; RARITY[5] = { name: DIV_RAR.name, col: DIV_RAR.col, metal: DIV_RAR.col2, mult: 2.3, crit: 0.15, sell: 0 };
    const rar0 = E.rar; E.rar = 5;
    let r;
    try { r = _bs.apply(this, arguments); } finally { if (had) RARITY[5] = had; else RARITY.length = 5; E.rar = rar0; }
    try { const ov = [...document.querySelectorAll('.blessOv')].pop(); const b = ov && ov.querySelector('.blessTxt b'); if (b) { b.textContent = 'GÖTTLICH!'; b.style.color = DIV_RAR.col; } if (ov) ov.classList.add('rDiv'); } catch (e) { }
    return r;
  };
}
