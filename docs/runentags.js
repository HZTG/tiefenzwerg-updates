'use strict';
/* ================= v3.9: Runen auf einen Blick erkennbar – Farbe + Symbol + Kurzwort ================= */
const RT_CAT = { wurf: ['Würfe', '#5fb0ff'], elem: ['Element', '#ff8a3a'], stat: ['Werte', '#7ad06a'], life: ['Leben', '#ff5a6a'], help: ['Helfer', '#c28aff'], fus: ['Fusion', '#ffd84a'] };
const RT = {
  multi: ['wurf', '{sk_multi}', 'Extra-Salve'], front: ['wurf', '{sk_front}', '+1 Wurf nach vorn'], diag: ['wurf', '{sk_diag}', 'Schräge Würfe'],
  side: ['wurf', '{sk_side}', 'Würfe zur Seite'], rear: ['wurf', '{sk_rear}', 'Wurf nach hinten'], pierce: ['wurf', '{sk_pierce}', 'Durchbohren'],
  bounce: ['wurf', '{sk_bounce}', 'Prallt von Wänden'], ricochet: ['wurf', '{sk_ricochet}', 'Springt zu Gegnern'], giant: ['wurf', '{sk_giant}', 'Größere Würfe'], mirror: ['wurf', '{sk_mirror}', 'Doppelte Salven'],
  fire: ['elem', '{fire}', 'Feuer'], ice: ['elem', '{ice}', 'Verlangsamt'], bolt: ['elem', '{bolt}', 'Kettenblitz'], boom: ['elem', '{sk_boom}', 'Explosion'],
  poison: ['elem', '{sk_poison}', 'Gift'], thunder: ['elem', '{bolt}', 'Blitz von oben'], frostnova: ['elem', '{ice}', 'Frostwelle'], meteor: ['elem', '{fire}', 'Meteore'],
  atk: ['stat', '{sword}', 'Schaden ↑'], aspd: ['stat', '{speed}', 'Wurftempo ↑'], speed: ['stat', '{boot}', 'Laufen ↑'], crit: ['stat', '{crit}', 'Krit ↑'],
  rage: ['stat', '{sword}', 'Schaden bei wenig Leben'], berserk: ['stat', '{speed}', 'Wurftempo pro Kill'], greed: ['stat', '{gold}', 'Mehr Gold'], execute: ['stat', '{skull}', 'Hinrichten'],
  hpmax: ['life', '{heart}', 'Max. Leben ↑'], heal: ['life', '{heart}', 'Heilt sofort'], vamp: ['life', '{heart}', 'Heilt pro Kill'], shield: ['life', '{shield}', 'Schild'], revive: ['life', '{heart}', 'Wiederbeleben'],
  orb: ['help', '{sk_orb}', 'Kreisende Brocken'], ravens: ['help', '{sk_ravens}', 'Raben'], wolf: ['help', '{sk_wolf}', 'Geisterwolf'], tornado: ['help', '{sk_tornado}', 'Wirbelsturm'],
  runenova: ['help', '{sk_runenova}', 'Splitter-Ring'], gjallar: ['help', '{sk_gjallar}', 'Druckwelle'], einherjer: ['help', '{sk_einherjer}', 'Mitwerfer'],
};
function runeTag(id, big) {
  const s = SKILL[id]; let r = RT[id];
  if (!r && s && s.fusion) r = ['fus', '{star}', 'Fusion'];
  if (!r) return '';
  const [cat, ic, txt] = r, C = RT_CAT[cat];
  return `<span class="rtag${big ? ' big' : ''}" style="--tc:${C[1]}" title="${C[0]}">${ic} ${txt}</span>`;
}
{
  const _rc = runeCardHtml;
  runeCardHtml = function (s) { return _rc(s).replace('<i class="rrTag">', runeTag(s.id, true) + '<i class="rrTag">'); };
  const _rr = renderRunes;
  renderRunes = function () {
    _rr.apply(this, arguments);
    const pb = $('pageBody'); if (!pb) return;
    pb.querySelectorAll('.runeCard[data-rune]').forEach(c => {
      if (c.querySelector('.rtag')) return;
      const b = c.querySelector('b'); if (b) b.insertAdjacentHTML('beforebegin', runeTag(c.dataset.rune));
    });
    if (typeof fixIcons === 'function') fixIcons(pb);
  };
  skillListHtml = function () {
    const ks = Object.keys(p.skills);
    if (!ks.length) return '<div class="center small">Noch keine Fähigkeiten</div>';
    return '<div class="skillList">' + ks.map(k => `<span><canvas class="scv sm" width="48" height="48" data-sk="${k}"></canvas><span class="slTxt">${SKILL[k].name}${p.skills[k] > 1 ? ' ×' + p.skills[k] : ''}${runeTag(k)}</span></span>`).join('') + '</div>';
  };
}
