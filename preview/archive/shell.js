/* 프리뷰 스위처 — 1안 / 2안 / 3안 */
(function () {
  const tabs = Array.from(document.querySelectorAll('.chrome-switch button'));
  const views = { 1: document.getElementById('v1'), 2: document.getElementById('v2'), 3: document.getElementById('v3') };
  function go(n, push) {
    if (!views[n]) return;
    Object.keys(views).forEach(k => { views[k].hidden = String(k) !== String(n); });
    tabs.forEach(b => b.classList.toggle('is-on', b.dataset.go === String(n)));
    if (push) { try { history.replaceState(null, '', '#' + n); } catch (e) { } }
    const active = views[n].querySelector('input, button');
    if (active) active.blur();
  }
  tabs.forEach(b => b.addEventListener('click', () => go(b.dataset.go, true)));
  const h = parseInt((location.hash || '').replace('#', ''), 10);
  go(h === 2 || h === 3 ? h : 1, false);
  document.addEventListener('keydown', e => {
    if (e.key === '1' || e.key === '2' || e.key === '3') go(Number(e.key), true);
  });
  window.hmGo = go;
  window.addEventListener('hashchange', () => {
    const n = parseInt((location.hash || '').replace('#', ''), 10);
    if (n >= 1 && n <= 3) go(n, false);
  });
})();
