/* ===== Tiefenzwerg 7.1 – Schutz gegen NaN =====
   Kommt irgendwo eine ungültige Zahl heraus (z. B. Abstand 0 beim Drinstehen in einem Boss), darf sie weder
   als „NaN Schaden“ angezeigt werden noch Leben oder Position kaputtmachen. Ungültiger Schaden wird ignoriert,
   kaputte Werte werden auf den letzten gültigen Stand zurückgesetzt. */
let fx71Said = 0;
function fx71Note(what, v) { if (fx71Said++ < 3) console.warn('[7.1] ungültiger Wert abgefangen:', what, v, new Error().stack.split('\n').slice(2, 5).join(' | ')); }
const fx71Ok = v => typeof v === 'number' && Number.isFinite(v);
{
  const _hp = hurtPlayer;
  hurtPlayer = function (d) {
    if (!fx71Ok(d)) { fx71Note('Schaden am Spieler', d); return; }
    const h = p && p.hp, r = _hp.apply(this, arguments);
    if (p && !fx71Ok(p.hp)) { fx71Note('Spieler-Leben', p.hp); p.hp = fx71Ok(h) ? h : p.maxHp; }
    return r;
  };
  const _de = damageEnemy;
  damageEnemy = function (e, d) {
    if (!fx71Ok(d)) { fx71Note('Schaden am Gegner', d); return; }
    const h = e && e.hp, r = _de.apply(this, arguments);
    if (e && !fx71Ok(e.hp)) { fx71Note('Gegner-Leben', e.hp); e.hp = fx71Ok(h) ? h : (fx71Ok(e.maxHp) ? e.maxHp : 1); }
    return r;
  };
  const _at = addText;
  addText = function (x, y, txt) { if (/NaN|undefined|Infinity/.test(String(txt))) return; return _at.apply(this, arguments); };
  // jedes Bild: Positionen und Leben prüfen, sonst letzten guten Stand zurückholen
  const _up = update;
  update = function () {
    const r = _up.apply(this, arguments);
    if (typeof state !== 'undefined' && state === 'play' && p) {
      if (fx71Ok(p.x) && fx71Ok(p.y) && fx71Ok(p.hp)) p._ok = [p.x, p.y, p.hp];
      else { fx71Note('Spieler', [p.x, p.y, p.hp]); const o = p._ok || [W / 2, H / 2, p.maxHp]; if (!fx71Ok(p.x)) p.x = o[0]; if (!fx71Ok(p.y)) p.y = o[1]; if (!fx71Ok(p.hp)) p.hp = o[2]; }
      for (const e of enemies) {
        if (fx71Ok(e.x) && fx71Ok(e.y) && fx71Ok(e.hp) && fx71Ok(e.maxHp)) { e._ok = [e.x, e.y, e.hp, e.maxHp]; continue; }
        fx71Note('Gegner ' + e.type, [e.x, e.y, e.hp, e.maxHp]); const o = e._ok || [W / 2, H / 3, e.maxHp, e.maxHp];
        if (!fx71Ok(e.x)) e.x = o[0]; if (!fx71Ok(e.y)) e.y = o[1]; if (!fx71Ok(e.maxHp)) e.maxHp = fx71Ok(o[3]) ? o[3] : 1000; if (!fx71Ok(e.hp)) e.hp = fx71Ok(o[2]) ? o[2] : e.maxHp;
      }
    }
    return r;
  };
}

/* ===== 7.1 – Rüstungs-Look nur noch nach Wahl =====
   Bisher wurde das Rüstungsset der Schmiede (obere Stufen golden) jedem Outfit und jedem Skin automatisch übergezogen.
   Jetzt: Standard „Ohne Rüstung“ – in der Schmiede kann man ein freigeschaltetes Set als Look antippen.
   Die Set-Effekte gelten unabhängig vom Aussehen. */
if (save.armLook71 === undefined) { save.armLook71 = 'none'; try { persist(); } catch (e) { } }
function ar71Look() { const L = save.armLook71; return L === 'none' ? 'none' : (typeof L === 'number' && L >= 0 && L <= pdArmT() ? L : 'none'); }
pfArmLook = function () { const L = ar71Look(); return L === 'none' ? null : L; };
{
  const _ab = pdArmorBody, _ao = pdArmorOver;
  pdArmorBody = function (g, k, t, o) { if (o && o._arm == null && ar71Look() === 'none') return; return _ab.apply(this, arguments); };
  pdArmorOver = function (g, k, t, o) { if (o && o._arm == null && ar71Look() === 'none') return; return _ao.apply(this, arguments); };
  const _rf = renderForge;
  renderForge = function () {
    const r = _rf.apply(this, arguments);
    try {
      const gal = $('pageBody').querySelector('.pdArmGal'); if (!gal) return r;
      const look = ar71Look(), cur = pdArmT();
      const hint = gal.previousElementSibling;
      if (hint && hint.classList.contains('hint')) hint.innerHTML = rich('Jede Rüstungsstufe schaltet einen Set-Effekt frei – der wirkt immer, egal was du trägst. <b>Das Aussehen ist frei wählbar:</b> tippe eine freigeschaltete Rüstung an oder „Ohne Rüstung“.');
      gal.insertAdjacentHTML('afterbegin', rich(`<div class="pdArm own ar71None" style="--ac:#b9a88c"><canvas width="96" height="96" data-arm0="1"></canvas><b>Ohne Rüstung</b><span class="small">nur dein Outfit bzw. Skin</span></div>`));
      const nc = gal.querySelector('canvas[data-arm0]'); if (nc) { const g = nc.getContext('2d'), o = Object.assign({}, outfitObj(), { id: 'pd_prev0' }); const was = save.armLook71; save.armLook71 = 'none'; try { drawDwarf(g, 48, 58, 1, 2.3, o, { t: 1.2 }); } catch (e) { } save.armLook71 = was; }
      gal.querySelectorAll('.pdArm').forEach(card => {
        card.querySelectorAll('.pfWorn').forEach(x => x.remove());
        const cv_ = card.querySelector('canvas[data-arm]'), i = card.classList.contains('ar71None') ? 'none' : cv_ ? +cv_.dataset.arm : null;
        if (i === null || (i !== 'none' && i > cur)) return;
        card.classList.add('pfTap'); card.classList.toggle('cur', i === look);
        if (i === look) { const t = document.createElement('i'); t.className = 'pfWorn'; t.innerHTML = rich('{check} Getragen'); card.appendChild(t); }
        card.onclick = () => { if (i === look) return; save.armLook71 = i; persist(); sfx('buy'); toast(i === 'none' ? '{shield} Ohne Rüstung' : `{shield} Rüstungs-Look: ${ARMORS[i].name}`); renderPage(); };
      });
    } catch (e) { /* ignore */ }
    return r;
  };
}
