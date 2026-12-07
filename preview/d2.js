/* 2안 — 한방 아포테카리 · 약전 에디토리얼 */
(function () {
  const HM = window.HM, esc = HM.esc;
  const root = document.getElementById('v2');
  const S = { q: '', symptom: '', hy: '', xu: '', axis: '', only100: false, open: null, pair: {} };
  const FILTER_SYMS = ['nasal_block', 'clear_rhinorrhea', 'yellow_rhinorrhea', 'dyspepsia', 'fatigue', 'insomnia'];

  const status = `
    <div class="stbar is-paper">
      <span class="st-time">9:41</span>
      <span class="st-icons"><svg width="52" height="11" viewBox="0 0 52 11" fill="none"><rect x="0" y="7" width="2.6" height="4" rx="1" fill="currentColor"/><rect x="4.4" y="5" width="2.6" height="6" rx="1" fill="currentColor"/><rect x="8.8" y="2.6" width="2.6" height="8.4" rx="1" fill="currentColor"/><rect x="13.2" y=".6" width="2.6" height="10.4" rx="1" fill="currentColor"/><path d="M21.6 4.1a6.6 6.6 0 0 1 8.4 0M23.3 6.3a4.2 4.2 0 0 1 5 0M25 8.4a1.9 1.9 0 0 1 1.6 0" stroke="currentColor" stroke-width="1.15" stroke-linecap="round"/><rect x="36.5" y="1.2" width="13" height="8.6" rx="2.4" stroke="currentColor" stroke-width=".9" opacity=".5"/><rect x="38" y="2.7" width="8.6" height="5.6" rx="1.2" fill="currentColor"/><path d="M50.3 4v3.2" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" opacity=".5"/></svg></span>
    </div>`;

  root.innerHTML = `<div class="d2">
    ${status}
    <div class="d2-scroll">
      <header class="d2-mast">
        <div class="mast-top"><span>HERBAL FORMULARY</span><em>2026.12.07</em></div>
        <h1>韓藥 藥典<span>處方箋</span></h1>
        <p class="mast-sub">변증으로 찾는 15처방 · 보건복지부 100처방 대조</p>
        <div class="rule"><i></i><span>修合無人見</span><i></i></div>
      </header>
      <div class="d2-search">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.3"/><path d="M10.8 10.8L14 14" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
        <input id="d2q" type="search" placeholder="처방 · 본초 · 증상 검색" autocomplete="off">
        <kbd>본초</kbd>
      </div>
      <div class="d2-filters" id="d2filters">
        <div class="frow"><span class="fl">증상</span>${FILTER_SYMS.map(id => `<button type="button" class="fchip${S.symptom === id ? ' on' : ''}" data-f="sym" data-id="${id}">${esc(HM.symLabel(id))}</button>`).join('')}</div>
        <div class="frow"><span class="fl">축</span>${[['', '전체'], ['energy', '에너지'], ['heat', '체열'], ['fluid', '체액'], ['circ', '순환'], ['form', '형체']].map(([v, l]) => `<button type="button" class="fchip${S.axis === v ? ' on' : ''}" data-f="axis" data-id="${v}">${l}</button>`).join('')}</div>
        <div class="frow"><span class="fl">한열</span><div class="fseg">${[['', '전체'], ['한', '한'], ['열', '열']].map(([v, l]) => `<button type="button" data-f="hy" data-id="${v}" class="${S.hy === v ? 'on' : ''}">${l}</button>`).join('')}</div>
          <span class="fl" style="margin-left:6px">허실</span><div class="fseg">${[['', '전체'], ['허', '허'], ['실', '실']].map(([v, l]) => `<button type="button" data-f="xu" data-id="${v}" class="${S.xu === v ? 'on' : ''}">${l}</button>`).join('')}</div>
          <button type="button" class="fonly${S.only100 ? ' on' : ''}" data-f="only100">100처방만</button></div>
      </div>
      <div class="d2-count"><b id="d2cnt">15처방</b><span id="d2sub">전체 15 · 100처방 11 · 백처방 외 4</span></div>
      <div class="d2-list" id="d2list"></div>
    </div>
  </div>`;

  const scrollEl = root.querySelector('.d2-scroll');
  const listEl = root.querySelector('#d2list');
  const cntEl = root.querySelector('#d2cnt');
  const subEl = root.querySelector('#d2sub');
  const qEl = root.querySelector('#d2q');

  function filtered() {
    let l = HM.searchFormulas(S.q, { symptom: S.symptom, hy: S.hy, xu: S.xu, axis: S.axis, only100: S.only100 });
    if (S.symptom) {
      const base = HM.FORMULAS;
      l = l.slice().sort((a, b) => (b.sym[S.symptom] || 0) - (a.sym[S.symptom] || 0) || base.indexOf(a) - base.indexOf(b));
    }
    return l;
  }
  function nearest(f) {
    const others = HM.FORMULAS.filter(x => x.id !== f.id);
    let best = others[0], score = -1;
    others.forEach(o => {
      let s = 0;
      (f.primary || []).forEach(t => { if ((o.sym[t] || 0) >= 2) s++; });
      if (o.cat === f.cat) s += 0.5;
      if (s > score) { score = s; best = o; }
    });
    return best;
  }
  function herbHit(f) {
    const q = S.q.trim();
    if (!q) return null;
    const h = f.herbs.find(x => x[0].includes(q));
    return h ? h[0] : null;
  }

  function cmpHTML(a, b) {
    return `<div class="cmp">
      <div class="cmp-h"><span></span><b>${esc(a.name)}</b><b>${esc(b.name)}</b></div>
      ${HM.compareRows(a, b).map(r => `<div class="cmp-r"><span class="cl">${esc(r[0])}</span><p>${esc(r[1])}</p><p>${esc(r[2])}</p></div>`).join('')}
    </div>`;
  }

  function entryHTML(f, i) {
    const open = S.open === f.id;
    const hit = herbHit(f);
    const pairId = S.pair[f.id] || nearest(f).id;
    const other = HM.byId(pairId);
    const booked = HM.isBooked(f.id);
    const axes = { energy: '에너지', heat: '체열', fluid: '체액', circ: '순환', form: '형체' };
    return `<article class="ent${open ? ' open' : ''}" data-id="${f.id}">
      <button type="button" class="ent-h" data-a="toggle" data-id="${f.id}" aria-expanded="${open}">
        <span class="idx">${String(i + 1).padStart(2, '0')}</span>
        <span class="ent-names">
          <span class="hanja">${esc(f.hanja)}</span>
          <h3>${esc(f.name)}</h3>
          <span class="sub">${esc(f.sub)}</span>
        </span>
        <span class="ent-side">${HM.badge(f)}<span class="plus">${open ? '−' : '+'}</span></span>
      </button>
      <p class="ent-sig">${esc(f.signature)}</p>
      <div class="ent-meta"><span>${esc(axes[f.axis])}</span><span>${esc(f.hy)}증</span><span>${f.xu === '허' ? '허증' : f.xu === '실' ? '실증' : '허실 중'}</span><span>군약 ${esc(f.core)}</span><span>${esc(f.period.split('.')[0])}</span>${hit ? `<span class="gold">본초 ${esc(hit)} 수록</span>` : ''}${HM.notes()[f.id] ? '<span class="gold">✎ 메모</span>' : ''}</div>
      ${open ? `<div class="ent-body">
        <h5>병리</h5><p>${esc(f.path)}</p>
        <h5>약재 구성 · 1첩</h5>
        <div class="herbline">${f.herbs.map(h => `<div><b>${esc(h[0])}</b><i>${h[1]}g</i><span>${esc(h[2])}</span></div>`).join('')}</div>
        <h5>복용 · 기간</h5><p>${esc(f.dose)}<br>${esc(f.period)}</p>
        <h5>가감</h5><p>${esc(f.modify)}</p>
        <h5>금기 · 주의</h5><p class="cautionline">${esc(f.caution)}</p>
        <h5>1:1 감별</h5>
        <p>${esc(HM.pairNote(f.id, other.id))}</p>
        <div class="d2-pairbar"><label>견줄 처방</label><select data-a="pair" data-id="${f.id}">${HM.FORMULAS.filter(x => x.id !== f.id).map(x => `<option value="${x.id}" ${x.id === other.id ? 'selected' : ''}>${esc(x.name)} · ${esc(x.hanja)}</option>`).join('')}</select></div>
        ${cmpHTML(f, other)}
        <h5>내 메모</h5>
        <textarea class="d2note" data-note="${f.id}" placeholder="감별 기준·복용 반응 등 기억할 점">${esc(HM.notes()[f.id] || '')}</textarea>
        <div class="ent-foot">
          <button type="button" class="markbtn${booked ? ' on' : ''}" data-a="book" data-id="${f.id}">${booked ? '★ 내 약함에 담김' : '☆ 내 약함에 담기'}</button>
          <span class="m100note">${f.m100 ? '별표2 수재 «' + esc(f.m100) + '»' : '별표2 목록 외'}</span>
        </div>
      </div>` : ''}
    </article>`;
  }

  function renderList() {
    const list = filtered();
    const scroll = scrollEl.scrollTop;
    cntEl.textContent = `${String(list.length).padStart(2, '0')}처방`;
    const inCnt = HM.FORMULAS.filter(f => f.m100).length;
    subEl.textContent = S.q || S.symptom || S.hy || S.xu || S.axis || S.only100
      ? `조건에 맞는 처방 · 전체 15`
      : `전체 15 · 100처방 ${inCnt} · 백처방 외 ${15 - inCnt}`;
    listEl.innerHTML = list.length
      ? list.map(entryHTML).join('')
      : `<div class="d2-empty"><b>해당하는 처방이 없습니다</b>검색어나 조건을 줄여 보세요.<br>증상·본초 이름으로도 찾을 수 있습니다.</div>`;
    scrollEl.scrollTop = scroll;
  }

  function syncFilters() {
    root.querySelectorAll('[data-f]').forEach(b => {
      const k = b.dataset.f, v = b.dataset.id || '';
      if (k === 'sym') b.classList.toggle('on', S.symptom === v);
      if (k === 'hy') b.classList.toggle('on', S.hy === v);
      if (k === 'xu') b.classList.toggle('on', S.xu === v);
      if (k === 'axis') b.classList.toggle('on', S.axis === v);
      if (k === 'only100') b.classList.toggle('on', S.only100);
    });
  }

  root.addEventListener('click', e => {
    const f = e.target.closest('[data-f]');
    if (f) {
      const k = f.dataset.f, v = f.dataset.id || '';
      if (k === 'sym') S.symptom = S.symptom === v ? '' : v;
      if (k === 'hy') S.hy = v;
      if (k === 'xu') S.xu = v;
      if (k === 'axis') S.axis = S.axis === v ? '' : v;
      if (k === 'only100') S.only100 = !S.only100;
      syncFilters(); renderList(); return;
    }
    const a = e.target.closest('[data-a]');
    if (!a) return;
    const id = a.dataset.id;
    if (a.dataset.a === 'toggle') {
      const was = S.open;
      S.open = was === id ? null : id;
      if (S.open && scrollEl.scrollTop < 1) { }
      renderList();
      if (S.open) {
        const el = listEl.querySelector(`.ent[data-id="${S.open}"]`);
        if (el) {
          const top = el.getBoundingClientRect().top - scrollEl.getBoundingClientRect().top + scrollEl.scrollTop - 120;
          scrollEl.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
      }
      return;
    }
    if (a.dataset.a === 'book') { HM.toggleBook(id); renderList(); return; }
  });

  root.addEventListener('change', e => {
    const sel = e.target.closest('select[data-a="pair"]');
    if (!sel) return;
    S.pair[sel.dataset.id] = sel.value;
    renderList();
  });

  qEl.addEventListener('input', () => { S.q = qEl.value; renderList(); });
  root.addEventListener('input', e => {
    const t = e.target.closest('textarea[data-note]');
    if (t) HM.setNote(t.dataset.note, t.value);
  });

  renderList();
})();
