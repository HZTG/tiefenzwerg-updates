'use strict';
/* ================= v4.8: Statistik – neue Bereiche für Boss, Glücksspiel, Sammlung & mehr ================= */
/* --- neue Zähler --- */
function stInc(k, n) { const s = ST(); s[k] = (s[k] || 0) + (n || 1); }
{
  const _g = bxGrab; bxGrab = function (e) { stInc('bxGrabbed'); return _g.apply(this, arguments); };
  const _r = bxRelease; bxRelease = function (throwIt) { const B = bxB(); if (throwIt && B && B.grab && B.grab.e.hp > 0) stInc('bxThrown'); return _r.apply(this, arguments); };
  const _s = bxSplatScreen; bxSplatScreen = function () { stInc('bxSplats'); return _s.apply(this, arguments); };
  const _m = bxMaxSlip; bxMaxSlip = function () { stInc('bxSlips'); return _m.apply(this, arguments); };
  const _p = bxBreakPillar; bxBreakPillar = function () { stInc('bxPillars'); return _p.apply(this, arguments); };
  const _k = killEnemy; killEnemy = function (e) { if (e && e.type === 'bmanu' && bxB() && !(e.ko > 0)) stInc('bxManuKO'); return _k.apply(this, arguments); };
  if (typeof amSpinWheel === 'function') { const _w = amSpinWheel; amSpinWheel = function () { if (save.slotWheel >= WHEEL_N && !amSpinWheel.busy && !_w.busy) stInc('wheelSpins'); return _w.apply(this, arguments); }; }
}
/* --- Anzeige --- */
{
  const _os = openStats;
  openStats = function () {
    _os.apply(this, arguments);
    const s = ST(), body = $('panelBody'); if (!body) return;
    const row = (ic, label, val) => `<div class="row"><span class="grow">${ic} ${label}</span><b>${val}</b></div>`;
    const pct = (a, b) => b ? Math.round(a / b * 100) + ' %' : '–';
    // Boss
    const X = typeof bxState === 'function' ? bxState() : null;
    const boss = X ? `
      <div class="sec">{skull} Bosse – Max der Bananen-Brecher</div>
      ${row('{trophy}', 'Siege gegen Max', fmt(X.wins))}
      ${row('{skull}', 'In die Kammer gezerrt', fmt(X.kerker || 0) + '×')}
      ${row('{flag}', 'Kämpfe insgesamt', fmt(X.fights || 0))}
      ${row('{clock}', 'Bestzeit', X.best ? X.best + ' s' : '–')}
      ${row('{up}', 'Aktuelle Boss-Stufe', bxLevel())}
      ${row('{warn}', 'Von Max gepackt', fmt(s.bxGrabbed || 0) + '×')}
      ${row('{arrows}', 'Durch den Raum geworfen', fmt(s.bxThrown || 0) + '×')}
      ${row('{star}', 'Max auf Schalen ausgerutscht', fmt(s.bxSlips || 0) + '×')}
      ${row('{parts}', 'Pfeiler zerbröselt', fmt(s.bxPillars || 0))}
      ${row('{gem}', 'Manu k.o. gehauen', fmt(s.bxManuKO || 0) + '×')}
      ${row('{fire}', 'Farbe auf den Bildschirm bekommen', fmt(s.bxSplats || 0) + '×')}` : '';
    // Glücksspiel
    const ms = save.slotStats || {}, keys = Object.keys(ms).filter(m => ms[m] && ms[m].spins);
    const tot = keys.reduce((a, m) => { a.spins += ms[m].spins; a.wins += ms[m].wins; a.big += ms[m].big; a.jack += ms[m].jack; return a; }, { spins: 0, wins: 0, big: 0, jack: 0 });
    const mName = m => (typeof MACH !== 'undefined' && MACH[m] ? MACH[m].name : m);
    const perM = keys.length ? `<div class="statPills">${keys.map(m => `<span class="statPill">${mName(m)}<b>${fmt(ms[m].spins)}</b></span>`).join('')}</div>` : '';
    const slots = `
      <div class="sec">{slot} Glücksspiel</div>
      ${row('{slot}', 'Drehungen insgesamt', fmt(Math.max(s.slotSpins || 0, tot.spins)))}
      ${row('{check}', 'Gewinne', `${fmt(tot.wins)} <small>(${pct(tot.wins, tot.spins)})</small>`)}
      ${row('{star}', 'Große Gewinne', fmt(tot.big))}
      ${row('{crown}', 'Jackpots', fmt(tot.jack))}
      ${row('{gold}', 'Glücksrad gedreht', fmt(s.wheelSpins || 0) + '×')}
      ${row('{lcoin}', 'Glücksmünzen im Beutel', fmt(save.slotCoins || 0))}
      ${perM}`;
    // Sammlung
    const nOut = (save.outfits || []).filter(id => OUTFIT[id]).length, nOutT = OUTFITS.length;
    const cosK = typeof COSM !== 'undefined' ? Object.keys(COSM) : [], nCos = (save.cosm || []).filter(id => COSM[id]).length;
    const nPet = typeof PET_ORDER !== 'undefined' ? PET_ORDER.filter(id => (save.pets || []).includes(id)).length : 0, nPetT = typeof PET_ORDER !== 'undefined' ? PET_ORDER.length : 0;
    const myth = new Set((save.inv || []).filter(i => i.rar === 4).map(i => i.type)).size, wT = Object.keys(WTYPES).length;
    const bar = (label, a, b, col) => `<div class="row stColl"><span class="grow">${label}</span><b>${a} / ${b} <small>(${pct(a, b)})</small></b></div><div class="stProg"><i style="width:${b ? a / b * 100 : 0}%;background:${col || '#ffcf6b'}"></i></div>`;
    const coll = `
      <div class="sec">{helmet} Sammlung</div>
      ${bar('{helmet} Outfits', nOut, nOutT)}
      ${cosK.length ? bar('{star} Skins', nCos, cosK.length, '#c07aff') : ''}
      ${nPetT ? bar('{paw} Begleiter', nPet, nPetT, '#ff9fbf') : ''}
      ${bar('{blade} Mythische Waffenarten', myth, wT, '#ff5a5a')}`;
    // Sonstiges
    const D = save.dboss || {}, L = save.login || {};
    const misc = `
      <div class="sec">{scroll} Sonstiges</div>
      ${row('{skull}', 'Tagesboss-Siege', fmt(D.wins || 0))}
      ${L.day ? row('{flag}', 'Login-Kalender: Tag', L.day) : ''}
      ${s.logins ? row('{check}', 'Tage eingeloggt', fmt(s.logins)) : ''}
      ${row('{chest}', 'Truhen warten aufs Öffnen', fmt((save.pending || []).length))}`;
    const wrap = document.createElement('div');
    wrap.className = 'statNew';
    wrap.innerHTML = rich(boss + slots + coll + misc);
    const best = [...body.querySelectorAll('.sec')].find(x => /Bestiarium/.test(x.textContent));
    if (best) body.insertBefore(wrap, best); else body.appendChild(wrap);
    if (typeof fixIcons === 'function') fixIcons(wrap);
  };
}
