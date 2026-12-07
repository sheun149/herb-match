/* 3안 — 퀵 매처 & 1:1 감별 보드 */
(function () {
  const HM = window.HM, esc = HM.esc;
  const root = document.getElementById('v3');
  const S = { symptoms: new Set(), hy: '', only100: false, q: '', compare: [], detail: null, drawer: false, scroll: 0 };
  const AXES = { energy: '에너지', heat: '체열', fluid: '체액', circ: '순환', form: '형체' };

  const status = `
    <div class="stbar">
      <span class="st-time">9:41</span>
      <span class="st-icons"><svg width="52" height="11" viewBox="0 0 52 11" fill="none"><rect x="0" y="7" width="2.6" height="4" rx="1" fill="currentColor"/><rect x="4.4" y="5" width="2.6" height="6" rx="1" fill="currentColor"/><rect x="8.8" y="2.6" width="2.6" height="8.4" rx="1" fill="currentColor"/><rect x="13.2" y=".6" width="2.6" height="10.4" rx="1" fill="currentColor"/><path d="M21.6 4.1a6.6 6.6 0 0 1 8.4 0M23.3 6.3a4.2 4.2 0 0 1 5 0M25 8.4a1.9 1.9 0 0 1 1.6 0" stroke="currentColor" stroke-width="1.15" stroke-linecap="round"/><rect x="36.5" y="1.2" width="13" height="8.6" rx="2.4" stroke="currentColor" stroke-width=".9" opacity=".45"/><rect x="38" y="2.7" width="8.6" height="5.6" rx="1.2" fill="currentColor"/><path d="M50.3 4v3.2" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" opacity=".45"/></svg></span>
    </div>`;

  const tagRow = (group, label) => {
    const list = HM.SYMPTOMS.filter(s => s.group === group);
    return `<div class="trow"><span class="tg">${label}</span>${list.map(s => `<button type="button" class="tchip${S.symptoms.has(s.id) ? ' on' : ''}" data-a="sym" data-id="${s.id}">${esc(s.label)}</button>`).join('')}</div>`;
  };

  root.innerHTML = `<div class="d3">
    <div class="d3-head">
      ${status}
      <div class="d3-top"><span class="d3-brand">QUICK MATCH · 辨證</span><span class="d3-live"><i></i>LIVE RANKING</span></div>
      <h1>증상을 고르면 <em>바로</em> 순위</h1>
      <div class="d3-search">
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.4"/><path d="M10.8 10.8L14 14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
        <input id="d3q" type="search" placeholder="처방 · 본초 검색" autocomplete="off"><span>15</span>
      </div>
    </div>
    <div class="d3-tags">
      ${tagRow('코·호흡', '코·호흡')}${tagRow('소화', '소화')}${tagRow('전신', '전신')}
    </div>
    <div class="d3-toolbar">
      <span class="d3-cnt">결과 <b id="d3cnt">15</b></span>
      <button type="button" class="only100${S.only100 ? ' on' : ''}" data-a="only100">100처방만</button>
      <button type="button" class="only100" data-a="reset">초기화</button>
      <div class="mini-seg" id="d3seg">
        <button type="button" data-a="hy" data-id="" class="${S.hy === '' ? 'on' : ''}">전체</button>
        <button type="button" data-a="hy" data-id="한" class="${S.hy === '한' ? 'on' : ''}">한</button>
        <button type="button" data-a="hy" data-id="열" class="${S.hy === '열' ? 'on' : ''}">열</button>
      </div>
    </div>
    <div class="d3-list" id="d3list"></div>
    <div class="d3-comparebar" id="d3bar">
      <div class="cb-txt"><b id="cbnames">처방을 골라 주세요</b><span>체크 2개 → 1:1 감별 보드</span></div>
      <button type="button" class="cb-btn" data-a="compare" id="cbbtn" disabled>감별 비교</button>
    </div>
    ${S.drawer ? drawerHTML() : ''}
    ${S.detail ? detailHTML() : ''}
  </div>`;

  const listEl = () => root.querySelector('#d3list');
  const cntEl = () => root.querySelector('#d3cnt');

  function selection() {
    return { symptoms: Array.from(S.symptoms), han: S.hy === '한' ? 'han' : S.hy === '열' ? 'heat' : 'mid', xu: 'mid', flags: [] };
  }
  function ranked() {
    let rows = HM.rank(selection());
    if (S.only100) rows = rows.filter(r => r.f.m100);
    if (S.hy) rows = rows.filter(r => r.f.hy === S.hy);
    if (S.symptoms.size) rows = rows.filter(r => r.matched.length > 0);
    if (S.q.trim()) {
      const q = S.q.trim();
      rows = rows.filter(r => [r.f.name, r.f.hanja, r.f.signature].concat(r.f.herbs.map(h => h[0])).some(t => t.includes(q)));
    }
    return rows;
  }
  function whyText(r) {
    if (!S.symptoms.size) return r.f.signature;
    if (r.matched.length) {
      const labels = r.matched.slice(0, 2).map(HM.symLabel);
      return `${labels.join(' · ')}${r.matched.length > 2 ? ` 외 ${r.matched.length - 2}` : ''} 표지 일치`;
    }
    return r.hanFit === 'ok' ? `${S.hy}증 방향 일치 · 표지는 간접` : '표지 겹침 적음 · 감별 필요';
  }

  function rowHTML(r, i) {
    const f = r.f;
    const on = S.compare.includes(f.id);
    const dim = S.symptoms.size ? '' : ' dim';
    return `<div class="d3row${i === 0 && S.symptoms.size ? ' first' : ''}" data-id="${f.id}">
      <button type="button" class="d3row-main" data-a="open" data-id="${f.id}">
        <span class="rk">${i + 1}</span>
        <span class="r-main2">
          <span class="r-name"><b>${esc(f.name)}</b><em>${esc(f.hanja)}</em></span>
          <span class="r-why">${esc(whyText(r))}</span>
          <span class="r-meta">${HM.badge(f)}<span class="bd bd-soft">${esc(AXES[f.axis])}</span><span class="bd bd-soft">${esc(f.hy)}</span></span>
        </span>
        <span class="r-score${S.symptoms.size ? '' : ' pending'}"><span class="num"><b>${S.symptoms.size ? r.total : '대기'}</b>${S.symptoms.size ? '<i>%</i>' : ''}</span><span class="bar"><i style="width:${S.symptoms.size ? r.total : 0}%"></i></span></span>
      </button>
      <button type="button" class="cmpbtn${on ? ' on' : ''}" data-a="cmp" data-id="${f.id}" aria-label="${esc(f.name)} 비교 선택"><i></i><span>비교</span></button>
    </div>`;
  }

  function drawerHTML() {
    const a = HM.byId(S.compare[0]), b = HM.byId(S.compare[1]);
    if (!a || !b) return '';
    const rows = HM.compareRows(a, b);
    const diffKeys = ['표지', '군약', '한열 / 허실', '100처방'];
    return `<div class="d3-scrim" data-a="close-drawer"></div>
    <div class="d3-drawer">
      <div class="dh">
        <div class="dh-top"><span>1 : 1 DIFFERENTIAL · 鑑別</span><button type="button" data-a="close-drawer">✕</button></div>
        <div class="dh-names"><b>${esc(a.name)}<em>${esc(a.hanja)}</em></b><span>VS</span><b>${esc(b.name)}<em>${esc(b.hanja)}</em></b></div>
      </div>
      <div class="dbody">
        <p class="dnote">${esc(HM.pairNote(a.id, b.id))}</p>
        <div class="dtable">${rows.map(r => `<div class="drow2${diffKeys.includes(r[0]) && r[1] !== r[2] ? ' diff' : ''}"><span class="dl">${esc(r[0])}</span><p>${esc(r[1])}</p><p>${esc(r[2])}</p></div>`).join('')}</div>
      </div>
      <div class="dfoot"><button type="button" data-a="close-drawer">닫고 계속 고르기</button></div>
    </div>`;
  }

  function detailHTML() {
    const f = HM.byId(S.detail);
    if (!f) return '';
    const booked = HM.isBooked(f.id);
    return `<div class="d3-detail">
      <div class="det-head">
        <div class="det-nav"><button type="button" data-a="close-detail">‹</button><span>FORMULA ${esc(f.hanja)}</span><button type="button" data-a="book" data-id="${f.id}" style="font-size:12px">${booked ? '★' : '☆'}</button></div>
        <h2>${esc(f.name)}<em>${esc(f.hanja)}</em></h2>
        <p>${esc(f.signature)}</p>
      </div>
      <div class="det-body">
        <div class="det-sec"><h4>구성 · 병리</h4><p>${esc(f.path)}</p></div>
        <div class="det-sec"><h4>약재 (1첩)</h4><div class="herbline">${f.herbs.map(h => `<div><b>${esc(h[0])}</b><i>${h[1]}g</i><span>${esc(h[2])}</span></div>`).join('')}</div></div>
        <div class="det-sec"><h4>복용 · 기간</h4><p>${esc(f.dose)}<br>${esc(f.period)}</p></div>
        <div class="det-sec"><h4>가감 · 중단</h4><p>${esc(f.modify)}<br><span style="color:#8A98A8">${esc(f.stop)}</span></p></div>
        <div class="det-sec"><h4>금기 · 주의</h4><p style="color:#8A4B12">${esc(f.caution)}</p></div>
        <div class="det-sec"><h4>100처방</h4><p>${f.m100 ? `별표2 수재 «${esc(f.m100)}»` : '별표2 목록 외 — 조제 범위 확인'}</p></div>
        <div class="det-acts">
          <button type="button" class="${booked ? 'on' : ''}" data-a="book" data-id="${f.id}">${booked ? '★ 내 처방' : '☆ 내 처방'}</button>
          <button type="button" data-a="addcmp" data-id="${f.id}">비교에 담기</button>
        </div>
      </div>
    </div>`;
  }

  function renderList() {
    const rows = ranked();
    const el = listEl(), c = cntEl();
    if (!el || !c) return;
    c.textContent = rows.length;
    el.innerHTML = rows.length
      ? rows.map(rowHTML).join('')
      : `<div class="d3-empty">조건에 맞는 처방이 없습니다.<br>태그를 줄이거나 검색어를 지워 보세요.</div>`;
    const bar = root.querySelector('#d3bar');
    const btn = root.querySelector('#cbbtn');
    const names = root.querySelector('#cbnames');
    if (S.compare.length) bar.classList.add('on'); else bar.classList.remove('on');
    btn.disabled = S.compare.length !== 2;
    names.textContent = S.compare.length === 0 ? '처방을 골라 주세요'
      : S.compare.length === 1 ? `${HM.byId(S.compare[0]).name} + 1개 더`
        : `${HM.byId(S.compare[0]).name} vs ${HM.byId(S.compare[1]).name}`;
    bar.querySelector('.cb-txt span').textContent = S.compare.length === 2 ? '두 처방의 표지·약징·기간을 나란히' : '체크 2개 → 1:1 감별 보드';
  }

  function sync() {
    root.querySelectorAll('[data-a="sym"]').forEach(b => b.classList.toggle('on', S.symptoms.has(b.dataset.id)));
    root.querySelectorAll('[data-a="hy"]').forEach(b => b.classList.toggle('on', (b.dataset.id || '') === S.hy));
    root.querySelector('.only100[data-a="only100"]').classList.toggle('on', S.only100);
  }

  root.addEventListener('click', e => {
    const a = e.target.closest('[data-a]');
    if (!a) return;
    const act = a.dataset.a, id = a.dataset.id;
    if (act === 'sym') { if (S.symptoms.has(id)) S.symptoms.delete(id); else S.symptoms.add(id); sync(); renderList(); return; }
    if (act === 'hy') { S.hy = id || ''; sync(); renderList(); return; }
    if (act === 'only100') { S.only100 = !S.only100; sync(); renderList(); return; }
    if (act === 'reset') { S.symptoms.clear(); S.hy = ''; S.only100 = false; S.q = ''; root.querySelector('#d3q').value = ''; S.compare = []; sync(); renderList(); return; }
    if (act === 'cmp') {
      const i = S.compare.indexOf(id);
      if (i >= 0) S.compare.splice(i, 1);
      else { if (S.compare.length >= 2) S.compare.shift(); S.compare.push(id); }
      renderList(); return;
    }
    if (act === 'compare') { if (S.compare.length === 2) { S.drawer = true; full(); } return; }
    if (act === 'close-drawer') { S.drawer = false; S.detail = null; full(); return; }
    if (act === 'open') { S.detail = id; full(); return; }
    if (act === 'close-detail') { S.detail = null; full(); return; }
    if (act === 'book') { HM.toggleBook(id); if (S.detail) full(); renderList(); return; }
    if (act === 'addcmp') {
      if (!S.compare.includes(id)) { if (S.compare.length >= 2) S.compare.shift(); S.compare.push(id); }
      S.detail = null; full(); return;
    }
  });
  root.addEventListener('input', e => {
    if (e.target.id === 'd3q') { S.q = e.target.value; renderList(); }
  });

  function full() {
    const scroll = root.querySelector('.d3-list').scrollTop;
    root.innerHTML = `<div class="d3">
      <div class="d3-head">
        ${status}
        <div class="d3-top"><span class="d3-brand">QUICK MATCH · 辨證</span><span class="d3-live"><i></i>LIVE RANKING</span></div>
        <h1>증상을 고르면 <em>바로</em> 순위</h1>
        <div class="d3-search">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.4"/><path d="M10.8 10.8L14 14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
          <input id="d3q" type="search" placeholder="처방 · 본초 검색" autocomplete="off" value="${esc(S.q)}"><span>15</span>
        </div>
      </div>
      <div class="d3-tags">${tagRow('코·호흡', '코·호흡')}${tagRow('소화', '소화')}${tagRow('전신', '전신')}</div>
      <div class="d3-toolbar">
        <span class="d3-cnt">결과 <b id="d3cnt">15</b></span>
        <button type="button" class="only100${S.only100 ? ' on' : ''}" data-a="only100">100처방만</button>
        <button type="button" class="only100" data-a="reset">초기화</button>
        <div class="mini-seg" id="d3seg">
          <button type="button" data-a="hy" data-id="" class="${S.hy === '' ? 'on' : ''}">전체</button>
          <button type="button" data-a="hy" data-id="한" class="${S.hy === '한' ? 'on' : ''}">한</button>
          <button type="button" data-a="hy" data-id="열" class="${S.hy === '열' ? 'on' : ''}">열</button>
        </div>
      </div>
      <div class="d3-list" id="d3list"></div>
      <div class="d3-comparebar" id="d3bar">
        <div class="cb-txt"><b id="cbnames">처방을 골라 주세요</b><span>체크 2개 → 1:1 감별 보드</span></div>
        <button type="button" class="cb-btn" data-a="compare" id="cbbtn" disabled>감별 비교</button>
      </div>
      ${S.drawer ? drawerHTML() : ''}
      ${S.detail ? detailHTML() : ''}
    </div>`;
    const l = root.querySelector('#d3list');
    if (l) l.scrollTop = scroll;
    renderList();
  }

  renderList();
})();
