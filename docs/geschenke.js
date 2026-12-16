'use strict';
/* ===== Tiefenzwerg 7.7 – Geschenke =====
   Im Cheat-Menü (Reiter „Geschenke“) packt der Admin ein Paket und schickt es an einen Spieler aus der
   Rangliste (oder an alle). Beim Spieler bricht beim nächsten Start eine Geode oder Geschenkkiste auf,
   zeigt alles an, und Ratatöskr entschuldigt sich auf seine Art. Server: geschenke.sql (Supabase).
   Ein Paket ist eine Liste von Einträgen:
     { k:'cur', id:'gold'|'gems'|'parts'|'runes'|'slotCoins', n }   { k:'chest', id, n }
     { k:'weapon', type, rar, elem? , n }   { k:'outfit', id }   { k:'cosm', id }   { k:'pet', id }   { k:'shard', id, n } */

const GIFT_CUR = {
  gold: { name: 'Gold', ic: '{gold}', max: 1e9 }, gems: { name: 'Juwelen', ic: '{gem}', max: 1e7 },
  parts: { name: 'Waffenteile', ic: '{parts}', max: 1e7 }, runes: { name: 'Runensteine', ic: '{rune}', max: 1e6 },
  slotCoins: { name: 'Glücksmünzen', ic: '{lcoin}', max: 1e4 },
};
function giftChestIds() { return [0, 1, 2, 3, 6, 7].concat(CHAPTERS.map((_, i) => 11 + i)); }

/* Ein Eintrag gültig? (gilt für Senden und Empfangen) – gibt einen bereinigten Eintrag oder null zurück */
function giftClean(it) {
  if (!it || typeof it !== 'object') return null;
  const n = v => Math.max(1, Math.floor(+v || 1));
  try {
    if (it.k === 'cur' && GIFT_CUR[it.id]) return { k: 'cur', id: it.id, n: Math.min(GIFT_CUR[it.id].max, n(it.n)) };
    if (it.k === 'chest' && validChest(+it.id)) return { k: 'chest', id: +it.id, n: Math.min(9999, n(it.n)) };
    if (it.k === 'weapon' && WTYPES[it.type] && RARITY[+it.rar]) { const o = { k: 'weapon', type: it.type, rar: +it.rar | 0, n: Math.min(500, n(it.n)) }; if (it.elem && ELEM[it.elem]) o.elem = it.elem; return o; }
    if (it.k === 'outfit' && OUTFIT[it.id]) return { k: 'outfit', id: it.id };
    if (it.k === 'cosm' && typeof COSM !== 'undefined' && COSM[it.id]) return { k: 'cosm', id: it.id };
    if (it.k === 'pet' && typeof PETS !== 'undefined' && PETS[it.id]) return { k: 'pet', id: it.id };
    if (it.k === 'shard' && typeof BW !== 'undefined' && BW[it.id]) return { k: 'shard', id: it.id, n: Math.min(9999, n(it.n)) };
  } catch (e) { /* ignore */ }
  return null;
}
function giftLabel(it) {
  const x = it.n > 1 ? `${fmt(it.n)}× ` : '';
  if (it.k === 'cur') return `${GIFT_CUR[it.id].ic} ${fmt(it.n)} ${GIFT_CUR[it.id].name}`;
  if (it.k === 'chest') return `{chest} ${x}${chestDef(it.id).name}`;
  if (it.k === 'weapon') return `{blade} ${x}${RARITY[it.rar].name} ${WTYPES[it.type].name}${it.elem ? ' (' + ELEM[it.elem].name + ')' : ''}`;
  if (it.k === 'outfit') return `{helmet} Outfit: ${OUTFIT[it.id].name}`;
  if (it.k === 'cosm') return `{star} Kosmetik: ${COSM[it.id].name || it.id}`;
  if (it.k === 'pet') return `{heart} Begleiter: ${PETS[it.id].name}`;
  if (it.k === 'shard') return `{bshard} ${x}Boss-Splitter: ${WTYPES[it.id] ? WTYPES[it.id].name : it.id}`;
  return '?';
}
function giftIcon(it, s = 56) {
  if (it.k === 'weapon') return weaponCanvas({ type: it.type, rar: it.rar, elem: it.elem }, s);
  if (it.k === 'chest') return chestCanvas(it.id, s, Math.round(s * 0.8));
  if (it.k === 'outfit') return `<canvas class="ocv" width="${s}" height="${s}" data-o="${it.id}"></canvas>`;
  if (it.k === 'shard') return weaponCanvas({ type: it.id, rar: BW[it.id].rar }, s);
  const ic = it.k === 'cur' ? GIFT_CUR[it.id].ic : it.k === 'pet' ? '{heart}' : '{star}';
  return `<span class="gfIc">${ic}</span>`;
}
function giftApply(items) {
  let n = 0;
  for (const raw of items || []) {
    const it = giftClean(raw); if (!it) continue; n++;
    if (it.k === 'cur') save[it.id] = (save[it.id] || 0) + it.n;
    else if (it.k === 'chest') for (let i = 0; i < it.n; i++) save.pending.push(it.id);
    else if (it.k === 'weapon') for (let i = 0; i < it.n; i++) { const w = { uid: save.nextUid++, type: it.type, rar: it.rar, lvl: 1, gift: true }; if (it.elem) w.elem = it.elem; else if (WTYPES[it.type].elem) w.elem = WTYPES[it.type].elem; save.inv.push(w); if (save.slotSeen && WTYPES[it.type].slot) save.slotSeen[it.type] = true; }
    else if (it.k === 'outfit') { if (!save.outfits.includes(it.id)) save.outfits.push(it.id); }
    else if (it.k === 'cosm') { save.cosm = save.cosm || []; if (!save.cosm.includes(it.id)) save.cosm.push(it.id); }
    else if (it.k === 'pet') { if (!save.pets.includes(it.id)) save.pets.push(it.id); } // ohne Freischalt-Show, die kommt hier im Paket
    else if (it.k === 'shard') { save.bshards = save.bshards || {}; save.bshards[it.id] = (save.bshards[it.id] || 0) + it.n; }
  }
  persist(); try { if (typeof p !== 'undefined' && p) recalc(); updateMenu(); } catch (e) { /* ignore */ }
  return n;
}

/* ---------- Empfangen ---------- */
const GIFT = { queue: [], busy: false, last: 0 };
const RAT_SORRY = [
  'Äh … tut mir leid! Ich hab im Weltenbaum an einem Kabel genagt. Dafür hab ich dir das hier mitgebracht.',
  'Entschuldige die Verspätung! Ich hab mich zwischen Wurzel und Krone dreimal verlaufen.',
  'Ich hab Nidhöggr erzählt, das Paket sei für ihn. Er war nicht begeistert. Es ist für dich!',
  'Psst, nicht dem Adler verraten: Das hier hab ich extra für dich aus der Götterkammer geschmuggelt.',
  'Sorry, dass da mal was nicht so lief. Ich hab mich persönlich bei allen Göttern beschwert. Hier, für dich!',
  'Die Eicheln hab ich unterwegs aufgefuttert. Den Rest hab ich dir aber ehrlich gebracht!',
  'Mein Fehler, mein Fehler! Ich hab die Runen falsch herum aufgehängt. Hier, als Wiedergutmachung.',
  'Ein Zwerg hat mir das in die Pfoten gedrückt und gesagt: „Bring das dem Besten!“ Also, bitte schön.',
];
async function giftCheck(force) {
  if (GIFT.busy || (!force && Date.now() - GIFT.last < 150e3)) return;
  if (typeof rlCfg !== 'function' || !rlCfg() || !save.rl || !save.rl.id || !save.rl.secret) return;
  GIFT.busy = true; GIFT.last = Date.now();
  try {
    const r = await rlRpc('tz_gift_claim', { p_id: save.rl.id, p_secret: save.rl.secret });
    if (r && r.ok && Array.isArray(r.gifts)) for (const g of r.gifts) {
      const items = (g.items || []).map(giftClean).filter(Boolean); if (!items.length) continue;
      giftApply(items); // sofort gutschreiben – die Animation ist nur die Show
      GIFT.queue.push({ items, wrap: g.wrap === 'box' ? 'box' : 'geode', msg: String(g.msg || '').slice(0, 240) });
    }
  } catch (e) { /* offline o. Ä. – später wieder */ }
  GIFT.busy = false; giftShowNext();
}
function giftShowNext() {
  if (!GIFT.queue.length || state !== 'menu' || !$('panel').classList.contains('hidden') || !$('cheat').classList.contains('hidden')) return;
  giftShow(GIFT.queue.shift());
}
setInterval(() => { if (state === 'menu') { giftShowNext(); giftCheck(false); } }, 20e3);
setTimeout(() => giftCheck(true), 5000);

/* Öffnen-Show: Geode bzw. Geschenkkiste wackelt, bekommt Risse und bricht auf (Antippen beschleunigt) */
function giftShow(G, preview) {
  const box = G.wrap === 'box';
  showPanel(box ? '{gift} Ein Geschenk für dich!' : '{gem} Eine Geode für dich!', `
    <div class="gfStage"><canvas id="gfCv" width="320" height="260"></canvas><div class="gfTap small" id="gfTap">Antippen zum Öffnen</div></div>
    <div id="gfAfter" class="gfAfter hidden">
      <div class="gfList">${G.items.map((it, i) => `<div class="gfItem" style="animation-delay:${0.15 + i * 0.12}s">${giftIcon(it)}<span>${giftLabel(it)}</span></div>`).join('')}</div>
      <div class="gfRat"><canvas id="gfRatCv" width="84" height="84"></canvas><div class="gfBubble">${G.msg ? `<b>${G.msg.replace(/</g, '&lt;')}</b><br>` : ''}${pick(RAT_SORRY)}${preview ? '<br><span class="small">(Vorschau – nichts gutgeschrieben)</span>' : ''}</div></div>
    </div>`, [{ label: '{check} Einsammeln', cls: 'green', fn: () => { G.done = true; hidePanel(); renderPage(); setTimeout(giftShowNext, 400); } }]);
  $('panel').querySelector('.box').classList.add('gfBox');
  const btn = $('panelBtns').querySelector('button'); btn.style.visibility = 'hidden';
  const cv = $('gfCv'), g = cv.getContext('2d'), W2 = cv.width, H2 = cv.height;
  const seed = Math.random() * 1000, R0 = 70, cracks = [], shards = [], sparks = [];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + Math.sin(seed + i) * 0.3; const pts = [[0, 0]]; let r = 0, aa = a; while (r < R0) { r += 10 + Math.random() * 10; aa += (Math.random() - 0.5) * 0.6; pts.push([Math.cos(aa) * r, Math.sin(aa) * r]); } cracks.push(pts); }
  let t = 0, last = performance.now(), boom = -1, speed = 1;
  const S = { open: false };
  cv.onclick = () => { speed = 2.6; sfx('hit'); };
  const ratCv = () => { const c = $('gfRatCv'); if (!c) return; const rg = c.getContext('2d'); rg.clearRect(0, 0, 84, 84); if (typeof ratDraw === 'function') ratDraw(rg, 42, 62, 1.1, t, 1, {}); };
  function frame(now) {
    if (G.done || !document.body.contains(cv)) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt * (boom < 0 ? speed : 1);
    g.clearRect(0, 0, W2, H2);
    const cx = W2 / 2, cy = H2 / 2 + 10, k = Math.min(1, t / 2.4); // 0..1 bis zum Aufbrechen
    // Lichtstrahlen hinten
    g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'lighter';
    const rays = boom >= 0 ? 1 : k * 0.6;
    for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.fillStyle = box ? `rgba(255,210,120,${0.08 * rays})` : `rgba(190,140,255,${0.08 * rays})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-18, -220); g.lineTo(18, -220); g.fill(); }
    g.drawImage(glowSpr(box ? '#ffcf6b' : '#b78cff'), -120 * (0.6 + rays), -120 * (0.6 + rays), 240 * (0.6 + rays), 240 * (0.6 + rays));
    g.restore();
    if (boom < 0) {
      const sh = k > 0.35 ? Math.sin(t * 40) * 3 * k : 0;
      g.save(); g.translate(cx + sh, cy);
      if (box) drawGiftBox(g, k, t); else drawGeode(g, k, seed);
      // Risse
      g.strokeStyle = box ? 'rgba(255,240,190,.95)' : 'rgba(235,210,255,.95)'; g.lineWidth = 2; g.shadowBlur = 0;
      const vis = Math.max(0, (k - 0.3) / 0.7);
      if (!box) for (const c of cracks) { const n = Math.floor(c.length * vis); if (n < 2) continue; g.beginPath(); g.moveTo(c[0][0], c[0][1]); for (let i = 1; i < n; i++) g.lineTo(c[i][0], c[i][1]); g.stroke(); }
      g.restore();
      if (Math.random() < k * 0.5) sparks.push({ x: cx + (Math.random() - 0.5) * 120, y: cy + (Math.random() - 0.5) * 110, vx: 0, vy: -30, l: 0.6 });
      if (k >= 1) { boom = t; sfx('boom'); sfx('loot');
        for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, s = 120 + Math.random() * 260; shards.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 12, s: 6 + Math.random() * 12, l: 1.6 }); }
        for (let i = 0; i < 50; i++) { const a = Math.random() * TAU, s = 60 + Math.random() * 300; sparks.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 0.9 + Math.random() * 0.6 }); }
        setTimeout(() => { const a = $('gfAfter'), tp = $('gfTap'); if (a) { a.classList.remove('hidden'); paintCanvases(a); } if (tp) tp.remove(); const st = cv.closest('.gfStage'); if (st) st.classList.add('done'); btn.style.visibility = ''; }, 450);
      }
    } else { // aufgebrochen: Kern leuchtet
      const e = Math.min(1, (t - boom) / 0.5);
      g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - e * 0.5;
      g.drawImage(glowSpr('#ffffff'), -90, -90, 180, 180); g.restore();
    }
    for (let i = shards.length - 1; i >= 0; i--) { const s = shards[i]; s.vy += 500 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; s.l -= dt; if (s.l <= 0) { shards.splice(i, 1); continue; }
      g.save(); g.translate(s.x, s.y); g.rotate(s.r); g.globalAlpha = Math.min(1, s.l);
      if (box) { g.fillStyle = Math.random() < 0.5 ? '#e0443a' : '#ffd34d'; g.fillRect(-s.s / 2, -s.s / 4, s.s, s.s / 2); }
      else { g.fillStyle = '#6b5a72'; g.beginPath(); g.moveTo(-s.s / 2, s.s / 3); g.lineTo(0, -s.s / 2); g.lineTo(s.s / 2, s.s / 3); g.closePath(); g.fill(); g.fillStyle = '#c9a8ff'; g.beginPath(); g.moveTo(-s.s / 4, s.s / 4); g.lineTo(0, -s.s / 4); g.lineTo(s.s / 4, s.s / 4); g.fill(); }
      g.restore(); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.97; s.vy *= 0.97; s.l -= dt; if (s.l <= 0) { sparks.splice(i, 1); continue; }
      g.globalAlpha = Math.min(1, s.l); g.drawImage(glowSpr(box ? '#ffe08a' : '#d8b8ff'), s.x - 8, s.y - 8, 16, 16); }
    g.restore();
    ratCv();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function drawGeode(g, k, seed) {
  const R = 70; g.save();
  g.fillStyle = '#4a3f45'; g.strokeStyle = '#1a1014'; g.lineWidth = 4; g.beginPath();
  for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, r = R * (0.88 + 0.12 * Math.sin(seed + i * 2.3)); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.92) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.92); }
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(-20, -26, 30, 16, -0.5, 0, TAU); g.fill();
  g.fillStyle = '#3a3036'; for (let i = 0; i < 9; i++) { const a = seed + i * 1.7, r = R * 0.6 * ((i * 37) % 10) / 10; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 4 + (i % 3) * 2, 0, TAU); g.fill(); }
  if (k > 0.3) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (k - 0.3) * 0.9; g.drawImage(glowSpr('#b78cff'), -R, -R, R * 2, R * 2); }
  g.restore();
}
function drawGiftBox(g, k, t) {
  const lift = k > 0.6 ? Math.sin(t * 30) * 3 * (k - 0.6) : 0;
  g.save(); g.lineWidth = 4; g.strokeStyle = '#3a0e10';
  g.fillStyle = '#c8322c'; rr(g, -62, -30, 124, 92, 10); g.fill(); g.stroke();
  g.fillStyle = '#ffd34d'; g.fillRect(-12, -30, 24, 92); g.strokeRect(-12, -30, 24, 92);
  g.translate(0, -34 - lift);
  g.fillStyle = '#e0443a'; rr(g, -70, -20, 140, 26, 8); g.fill(); g.stroke();
  g.fillStyle = '#ffd34d'; g.fillRect(-12, -20, 24, 26); g.strokeRect(-12, -20, 24, 26);
  for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.beginPath(); g.moveTo(0, -20); g.bezierCurveTo(30, -60, 52, -20, 0, -20); g.fill(); g.stroke(); g.restore(); }
  g.restore();
}

/* ---------- Senden (Cheat-Menü, Reiter „Geschenke“) ---------- */
const GS = { pack: [], to: null, wrap: 'box', msg: '', players: [] };
function gsPw() { const el = $('gs_pw'); return (el && el.value) || localStorage.getItem('tz_admin_pw') || ''; }
function gsErr(e) { return e === 'pw' ? 'Passwort falsch (nach 5 Fehlversuchen 10 Min. gesperrt)' : e === 'noplayer' ? 'Spieler nicht gefunden' : e === 'items' ? 'Paket ist leer oder zu groß' : e === 'nocfg' ? 'Keine Verbindung zur Rangliste' : /HTTP 404/.test(e) ? 'geschenke.sql ist noch nicht in Supabase eingespielt' : String(e); }
function gsAddForm() {
  const kind = $('gs_kind') ? $('gs_kind').value : 'cur';
  const sel = (id, opts) => `<select id="${id}">${opts}</select>`;
  const nIn = (v = 1) => `<input type="number" id="gs_n" value="${v}" min="1" step="1">`;
  if (kind === 'cur') return sel('gs_id', Object.entries(GIFT_CUR).map(([k, c]) => `<option value="${k}">${c.name}</option>`).join('')) + nIn(1000);
  if (kind === 'chest') return sel('gs_id', giftChestIds().map(id => `<option value="${id}">${chestDef(id).name}</option>`).join('')) + nIn(1);
  if (kind === 'weapon') return sel('gs_wt', Object.entries(WTYPES).sort((a, b) => a[1].name.localeCompare(b[1].name)).map(([k, w]) => `<option value="${k}">${w.name}</option>`).join(''))
    + sel('gs_wr', RARITY.map((r, i) => `<option value="${i}" ${i === 3 ? 'selected' : ''}>${r.name}</option>`).join(''))
    + sel('gs_we', `<option value="">kein Element</option>` + Object.entries(ELEM).map(([k, e]) => `<option value="${k}">${e.name}</option>`).join('')) + nIn(1);
  if (kind === 'outfit') return sel('gs_id', OUTFITS.slice().sort((a, b) => b.rar - a.rar || a.name.localeCompare(b.name)).map(o => `<option value="${o.id}">${RARITY[Math.min(4, o.rar)].name} · ${o.name}</option>`).join(''));
  if (kind === 'cosm') return sel('gs_id', Object.entries(COSM).sort((a, b) => String(a[1].name).localeCompare(String(b[1].name))).map(([k, c]) => `<option value="${k}">${c.name || k}</option>`).join(''));
  if (kind === 'pet') return sel('gs_id', Object.entries(PETS).map(([k, c]) => `<option value="${k}">${c.name}</option>`).join(''));
  if (kind === 'shard') return sel('gs_id', BW_KEYS.map(k => `<option value="${k}">${WTYPES[k].name}</option>`).join('')) + nIn(5);
  return '';
}
function gsHtml() {
  const remember = !!localStorage.getItem('tz_admin_pw');
  return `<div class="hint small">Pack ein Paket und schick es einem Spieler aus der Rangliste. Beim Spieler bricht beim nächsten Start eine Geode oder Geschenkkiste auf, dazu entschuldigt sich Ratatöskr.</div>
  <div class="row"><span class="grow">{lock} Admin-Passwort</span><input type="password" id="gs_pw" value="${remember ? localStorage.getItem('tz_admin_pw').replace(/"/g, '&quot;') : ''}" autocomplete="off"></div>
  <div class="row"><span class="grow small">Auf diesem Gerät merken</span><input type="checkbox" id="gs_rem" ${remember ? 'checked' : ''}></div>
  <div class="sec2">1 · Empfänger</div>
  <div class="row"><input id="gs_q" placeholder="Name suchen …" style="flex:1;max-width:none"><button class="btn blue mini" id="gs_find">Suchen</button></div>
  <div class="btnrow"><button class="btn ${GS.to === 'all' ? 'gold' : ''}" id="gs_all" style="width:100%">{crown} Geschenk an ALLE Spieler</button></div>
  <div id="gs_players" class="gsPlayers"></div>
  <div class="small center" id="gs_toTxt">${GS.to ? (GS.to === 'all' ? '<b>An alle Spieler</b>' : `An: <b>${GS.to.name}</b>`) : 'Noch kein Empfänger gewählt'}</div>
  <div class="sec2">2 · Paket packen</div>
  <div class="row gsAdd"><select id="gs_kind">
    <option value="cur">Währung</option><option value="chest">Truhe</option><option value="weapon">Waffe</option>
    <option value="outfit">Outfit</option><option value="cosm">Kosmetik</option><option value="pet">Begleiter</option><option value="shard">Boss-Splitter</option></select>
    <span id="gs_form" class="gsForm">${gsAddForm()}</span><button class="btn green mini" id="gs_add">+ Ins Paket</button></div>
  <div id="gs_pack" class="gsPack"></div>
  <div class="sec2">3 · Verpacken & verschicken</div>
  <div class="row"><span class="grow">Verpackung</span><select id="gs_wrap"><option value="box" ${GS.wrap === 'box' ? 'selected' : ''}>Geschenkkiste</option><option value="geode" ${GS.wrap === 'geode' ? 'selected' : ''}>Geode</option></select></div>
  <textarea id="gs_msg" class="io" maxlength="240" placeholder="Nachricht (optional), z. B. „Sorry für den Bug gestern!“">${GS.msg.replace(/</g, '&lt;')}</textarea>
  <div class="btnrow"><button class="btn" id="gs_prev">{star} Vorschau</button><button class="btn gold" id="gs_send">{gift} Paket verschicken</button></div>
  <div class="small center" id="gs_out"></div>
  <div class="sec2">Zuletzt verschickt</div><div id="gs_hist" class="small"><button class="btn mini" id="gs_loadHist">Anzeigen</button></div>`;
}
function gsRenderPack() {
  const el = $('gs_pack'); if (!el) return;
  el.innerHTML = GS.pack.length ? GS.pack.map((it, i) => `<div class="gsIt">${giftIcon(it, 36)}<span class="grow">${giftLabel(it)}</span><button class="btn mini red" data-gsdel="${i}">✕</button></div>`).join('')
    : '<div class="small center">Das Paket ist noch leer.</div>';
  paintCanvases(el);
  el.querySelectorAll('[data-gsdel]').forEach(b => b.onclick = () => { GS.pack.splice(+b.dataset.gsdel, 1); gsRenderPack(); });
}
function gsRenderPlayers() {
  const el = $('gs_players'); if (!el) return;
  const ab = $('gs_all'); if (ab) ab.classList.toggle('gold', GS.to === 'all');
  el.innerHTML = GS.players.map((pl, i) =>
    `<button class="btn mini ${GS.to && GS.to.id === pl.id ? 'gold' : ''}" data-gsto="${i}">${pl.name.replace(/</g, '&lt;')}<small> · L${pl.ch}${pl.ver ? ' · ' + pl.ver : ''}</small></button>`).join('');
  el.querySelectorAll('[data-gsto]').forEach(b => b.onclick = () => {
    GS.to = b.dataset.gsto === 'all' ? 'all' : GS.players[+b.dataset.gsto];
    $('gs_toTxt').innerHTML = GS.to === 'all' ? '<b>An alle Spieler</b>' : `An: <b>${GS.to.name.replace(/</g, '&lt;')}</b>`; gsRenderPlayers();
  });
}
function gsBind() {
  const out = t => { const o = $('gs_out'); if (o) o.innerHTML = t; };
  const remember = () => { if ($('gs_rem').checked) localStorage.setItem('tz_admin_pw', $('gs_pw').value); else localStorage.removeItem('tz_admin_pw'); };
  $('gs_rem').onchange = remember; $('gs_pw').onchange = remember;
  $('gs_all').onclick = () => { GS.to = GS.to === 'all' ? null : 'all'; $('gs_toTxt').innerHTML = GS.to === 'all' ? '<b>An alle Spieler</b>' : 'Noch kein Empfänger gewählt'; gsRenderPlayers(); };
  $('gs_kind').onchange = () => { $('gs_form').innerHTML = gsAddForm(); };
  $('gs_add').onclick = () => {
    const kind = $('gs_kind').value, v = id => $(id) ? $(id).value : '';
    const raw = kind === 'weapon' ? { k: 'weapon', type: v('gs_wt'), rar: +v('gs_wr'), elem: v('gs_we') || undefined, n: +v('gs_n') }
      : { k: kind, id: kind === 'chest' ? +v('gs_id') : v('gs_id'), n: +v('gs_n') || 1 };
    const it = giftClean(raw); if (!it) return;
    const same = GS.pack.find(o => o.k === it.k && o.id === it.id && o.type === it.type && o.rar === it.rar && o.elem === it.elem && o.n);
    if (same && it.n) same.n += it.n; else if (!GS.pack.some(o => o.k === it.k && o.id === it.id && !o.n)) GS.pack.push(it);
    sfx('coin'); gsRenderPack();
  };
  $('gs_find').onclick = async () => {
    out('Suche …');
    try { const r = await rlRpc('tz_admin_find', { p_pw: gsPw(), p_query: $('gs_q').value.trim() });
      if (!r.ok) return out('{warn} ' + gsErr(r.err)); GS.players = r.players || []; gsRenderPlayers(); out(GS.players.length ? '' : 'Niemand gefunden');
    } catch (e) { out('{warn} ' + gsErr(e.http === 404 ? 'HTTP 404' : e.message)); }
  };
  $('gs_wrap').onchange = () => { GS.wrap = $('gs_wrap').value; };
  $('gs_msg').oninput = () => { GS.msg = $('gs_msg').value; };
  $('gs_prev').onclick = () => { if (!GS.pack.length) return out('Das Paket ist noch leer.'); const back = () => openCheat(); closeCheat(); giftShow({ items: GS.pack.slice(), wrap: GS.wrap, msg: GS.msg }, true); const b = $('panelBtns').querySelector('button'); if (b) b.onclick = () => { hidePanel(); back(); }; };
  $('gs_send').onclick = async () => {
    if (!GS.pack.length) return out('Das Paket ist noch leer.');
    if (!GS.to) return out('Wähle zuerst einen Empfänger.');
    if (GS.to === 'all' && !confirm(`Dieses Paket wirklich an ALLE Spieler schicken?`)) return;
    out('Wird verschickt …');
    try {
      const r = await rlRpc('tz_gift_send', { p_pw: gsPw(), p_to: GS.to === 'all' ? null : GS.to.id, p_items: GS.pack, p_wrap: GS.wrap, p_msg: GS.msg });
      if (!r.ok) return out('{warn} ' + gsErr(r.err));
      sfx('loot'); out(`{check} Verschickt an ${r.sent === 1 ? GS.to.name || '1 Spieler' : r.sent + ' Spieler'}!`); GS.pack = []; GS.msg = ''; $('gs_msg').value = ''; gsRenderPack();
    } catch (e) { out('{warn} ' + gsErr(e.http === 404 ? 'HTTP 404' : e.message)); }
  };
  $('gs_loadHist').onclick = async () => {
    try { const r = await rlRpc('tz_admin_gifts', { p_pw: gsPw() }); if (!r.ok) return out('{warn} ' + gsErr(r.err));
      $('gs_hist').innerHTML = (r.gifts || []).map(g => `<div class="gsH"><b>${String(g.to).replace(/</g, '&lt;')}</b> · ${g.n} Teile · ${new Date(g.at).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · ${g.claimed ? '{check} abgeholt' : '{clock} wartet'}</div>`).join('') || 'Noch nichts verschickt.';
    } catch (e) { out('{warn} ' + gsErr(e.http === 404 ? 'HTTP 404' : e.message)); }
  };
  gsRenderPack(); gsRenderPlayers();
}
