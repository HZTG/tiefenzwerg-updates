'use strict';
/* ===== Tiefenzwerg 8.5 – Set-Übersicht: „Anlegen“-Knopf für jedes vollständige Set =====
   Gilt für Boss-, Ritual-, Alien-, Schatten- und die Götter-/Spezial-Sets. */
function skSets() {
  const L = [];
  if (typeof BW !== 'undefined') for (const k in BW) { const B = BW[k]; if (B && B.setName && B.outfit) L.push({ name: B.setName, weapons: [k], outfit: B.outfit, active: () => typeof activeSet === 'function' && activeSet() === B }); }
  if (typeof ESETS !== 'undefined') for (const S of ESETS) L.push({ name: S.name, weapons: S.weapons, outfit: S.outfit, cosm: S.cosm, active: () => typeof eSetActive === 'function' && eSetActive() === S, S });
  return L;
}
function skHasPart(X) { return X.outfit ? save.outfits.includes(X.outfit) : X.cosm ? (save.cosm || []).includes(X.cosm) : false; }
function skBestWeapon(X) { return save.inv.filter(i => X.weapons.includes(i.type)).sort((a, b) => b.rar - a.rar || wLvl(b) - wLvl(a))[0]; }
function skWear(X) {
  const it = skBestWeapon(X); if (!it || !skHasPart(X)) return;
  save.equip = it.uid;
  if (X.outfit) save.outfit = X.outfit; else if (X.cosm && typeof ksS === 'function') ksS().body = X.cosm;
  persist(); sfx('buy'); if (typeof recalc === 'function' && run) recalc(); updateMenu(); try { renderPage(); } catch (err) { }
  toast(`{set} Set „${X.name}“ angelegt`, '#9affc0');
}
{
  const _os = openSets;
  openSets = function () {
    const r = _os.apply(this, arguments);
    try {
      const body = $('panelBody'); if (!body) return r;
      const sets = skSets();
      body.querySelectorAll('.setLine').forEach(line => {
        const nm = line.querySelector('.setInfo b'); if (!nm || line.querySelector('.skBtn')) return;
        const X = sets.find(s => s.name === nm.textContent.trim()); if (!X) return;
        const haveW = !!skBestWeapon(X), haveO = skHasPart(X), on = X.active();
        const info = line.querySelector('.setInfo'); const b = document.createElement('button');
        b.className = 'btn mini skBtn ' + (on ? '' : haveW && haveO ? 'green' : ''); b.style.marginTop = '.3rem';
        if (on) { b.textContent = 'Angelegt'; b.disabled = true; }
        else if (haveW && haveO) { b.innerHTML = rich('{set} Set anlegen'); b.onclick = ev => { ev.stopPropagation(); skWear(X); openSets(); }; }
        else { b.textContent = !haveW && !haveO ? 'Waffe und Outfit fehlen' : !haveW ? 'Waffe fehlt noch' : 'Outfit fehlt noch'; b.disabled = true; b.style.opacity = '.55'; }
        info.appendChild(b);
      });
    } catch (err) { console.warn(err); }
    return r;
  };
}
