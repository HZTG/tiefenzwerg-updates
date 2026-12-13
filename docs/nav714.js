'use strict';
/* ===== 7.1.4 – Bosse & Minispiele leichter finden =====
   Rechts im Lager gibt es jetzt zwei große Knöpfe (gespiegelt zur linken Leiste).
   Sie leuchten, bis man sie einmal geöffnet hat. Unten in der Leiste sind beide Knöpfe farbig hervorgehoben. */
function nav714Init() {
  const home = document.getElementById('home');
  if (!home) return;
  const ex = document.getElementById('rail714');
  if (ex) { const l = home.querySelector('.rail'); if (l) ex.style.top = l.offsetTop + 'px'; return; }
  const seen = save.nav714 || (save.nav714 = {});
  home.insertAdjacentHTML('beforeend', rich(
    `<div id="rail714" class="rail714">
      <button data-go="boss" class="r714 boss${seen.boss ? '' : ' glow'}"><span class="ri">{skull}</span><small>Bosse</small></button>
      <button data-go="minis" class="r714 minis${seen.minis ? '' : ' glow'}"><span class="ri">{dice}</span><small>Minispiele</small></button>
    </div>`));
  const lr = home.querySelector('.rail'); if (lr) document.getElementById('rail714').style.top = lr.offsetTop + 'px';
  home.querySelectorAll('#rail714 button').forEach(b => b.onclick = () => {
    sfx('click'); const t = b.dataset.go; seen[t] = 1; b.classList.remove('glow'); persist(); setTab(t);
  });
  document.querySelectorAll('.navbar [data-tab=boss], .navbar [data-tab=minis]').forEach(b => {
    b.classList.add('hot714', 'hot-' + b.dataset.tab);
    b.addEventListener('click', () => { seen[b.dataset.tab] = 1; const r = document.querySelector(`#rail714 [data-go=${b.dataset.tab}]`); if (r) r.classList.remove('glow'); persist(); });
  });
}
{
  const _sm = showMenu;
  showMenu = function () { const r = _sm.apply(this, arguments); try { nav714Init(); } catch (e) { console.error(e); } return r; };
}
try { nav714Init(); } catch (e) { }
