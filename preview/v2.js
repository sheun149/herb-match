/* herb-match v2 — 3안 리비전: 증상 셀렉터를 가로 스크롤 없이 (카테고리 탭 + 줄바꿈 칩) */
(function () {
  const HM = window.HM, esc = HM.esc;
  const root = document.getElementById('v3');
  if (!root) return;

  const S = { syms: new Set(), cat: '인기', hy: '', only100: false, onlyOtc: false, q: '', compare: [], detail: null, drawer: false, collapsed: false };

  const status = `
    <div class="stbar">
      <span>9:41</span>
      <svg width="52" height="11" viewBox="0 0 52 11" fill="none" aria-hidden="true">
        <rect x="0" y="7" width="2.6" height="4" rx="1" fill="currentColor"/><rect x="4.4" y="5" width="2.6" height="6" rx="1" fill="currentColor"/>
        <rect x="8.8" y="2.6" width="2.6" height="8.4" rx="1" fill="currentColor"/><rect x="13.2" y=".6" width="2.6" height="10.4" rx="1" fill="currentColor"/>
        <path d="M21.6 4.1a6.6 6.6 0 0 1 8.4 0M23.3 6.3a4.2 4.2 0 0 1 5 0M25 8.4a1.9 1.9 0 0 1 1.6 0" stroke="currentColor" stroke-width="1.15" stroke-linecap="round"/>
        <rect x="36.5" y="1.2" width="13" height="8.6" rx="2.4" stroke="currentColor" stroke-width=".9" opacity=".45"/><rect x="38" y="2.7" width="8.6" height="5.6" rx="1.2" fill="currentColor"/>
        <path d="M50.3 4v3.2" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" opacity=".45"/></svg>
    </div>`;

  const chev = `<svg width="9" height="9" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M2 6.5L5 3.5l3 3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  root.innerHTML = `<div class="hm">
    <div class="hm-head">
      ${status}
      <div class="hm-top"><span class="hm-brand">QUICK MATCH · 辨證</span><span class="hm-live"><i></i>LIVE RANKING</span></div>
      <h1>증상 고르면 <em>바로</em> 순위<span>100처방+4</span></h1>
      <div class="hm-search">
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.4"/><path d="M10.8 10.8L14 14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
        <input id="hmq" type="search" placeholder="처방 · 본초 검색 (예: 마황, 두통)" autocomplete="off">
        <span class="q-cnt" id="hmqcnt">104</span>
      </div>
    </div>

    <div class="hm-pick" id="hmpick">
      <div class="hm-pickbar">
        <span class="pk-label">증상</span>
        <span class="pk-sel" id="hmsel">골라 주세요</span>
        <button type="button" class="pk-clear" data-a="clear-sym" id="hmclear" hidden>해제</button>
        <button type="button" class="pk-toggle" data-a="toggle-pick" id="hmtoggle">접기 ${chev}</button>
      </div>
      <div class="hm-pickbody">
        <div class="hm-tabs" id="hmtabs"></div>
        <div class="hm-chips" id="hmchips"></div>
      </div>
    </div>

    <div class="hm-tools">
      <span class="hm-cnt">결과 <b id="hmcnt">104</b></span>
      <span class="sp"></span>
      <button type="button" data-a="only100" id="hmonly">백처방만</button>
      <button type="button" data-a="onlyotc" id="hmonlyotc">OTC만</button>
      <div class="hm-seg" id="hmseg">
        <button type="button" data-a="hy" data-id="" class="on">전체</button>
        <button type="button" data-a="hy" data-id="한">한</button>
        <button type="button" data-a="hy" data-id="열">열</button>
      </div>
      <button type="button" data-a="reset">초기화</button>
    </div>

    <div class="hm-list" id="hmlist"></div>

    <div class="hm-cbar" id="hmcbar">
      <div class="cb"><b id="hmcbnames">처방을 골라 주세요</b><span>체크 2개 → 1:1 감별</span></div>
      <button type="button" class="go" data-a="compare" id="hmcbbtn" disabled>감별 비교</button>
    </div>
  </div>`;

  const $ = s => root.querySelector(s);

  /* ── 증상 셀렉터 ── */
  function tabsHTML() {
    const selGroups = new Set();
    S.syms.forEach(id => { const s = HM.SYMPTOMS.find(x => x.id === id); if (s) selGroups.add(s.group); });
    return HM.GROUPS.map(g => {
      const on = g.id === S.cat;
      const has = g.id === '인기' ? S.syms.size > 0 : selGroups.has(g.id);
      return `<button type="button" class="hm-tab${on ? ' on' : ''}" data-a="cat" data-id="${g.id}" aria-pressed="${on}">${esc(g.label)}${has ? '<i class="dot"></i>' : ''}</button>`;
    }).join('');
  }
  function chipsHTML() {
    const list = S.cat === '인기'
      ? HM.POPULAR.map(id => HM.SYMPTOMS.find(s => s.id === id))
      : HM.SYMPTOMS.filter(s => s.group === S.cat);
    return list.filter(Boolean).map(s =>
      `<button type="button" class="hm-chip${S.syms.has(s.id) ? ' on' : ''}" data-a="sym" data-id="${s.id}" aria-pressed="${S.syms.has(s.id)}">${esc(s.label)}</button>`
    ).join('');
  }
  function renderPicker() {
    const tabs = $('#hmtabs'), chips = $('#hmchips'), sel = $('#hmsel'), clear = $('#hmclear'), pick = $('#hmpick'), toggle = $('#hmtoggle');
    tabs.innerHTML = tabsHTML();
    chips.innerHTML = chipsHTML();
    const n = S.syms.size;
    if (n === 0) { sel.textContent = '골라 주세요'; sel.classList.remove('on'); }
    else {
      const names = Array.from(S.syms).slice(0, 2).map(HM.symLabel);
      sel.innerHTML = `<b>${n}개 선택</b> · ${esc(names.join(' · '))}${n > 2 ? ` 외 ${n - 2}` : ''}`;
      sel.classList.add('on');
    }
    clear.hidden = n === 0;
    pick.classList.toggle('collapsed', S.collapsed);
    toggle.innerHTML = (S.collapsed ? '펼치기 ' : '접기 ') + chev;
  }

  /* ── 랭킹 ── */
  function selection() {
    return { symptoms: Array.from(S.syms), han: S.hy === '한' ? 'han' : S.hy === '열' ? 'heat' : 'mid', xu: 'mid', flags: [] };
  }
  function visible() {
    const scored = S.syms.size > 0;
    let rows = scored
      ? HM.rank(selection())
      : HM.FORMULAS.map((f, i) => ({ f, idx: i, total: 0, matched: [], primaryHits: 0, hanFit: 'mid', alerts: [], stop: false }));
    rows = rows.filter(r => (!S.only100 || r.f.m100) && (!S.onlyOtc || r.f.otc || r.f.otcMod || r.f.otcSame) && (!S.hy || r.f.hy === S.hy));
    const q = S.q.trim();
    if (q) {
      rows = rows.filter(r => [r.f.name, r.f.hanja, r.f.sub, r.f.signature, r.f.core, r.f.cat]
        .concat(r.f.herbs.map(h => h[0])).join(' ').includes(q));
    } else if (scored) {
      rows = rows.filter(r => r.matched.length > 0);
    }
    if (!scored) {
      rows.sort((a, b) => {
        const an = a.f.no == null ? 999 : a.f.no, bn = b.f.no == null ? 999 : b.f.no;
        return an - bn;
      });
    }
    return rows;
  }
  function whyText(r) {
    if (!S.syms.size) return r.f.signature;
    if (r.matched.length) {
      const labels = r.matched.slice(0, 2).map(HM.symLabel);
      return `${labels.join(' · ')}${r.matched.length > 2 ? ` 외 ${r.matched.length - 2}` : ''} 일치`;
    }
    return r.f.signature;
  }
  function rowHTML(r, i) {
    const f = r.f, on = S.compare.includes(f.id), scored = S.syms.size > 0;
    const rank = scored ? i + 1 : (f.no == null ? '외' : f.no);
    const axis = (HM.AXES.find(a => a.id === f.axis) || {}).label || '';
    return `<div class="hm-row${i === 0 && scored ? ' first' : ''}" data-id="${f.id}">
      <button type="button" class="hm-row-main" data-a="open" data-id="${f.id}" aria-label="${esc(f.name)} 상세">
        <span class="hm-rank">${rank}</span>
        <span class="hm-rbody">
          <span class="hm-rname"><b>${esc(f.name)}</b><em>${esc(f.hanja)}</em></span>
          <span class="hm-rwhy">${esc(whyText(r))}</span>
          <span class="hm-rmeta">${HM.badge(f)}<span class="bd bd-soft">${esc(axis)}</span><span class="bd bd-soft">${esc(f.hy)}</span></span>
        </span>
        ${scored ? `<span class="hm-rs"><span class="num"><b>${r.total}</b><i>%</i></span><span class="bar"><i style="width:${r.total}%"></i></span></span>` : `<span class="hm-go" aria-hidden="true">›</span>`}
      </button>
      <button type="button" class="hm-cmp${on ? ' on' : ''}" data-a="cmp" data-id="${f.id}" aria-pressed="${on}" aria-label="${esc(f.name)} 비교 선택"><i></i><span>비교</span></button>
    </div>`;
  }
  function renderList() {
    const rows = visible(), list = $('#hmlist');
    $('#hmcnt').textContent = rows.length;
    $('#hmqcnt').textContent = rows.length;
    if (!rows.length) {
      list.innerHTML = `<div class="hm-empty"><b>조건에 맞는 처방이 없습니다</b>태그를 줄이거나 검색어를 지워 보세요.</div>`;
    } else {
      list.innerHTML = rows.map(rowHTML).join('') +
        `<p class="hm-foot-note">구성·용법은 보건복지부 고시 「한약처방의 종류 및 조제방법에 관한 규정」 별표2를 따랐습니다. 해설은 학습용이며 진단·처방 도구가 아닙니다.</p>`;
    }
    const bar = $('#hmcbar'), btn = $('#hmcbbtn'), names = $('#hmcbnames');
    bar.classList.toggle('on', S.compare.length > 0);
    btn.disabled = S.compare.length !== 2;
    names.textContent = S.compare.length === 0 ? '처방을 골라 주세요'
      : S.compare.length === 1 ? `${HM.byId(S.compare[0]).name} + 1개 더`
        : `${HM.byId(S.compare[0]).name} vs ${HM.byId(S.compare[1]).name}`;
    bar.querySelector('.cb span').textContent = S.compare.length === 2 ? '두 처방의 표지·군약·한열을 나란히' : '체크 2개 → 1:1 감별';
  }

  /* ── 상세 ── */
  const BATCH = new Set(['f48', 'f62', 'f64', 'f70']);
  const isBatch = f => BATCH.has(f.id);

  function openDetail(id) {
    const f = HM.byId(id);
    if (!f) return;
    closeDetail();
    S.detail = id;
    const booked = HM.isBooked(f.id);
    const el = document.createElement('div');
    el.className = 'hm-sheet';
    el.id = 'hmsheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', `${f.name} 상세`);
    el.innerHTML = `
      <div class="sh-head">
        <div class="sh-nav">
          <button type="button" data-a="close-detail" aria-label="닫기">‹</button>
          <span>${f.m100 ? `별표2 ${esc(f.m100)} · 백처방` : '별표2 목록 외 · 백처방 외'}${f.otc ? ' · OTC' : f.otcMod ? ' · 가미·변방 OTC' : f.otcSame ? ' · 동일 구성 OTC' : ''}</span>
          <button type="button" data-a="book" data-id="${f.id}" aria-pressed="${booked}" aria-label="내 처방">${booked ? '★' : '☆'}</button>
        </div>
        <h2>${esc(f.name)}<em>${esc(f.hanja)}</em></h2>
        <p class="sh-sub">${esc(f.sub)} · 군약 ${esc(f.core)}</p>
        <p class="sh-sig">${esc(f.signature)}</p>
      </div>
      <div class="sh-body">
        <div class="sh-sec"><h4>표지 증상</h4><div class="sh-tags">${f.signs.map(s => `<span>${esc(s)}</span>`).join('')}</div></div>
        <div class="sh-sec"><h4>구성 · 병리</h4><p>${esc(f.path)}</p></div>
        <div class="sh-sec"><h4>약재 ${f.herbs.length}味 · ${isBatch(f) ? '원방 배합량' : '1첩'}</h4><div class="hm-herbs">${f.herbs.map(h => `<div class="hm-hrow"><b>${esc(h[0])}</b><i>${esc(h[1])}</i><span>${esc(h[2])}</span></div>`).join('')}</div></div>
        <div class="sh-sec"><h4>복용 · 기간</h4><p>${esc(f.dose)}<br>${esc(f.period)}</p></div>
        <div class="sh-sec"><h4>응용 · 중단</h4><p>${esc(f.modify)}<br><span class="muted">${esc(f.stop)}</span></p></div>
        <div class="sh-sec warn"><h4>금기 · 주의</h4><p>${esc(f.caution)}</p></div>
        <div class="sh-sec"><h4>출전 · 백처방</h4><p>${esc(f.src)}<br>${f.m100 ? `별표2 수재 — ${esc(f.m100)}` : '별표2 100처방 목록 외 — 조제 범위 확인'}</p></div>
        <div class="sh-sec"><h4>일반의약품(OTC) 여부</h4><p>${f.otc
          ? `일반의약품 완제품이 나와 있습니다${f.otcEx && f.otcEx.length ? ` — 예: ${f.otcEx.map(esc).join(' · ')}` : ''}. 처방전 없이 약국에서 살 수 있다는 뜻이며, 복용 전 금기 확인은 그대로 필요합니다.`
          : f.otcMod
            ? `<b>가미·변방으로 일반의약품 있음</b> — 원방 〈${esc(f.name)}〉 그대로의 완제품은 없고, 가미·변방(${f.otcMod.map(esc).join(' · ')})으로 나와 있습니다. 가미·변방은 구성이 달라 원방과 같은 처방으로 보지 않습니다.`
            : f.otcSame
              ? `<b>동일 구성 OTC</b> — 구성이 같은 완제품이 다른 이름·제형(${f.otcSame.map(esc).join(' · ')})으로 일반의약품에 나와 있습니다.`
              : '일반의약품 완제품 허가가 확인되지 않았습니다(전문의약품이거나 조제하는 처방).'}${f.otcNote ? `<br><span class="muted">${esc(f.otcNote)}</span>` : ''}</p></div>
        <p class="sh-note">한약조제지침서 별표2는 처방 가감을 인정하지 않습니다(소아·노인 용량 감량만). 이 사전은 학습용이며 진단·처방 도구가 아닙니다.</p>
      </div>
      <div class="sh-foot">
        <button type="button" class="${booked ? 'on' : ''}" data-a="book" data-id="${f.id}">${booked ? '★ 내 처방' : '☆ 내 처방'}</button>
        <button type="button" class="primary" data-a="addcmp" data-id="${f.id}">비교에 담기</button>
      </div>`;
    root.querySelector('.hm').appendChild(el);
    const body = el.querySelector('.sh-body');
    body.scrollTop = 0;
  }
  function closeDetail() {
    const el = root.querySelector('#hmsheet');
    if (el) el.remove();
    S.detail = null;
  }

  /* ── 감별 드로어 ── */
  function openDrawer() {
    if (S.compare.length !== 2) return;
    closeDrawer();
    S.drawer = true;
    const a = HM.byId(S.compare[0]), b = HM.byId(S.compare[1]);
    const rows = HM.compareRows(a, b);
    const diffKeys = ['표지', '군약', '한열 / 허실', '병리 축'];
    const wrap = document.createElement('div');
    wrap.id = 'hmdrawerwrap';
    wrap.innerHTML = `
      <div class="hm-scrim" data-a="close-drawer"></div>
      <div class="hm-drawer" role="dialog" aria-label="1대1 감별">
        <div class="dw-head">
          <div class="dw-top"><span>1 : 1 DIFFERENTIAL · 鑑別</span><button type="button" data-a="close-drawer" aria-label="닫기">✕</button></div>
          <div class="dw-names">
            <b>${esc(a.name)}<em>${esc(a.hanja)}</em></b>
            <span class="vs">VS</span>
            <b>${esc(b.name)}<em>${esc(b.hanja)}</em></b>
          </div>
        </div>
        <div class="dw-body">
          <p class="dw-note">${esc(HM.pairNote(a.id, b.id))}</p>
          <div class="dw-table">${rows.map(r => `<div class="dw-row${diffKeys.includes(r[0]) && r[1] !== r[2] ? ' diff' : ''}"><span class="dl">${esc(r[0])}</span><p>${esc(r[1])}</p><p>${esc(r[2])}</p></div>`).join('')}</div>
        </div>
        <div class="dw-foot"><button type="button" data-a="close-drawer">닫고 계속 고르기</button></div>
      </div>`;
    root.querySelector('.hm').appendChild(wrap);
  }
  function closeDrawer() {
    const el = root.querySelector('#hmdrawerwrap');
    if (el) el.remove();
    S.drawer = false;
  }

  /* ── 이벤트 ── */
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-a]');
    if (!a) return;
    const act = a.dataset.a, id = a.dataset.id;
    if (act === 'sym') {
      if (S.syms.has(id)) S.syms.delete(id); else S.syms.add(id);
      renderPicker(); renderList();
      const list = $('#hmlist'); if (list) list.scrollTop = 0;
      return;
    }
    if (act === 'cat') { S.cat = id; renderPicker(); return; }
    if (act === 'toggle-pick') { S.collapsed = !S.collapsed; renderPicker(); return; }
    if (act === 'clear-sym') { S.syms.clear(); renderPicker(); renderList(); return; }
    if (act === 'hy') {
      S.hy = id || '';
      root.querySelectorAll('[data-a="hy"]').forEach(b => b.classList.toggle('on', (b.dataset.id || '') === S.hy));
      renderList(); return;
    }
    if (act === 'only100') { S.only100 = !S.only100; $('#hmonly').classList.toggle('on', S.only100); renderList(); return; }
    if (act === 'onlyotc') {
      S.onlyOtc = !S.onlyOtc;
      const b = $('#hmonlyotc');
      b.classList.toggle('on', S.onlyOtc);
      b.textContent = S.onlyOtc ? 'OTC만 · 가미·변방 포함' : 'OTC만';
      b.setAttribute('aria-pressed', String(S.onlyOtc));
      renderList(); return;
    }
    if (act === 'reset') {
      S.syms.clear(); S.hy = ''; S.only100 = false; S.onlyOtc = false; S.q = ''; S.compare = [];
      $('#hmq').value = '';
      root.querySelectorAll('[data-a="hy"]').forEach(b => b.classList.toggle('on', (b.dataset.id || '') === ''));
      $('#hmonly').classList.remove('on');
      $('#hmonlyotc').classList.remove('on');
      $('#hmonlyotc').textContent = 'OTC만';
      renderPicker(); renderList(); return;
    }
    if (act === 'cmp') {
      const i = S.compare.indexOf(id);
      if (i >= 0) S.compare.splice(i, 1);
      else { if (S.compare.length >= 2) S.compare.shift(); S.compare.push(id); }
      renderList(); return;
    }
    if (act === 'compare') { openDrawer(); return; }
    if (act === 'close-drawer') { closeDrawer(); return; }
    if (act === 'open') { openDetail(id); return; }
    if (act === 'close-detail') { closeDetail(); return; }
    if (act === 'book') { HM.toggleBook(id); if (S.detail) openDetail(S.detail); renderList(); return; }
    if (act === 'addcmp') {
      if (!S.compare.includes(id)) { if (S.compare.length >= 2) S.compare.shift(); S.compare.push(id); }
      closeDetail(); renderList(); return;
    }
  });
  root.addEventListener('input', e => {
    if (e.target.id === 'hmq') { S.q = e.target.value; renderList(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (root.querySelector('#hmdrawerwrap')) closeDrawer();
    else if (S.detail) closeDetail();
  });

  renderPicker();
  renderList();
})();
