/* 1안 — 클리니컬 스텝 매처 */
(function () {
  const HM = window.HM, esc = HM.esc;
  const root = document.getElementById('v1');
  const TOTAL = 5;
  const S = {
    step: 0, group: '코·호흡', symptoms: new Set(), han: null, xu: null,
    flags: new Set(), stomach: null, sheet: null, sheetAnim: false, scroll: 0
  };
  const GROUPS = ['코·호흡', '소화', '전신'];
  const HAN = [
    { id: 'han', t: '찬바람·찬 것에 더 아파요', d: '손발이 차고 따뜻하면 편해짐', g: '❄' },
    { id: 'heat', t: '열감·충혈 쪽이에요', d: '얼굴이 달고 찬물이 당김', g: '☀' },
    { id: 'mid', t: '어느 쪽도 아니에요', d: '한열이 뚜렷하지 않음', g: '◐' }
  ];
  const XU = [
    { id: 'heo', t: '쉽게 지치고 잘 체해요', d: '허증 — 보하면서 풀어야' },
    { id: 'mid', t: '보통이에요', d: '' },
    { id: 'sil', t: '힘 있고 맥이 세요', d: '실증 — 막힌 것을 먼저' }
  ];
  const STOMACH = [{ id: 'weak', t: '잘 체하고 변이 무른 편' }, { id: 'mid', t: '보통' }, { id: 'strong', t: '튼튼한 편' }];
  const SWEAT = [{ id: 'no_sweat', t: '땀이 없어요' }, { id: 'sweating', t: '땀이 많아요' }, { id: '', t: '보통이에요' }];
  const COMPANY = ['headache', 'dizziness', 'drowsy_after_meal', 'body_ache', 'thirsty', 'bitter_mouth', 'cold_hands', 'insomnia', 'palpitation', 'hot_flush', 'neck_stiff'];
  const TIPS = {
    0: '주증상 2~3개면 충분합니다. 코·소화·전신을 섞어 고르면 감별이 더 정확해져요.',
    1: '찬바람·찬 음식에 더 아프면 한증, 얼굴이 달고 충혈되면 열증 쪽으로 봅니다.',
    2: '쉽게 지치고 변이 무르면 허증, 맥이 세고 배가 팽만하면 실증입니다.',
    3: '두통·식후 졸림·손발 냉증 같은 동반증상이 처방을 가르는 결정적 단서가 됩니다.',
    4: '마황 민감·혈압약은 마황 함유 처방을 자동으로 아래로 내리고 경고를 답니다.'
  };
  function tip(n) { return `<div class="tipcard"><span>i</span><p>${TIPS[n]}</p></div>`; }
  const agenda = `<div class="agenda-line"><b>다음</b><span>02 한열·땀</span><i>→</i><span>03 허실·위장</span><i>→</i><span>04 동반</span><i>→</i><span>05 금기</span><i>→</i><span>결과</span></div>`;

  function syms(group) { return HM.SYMPTOMS.filter(s => s.group === group); }
  function results() {
    return HM.rank({ symptoms: Array.from(S.symptoms), han: S.han || 'mid', xu: S.xu || 'mid', flags: Array.from(S.flags) });
  }
  function canNext() {
    if (S.step === 0) return S.symptoms.size > 0;
    if (S.step === 1) return !!S.han;
    return true;
  }

  /* ── 조각들 ── */
  const statusBar = (dark) => `
    <div class="stbar ${dark ? 'is-dark' : ''}">
      <span class="st-time">9:41</span>
      <span class="st-icons"><i class="ic-signal"></i><i class="ic-wifi"></i><i class="ic-batt"></i></span>
    </div>`;

  function chip(id, label, on, act, extra) {
    return `<button type="button" class="chip${on ? ' on' : ''}${extra || ''}" data-act="${act}" data-id="${id}">
      ${on ? '<span class="tick">✓</span>' : ''}${esc(label)}</button>`;
  }

  function stepHead(no, kicker, title, sub) {
    return `<div class="d1-kicker"><span>${no}</span>${esc(kicker)}</div>
      <h2 class="d1-title">${title}</h2>
      <p class="d1-sub">${sub}</p>`;
  }

  function body() {
    if (S.step === 0) {
      return `<div class="d1-pad">${stepHead('01', '주증상', '지금 가장 불편한 곳은?', '최대 4개까지. 코·소화·전신 중 먼저 고르세요.')
        }<div class="seg">${GROUPS.map(g => `<button type="button" data-act="group" data-id="${g}" class="${S.group === g ? 'on' : ''}">${g}<em>${syms(g).length}</em></button>`).join('')}</div>
        <div class="chips">${syms(S.group).map(s => chip(s.id, s.label, S.symptoms.has(s.id), 'sym', ' lg')).join('')}</div>
        <div class="pickline"><span>${S.symptoms.size}개 선택</span>${S.symptoms.size ? Array.from(S.symptoms).map(id => `<button type="button" class="pill-x" data-act="sym" data-id="${id}">${esc(HM.symLabel(id))}<i>✕</i></button>`).join('') : '<em>아직 없음</em>'}</div>
        ${tip(0)}${agenda}</div>`;
    }
    if (S.step === 1) {
      return `<div class="d1-pad">${stepHead('02', '한열', '몸은 어느 쪽에 가까운가요?', '찬바람에 악화되는지, 열감·충혈이 있는지가 처방의 방향을 가릅니다.')
        }<div class="optlist">${HAN.map(o => `<button type="button" class="opt${S.han === o.id ? ' on' : ''}" data-act="han" data-id="${o.id}">
          <span class="opt-g">${o.g}</span><span class="opt-t">${o.t}</span><span class="opt-d">${o.d}</span><span class="opt-r"></span></button>`).join('')}</div>
        <h3 class="d1-mini">땀은 어떤가요?</h3>
        <div class="chips">${SWEAT.map(o => chip(o.id || 'none', o.t, o.id ? S.symptoms.has(o.id) : (!S.symptoms.has('no_sweat') && !S.symptoms.has('sweating')), 'sweat')).join('')}</div>
        ${tip(1)}</div>`;
    }
    if (S.step === 2) {
      return `<div class="d1-pad">${stepHead('03', '허실 · 위장', '체력과 위장은 어떠세요?', '같은 증상도 허한 사람에게는 보하고, 실한 사람에게는 풀어야 합니다.')
        }<h3 class="d1-mini">평소 체력</h3>
        <div class="xulist">${XU.map(o => `<button type="button" class="xu${S.xu === o.id ? ' on' : ''}" data-act="xu" data-id="${o.id}"><b>${o.t}</b>${o.d ? `<span>${o.d}</span>` : ''}</button>`).join('')}</div>
        <h3 class="d1-mini">위장</h3>
        <div class="chips">${STOMACH.map(o => chip(o.id, o.t, S.stomach === o.id, 'stomach')).join('')}</div>
        <p class="d1-fine">‘잘 체한다’를 고르면 위장 자극이 있는 처방에 주의 표시가 붙습니다.</p>
        ${tip(2)}</div>`;
    }
    if (S.step === 3) {
      return `<div class="d1-pad">${stepHead('04', '동반증상', '함께 오는 증상이 있나요?', '하나도 없으면 넘어가도 됩니다. 감별에 결정적인 단서가 됩니다.')
        }<div class="chips">${COMPANY.map(id => chip(id, HM.symLabel(id), S.symptoms.has(id), 'sym')).join('')}</div>
        ${tip(3)}</div>`;
    }
    if (S.step === 4) {
      return `<div class="d1-pad">${stepHead('05', '금기 · 특이사항', '복용에 주의할 점이 있나요?', '해당하는 것이 있으면 결과에서 경고로 표시하고, 필요하면 처방을 아래로 내립니다.')
        }<div class="chips">${HM.FLAGS.map(f => chip(f.id, f.label, S.flags.has(f.id), 'flag', ' lg')).join('')}</div>
        <button type="button" class="nonebtn${S.flags.size === 0 ? ' on' : ''}" data-act="flags-none">해당 없음</button>
        ${tip(4)}<p class="d1-fine">이 앱은 변증 공부용입니다. 실제 처방·용량은 진찰과 조제 기준을 따릅니다.</p>
        </div>`;
    }
    return resultBody();
  }

  function alertHTML(list) {
    if (!list.length) return '';
    return list.map(a => `<div class="alert ${a.level}"><span class="alert-ic">${a.level === 'stop' ? '!' : '△'}</span><p>${esc(a.msg)}</p></div>`).join('');
  }

  function resultBody() {
    const R = results();
    const top = R[0], f = top.f;
    const second = R[1];
    const maxDose = Math.max.apply(null, f.herbs.map(h => h[1]));
    const herbs = f.herbs.slice(0, 5);
    const reasons = HM.reasons(top, { symptoms: Array.from(S.symptoms), han: S.han || 'mid', xu: S.xu || 'mid' });
    return `<div class="d1-pad res">
      <div class="res-hero" data-act="sheet" data-id="${f.id}">
        <div class="res-top">
          <div class="ring" style="--p:${top.total}">
            <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="bg"></circle><circle cx="22" cy="22" r="19" class="fg" style="stroke-dashoffset:${(119.4 * (1 - top.total / 100)).toFixed(1)}"></circle></svg>
            <b>${top.total}<i>%</i></b>
          </div>
          <div class="res-id">
            <span class="res-rank">1순위 적합</span>
            <h2>${esc(f.name)}</h2>
            <p>${esc(f.hanja)} · ${esc(f.sub.split(' · ')[0])}</p>
          </div>
        </div>
        <div class="res-badges">${HM.badge(f)}<span class="bd bd-soft">${esc(f.cat)}</span><span class="bd bd-soft">${esc(f.hy)}증</span><span class="bd bd-soft">${f.xu === '허' ? '허증' : f.xu === '실' ? '실증' : '허실 중간'}</span></div>
        <p class="res-sig">“${esc(f.signature)}”</p>
        <div class="why">${reasons.map(r => `<span>${esc(r)}</span>`).join('')}</div>
        ${alertHTML(top.alerts)}
      </div>

      <div class="block">
        <div class="block-h"><h4>약재 구성</h4><span>1첩 · 군약 ${esc(f.core)}</span></div>
        <div class="herbs">${herbs.map(h => `<div class="hrow"><span class="hn">${esc(h[0])}</span><span class="hb"><i style="width:${Math.round(h[1] / maxDose * 100)}%"></i></span><span class="hg">${h[1]}g</span></div><p class="hrole">${esc(h[2])}</p>`).join('')}</div>
      </div>

      <div class="block">
        <div class="block-h"><h4>1:1 감별</h4><span>vs ${esc(second.f.name)}</span></div>
        <p class="differ">${esc(HM.pairNote(f.id, second.f.id))}</p>
      </div>

      <div class="twocol">
        <div><b>복용</b><p>${esc(f.dose)}</p></div>
        <div><b>기간</b><p>${esc(f.period.split('.')[0])}</p></div>
      </div>

      <div class="block-h next-h"><h4>다음 후보</h4><span>${R.length - 1}처방</span></div>
      <div class="nextlist">${R.slice(1, 4).map(r => `<button type="button" class="nextrow" data-act="sheet" data-id="${r.f.id}"><span class="nr-score">${r.total}</span><span class="nr-main"><b>${esc(r.f.name)}</b><em>${esc(r.f.signature)}</em></span>${HM.badge(r.f)}</button>`).join('')}</div>
      <p class="d1-fine">매칭은 문진 답변과 처방 표지의 겹침을 계산한 참고값입니다. 진찰·감별이 우선입니다.</p>
    </div>`;
  }

  function sheet() {
    if (!S.sheet) return '';
    const f = HM.byId(S.sheet);
    if (!f) return '';
    const R = results();
    const mine = R.find(r => r.f.id === f.id);
    const other = R.find(r => r.f.id !== f.id) || { f: HM.FORMULAS.find(x => x.id !== f.id) };
    const booked = HM.isBooked(f.id);
    const note = HM.notes()[f.id] || '';
    return `<div class="d1-scrim" data-act="close-sheet"></div>
    <div class="sheet${S.sheetAnim ? '' : ' noanim'}" role="dialog" aria-label="${esc(f.name)} 상세">
      <div class="sheet-grab"></div>
      <div class="sheet-head">
        <div><span class="sheet-kicker">처방 상세 · ${mine ? mine.total + '%' : '사전'}</span><h3>${esc(f.name)} <em>${esc(f.hanja)}</em></h3></div>
        <button type="button" class="xbtn" data-act="close-sheet" aria-label="닫기">✕</button>
      </div>
      <div class="sheet-body">
        <div class="res-badges">${HM.badge(f)}<span class="bd bd-soft">${esc(f.axis === 'energy' ? '에너지' : f.axis === 'heat' ? '체열' : f.axis === 'fluid' ? '체액' : f.axis === 'circ' ? '순환' : '형체')}</span><span class="bd bd-soft">${esc(f.hy)}증 · ${f.xu === '허' ? '허증' : f.xu === '실' ? '실증' : '허실 중간'}</span></div>
        <p class="sheet-sig">${esc(f.signature)}</p>
        ${mine ? alertHTML(mine.alerts) : ''}
        <h4>병리</h4><p class="p">${esc(f.path)}</p>
        <h4>문진</h4><ul class="asks">${f.ask.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
        <h4>약재 <span>1첩 기준</span></h4>
        <div class="herbtable">${f.herbs.map(h => `<div class="htr"><b>${esc(h[0])}</b><span>${h[1]}g</span><p>${esc(h[2])}</p></div>`).join('')}</div>
        <h4>복용 · 기간</h4><p class="p"><b>${esc(f.dose)}</b><br>${esc(f.period)}</p>
        <h4>중단 기준</h4><p class="p">${esc(f.stop)}</p>
        <h4>가감</h4><p class="p">${esc(f.modify)}</p>
        <h4>금기 · 주의</h4><p class="p warnp">${esc(f.caution)}</p>
        <h4>1:1 감별 <span>vs ${esc(other.f.name)}</span></h4>
        <p class="p">${esc(HM.pairNote(f.id, other.f.id))}</p>
        <h4>내 메모</h4>
        <textarea class="note" data-note="${f.id}" placeholder="이 처방을 내 환자·가족에게 쓸 때 기억할 점, 감별 기준…">${esc(note)}</textarea>
        <button type="button" class="bookbtn${booked ? ' on' : ''}" data-act="book" data-id="${f.id}">${booked ? '★ 내 처방에 담김' : '☆ 내 처방에 담기'}</button>
        <p class="d1-fine">100처방 뱃지는 보건복지부 고시 별표2 대조(수재명 ${f.m100 ? '«' + esc(f.m100) + '»' : '없음'}). 조제 범위일 뿐 안전성 판단이 아닙니다.</p>
      </div>
    </div>`;
  }

  function render(keep) {
    const b = root.querySelector('.d1-body');
    const prev = keep && b ? b.scrollTop : 0;
    const R = results();
    const head = S.step < TOTAL
      ? `<header class="d1-head">
          <div class="d1-bar">
            <button type="button" class="iconbtn" data-act="back" aria-label="뒤로" ${S.step === 0 ? 'disabled' : ''}>‹</button>
            <div class="d1-ht"><b>처방 매칭</b><span>${S.step + 1} / ${TOTAL} 문항</span></div>
            <button type="button" class="txtbtn" data-act="restart">처음으로</button>
          </div>
          <div class="d1-prog"><i style="width:${(S.step / TOTAL * 100).toFixed(1)}%"></i></div>
        </header>`
      : `<header class="d1-head reshead">
          <div class="d1-bar">
            <button type="button" class="iconbtn" data-act="back" aria-label="뒤로">‹</button>
            <div class="d1-ht"><b>매칭 결과</b><span>5문항 · ${Array.from(S.symptoms).length}개 증상</span></div>
            <button type="button" class="txtbtn" data-act="restart">다시 문진</button>
          </div>
          <div class="d1-prog done"><i style="width:100%"></i></div>
        </header>`;
    const foot = S.step < TOTAL
      ? `<div class="d1-foot"><button type="button" class="cta" data-act="next" ${canNext() ? '' : 'disabled'}>${S.step === TOTAL - 1 ? '결과 보기' : '다음'}<i>→</i></button></div>`
      : `<div class="d1-foot split"><button type="button" class="ghost" data-act="restart">다시 문진</button><button type="button" class="cta" data-act="sheet" data-id="${R[0].f.id}">처방 상세 보기</button></div>`;
    root.innerHTML = `<div class="d1">
      ${statusBar(false)}
      ${head}
      <div class="d1-body">${body()}</div>
      ${foot}
      ${sheet()}
    </div>`;
    const nb = root.querySelector('.d1-body');
    if (nb) nb.scrollTop = prev;
    S.sheetAnim = false;
  }

  function toggleSet(set, id) { if (set.has(id)) set.delete(id); else set.add(id); }

  root.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act, id = el.dataset.id;
    if (act === 'group') { S.group = id; render(); return; }
    if (act === 'sym') {
      if (!S.symptoms.has(id) && S.symptoms.size >= 4 && S.step === 0) { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 320); return; }
      toggleSet(S.symptoms, id); render(true); return;
    }
    if (act === 'sweat') {
      const had = id && id !== 'none' && S.symptoms.has(id);
      S.symptoms.delete('no_sweat'); S.symptoms.delete('sweating');
      if (id && id !== 'none' && !had) S.symptoms.add(id);
      render(true); return;
    }
    if (act === 'han') { S.han = id; render(true); return; }
    if (act === 'xu') { S.xu = id; render(true); return; }
    if (act === 'stomach') {
      if (S.stomach === id && id !== 'weak') S.stomach = null;
      else S.stomach = id;
      if (S.stomach === 'weak') S.flags.add('stomach'); else S.flags.delete('stomach');
      render(true); return;
    }
    if (act === 'flag') { toggleSet(S.flags, id); render(true); return; }
    if (act === 'flags-none') { S.flags.clear(); render(true); return; }
    if (act === 'next') { S.step = Math.min(TOTAL, S.step + 1); render(); return; }
    if (act === 'back') { S.step = Math.max(0, S.step - 1); render(); return; }
    if (act === 'restart') { S.step = 0; render(); return; }
    if (act === 'sheet') { S.sheet = id; S.sheetAnim = true; render(true); return; }
    if (act === 'close-sheet') { S.sheet = null; render(true); return; }
    if (act === 'book') { const on = HM.toggleBook(id); el.classList.toggle('on', on); el.textContent = on ? '★ 내 처방에 담김' : '☆ 내 처방에 담기'; return; }
  });

  root.addEventListener('input', e => {
    const t = e.target.closest('textarea[data-note]');
    if (!t) return;
    HM.setNote(t.dataset.note, t.value);
  });

  render();
})();
