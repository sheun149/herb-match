/* herb-match · 변증 사전 데이터 (시안용 샘플 15처방)
   100처방 뱃지 기준: 「한약처방의 종류 및 조제방법에 관한 규정」 별표2 (100처방) 대조
   — 수재: 갈근탕(3) 소청룡탕(51) 형개연교탕(97) 인삼패독산(82) 평위산(96)
            반하사심탕(28) 육군자탕(74) 보중익기탕(35) 귀비탕(10) 쌍화탕(61) 사군자탕(38)
   — 외: 신이청폐탕 · 갈근탕가천궁신이 · 은교산 · 대화중음
*/
window.HM = (function () {
  const SYMPTOMS = [
    { id: 'nasal_block', label: '코막힘·점막부종', group: '코·호흡' },
    { id: 'clear_rhinorrhea', label: '맑은 콧물', group: '코·호흡' },
    { id: 'sneeze', label: '재채기·코 가려움', group: '코·호흡' },
    { id: 'yellow_rhinorrhea', label: '누런 콧물·후비루', group: '코·호흡' },
    { id: 'face_pressure', label: '얼굴 압박·축농증', group: '코·호흡' },
    { id: 'sore_throat', label: '인후통', group: '코·호흡' },
    { id: 'cough', label: '기침·가래', group: '코·호흡' },
    { id: 'dyspepsia', label: '소화불량·더부룩', group: '소화' },
    { id: 'appetite_no', label: '식욕 저하', group: '소화' },
    { id: 'nausea', label: '구역·울렁', group: '소화' },
    { id: 'loose_stool', label: '묽은 변·설사', group: '소화' },
    { id: 'reflux', label: '속쓰림·명치 답답', group: '소화' },
    { id: 'bitter_mouth', label: '입 쓴맛·쓴물', group: '소화' },
    { id: 'fatigue', label: '피로·기력저하', group: '전신' },
    { id: 'drowsy_after_meal', label: '식후 졸림·머리 무거움', group: '전신' },
    { id: 'insomnia', label: '불면·얕은 잠', group: '전신' },
    { id: 'palpitation', label: '심계·건망', group: '전신' },
    { id: 'cold_hands', label: '손발 냉증', group: '전신' },
    { id: 'body_ache', label: '몸살·근육통', group: '전신' },
    { id: 'dizziness', label: '어지럼', group: '전신' },
    { id: 'thirsty', label: '갈증·입 마름', group: '전신' },
    { id: 'hot_flush', label: '얼굴 열감·충혈', group: '전신' },
    { id: 'headache', label: '두통', group: '전신' },
    { id: 'neck_stiff', label: '목덜미·어깨 결림', group: '전신' },
    { id: 'no_sweat', label: '땀이 없음', group: '전신' },
    { id: 'sweating', label: '땀 많음·자한', group: '전신' }
  ];

  const FLAGS = [
    { id: 'preg', label: '임신·수유 중', short: '임신·수유' },
    { id: 'htn', label: '혈압약 복용', short: '고혈압' },
    { id: 'ac', label: '항응고제 복용', short: '항응고제' },
    { id: 'mahwang', label: '마황에 민감 (심계·불면)', short: '마황 민감' },
    { id: 'stomach', label: '위장이 약함', short: '위장 약함' },
    { id: 'dm', label: '당뇨·혈당약 복용', short: '당뇨' }
  ];

  const AXES = [
    { id: 'energy', label: '에너지', hanja: '氣', desc: '기 생성·운화·승강' },
    { id: 'heat', label: '체열', hanja: '熱', desc: '열량과 분포' },
    { id: 'fluid', label: '체액', hanja: '津血', desc: '진액·혈·정' },
    { id: 'circ', label: '순환', hanja: '血脈', desc: '혈 생성·운행' },
    { id: 'form', label: '형체', hanja: '形', desc: '구조·긴장·피부' }
  ];

  const FORMULAS = [
    {
      id: 'galgeun', name: '갈근탕', hanja: '葛根湯', sub: '發汗解表 · 升津舒筋',
      cat: '코·호흡', axis: 'heat', hy: '한', xu: '중', src: '《상한론》 · 태양병',
      m100: '갈근탕', core: '갈근',
      signature: '목덜미가 당기고, 땀이 없이 오한',
      pulse: '맥 부긴(浮緊)', tongue: '설 담홍 · 태 박백',
      herbs: [['갈근', 9, '군 — 진액을 올려 근육의 긴장을 풀고 표를 연다'], ['마황', 6, '표를 열어 땀을 낸다'], ['계지', 6, '위기를 조화해 표한을 푼다'], ['작약', 6, '영음을 거두어 근육을 완화한다'], ['감초', 6, '중을 조화하고 급한 것을 푼다'], ['생강', 6, '표를 풀고 위를 따뜻하게'], ['대조', 5, '진액을 보태 중을 돕는다']],
      sym: { neck_stiff: 3, no_sweat: 3, fever: 2, headache: 2, body_ache: 2, nasal_block: 1 },
      primary: ['neck_stiff', 'no_sweat', 'fever'],
      signs: ['목덜미·어깨가 당기고 돌리기 힘들다', '오한이 있고 땀이 나지 않는다', '초기 감기·미열, 코는 부차적', '땀을 내면 편해진다'],
      path: '풍한이 표를 막아 진액이 경항부로 올라가지 못한 상태. 표실(表實)이라 땀이 없고, 근육이 진액을 받지 못해 목덜미가 당긴다. 코 증상보다 경항부 긴장이 표지.',
      ask: ['고개를 숙이거나 돌릴 때 목덜미가 당기나요?', '열이 나는데도 땀이 없고 오한이 있나요?'],
      dose: '1첩 3회, 식전 온복. 복용 후 따뜻하게 덮고 땀을 살짝 낸다.',
      period: '2~3일. 땀이 나고 오한이 풀리면 중단.', stop: '땀이 지나치게 나거나 목이 마르고 열이 높아지면 표실이 아님 — 중단.',
      modify: '목덜미 결림이 심하면 갈근 증량, 코막힘이 겹치면 천궁·신이(갈근탕가천궁신이), 기침엔 행인·후박.',
      caution: '마황 함유 — 고혈압·심질환·불면·전립선비대에는 신중. 땀이 많은 표허(계지탕증)에는 쓰지 않는다.',
      contra: ['mahwang', 'htn', 'preg'], ac: false
    },
    {
      id: 'socheongryong', name: '소청룡탕', hanja: '小靑龍湯', sub: '解表散寒 · 溫肺化飮',
      cat: '코·호흡', axis: 'fluid', hy: '한', xu: '중', src: '《상한론》 · 表寒 + 水飮',
      m100: '소청룡탕', core: '마황',
      signature: '맑은 콧물이 줄줄, 물 같은 가래·연속 재채기',
      pulse: '맥 부긴(浮緊)', tongue: '설 담 · 태 백활',
      herbs: [['마황', 6, '군 — 폐기를 열어 수음을 흩는다'], ['계지', 6, '표한을 풀고 온경한다'], ['세신', 3, '폐의 찬 물기를 마른다'], ['건강', 3, '중초를 데워 담음을 없앤다'], ['반하', 6, '담음을 내리고 기침을 멎게'], ['오미자', 3, '폐기를 거두어 마황의 과발산을 막는다'], ['작약', 6, '영음을 거두고 기침을 완화'], ['감초', 3, '중을 조화한다']],
      sym: { clear_rhinorrhea: 3, cough: 3, sneeze: 2, nasal_block: 2, no_sweat: 1, body_ache: 1 },
      primary: ['clear_rhinorrhea', 'cough', 'sneeze'],
      signs: ['맑은 콧물이 계속 흐른다', '연속 재채기·코 가려움', '물 같은 가래, 기침이 밤에 심함', '찬 바람·찬 음식에 악화'],
      path: '표에 풍한이 있고 폐에 水飮(찬 물기)이 고인 상태. 마황·계지가 표를 열고, 세신·건강·반하가 폐와 중초의 찬 물기를 마른다. 오미자가 마황의 과한 발산을 거둔다.',
      ask: ['콧물이 맑고 묽게 계속 흐르나요?', '기침할 때 물 같은 가래가 나오고 밤에 심한가요?'],
      dose: '1첩 3회, 식후 온복.', period: '3~5일. 맑은 콧물·기침이 줄면 감량해 마무리.',
      stop: '콧물이 누레지고 목이 마르면 한음이 열로 바뀐 것 — 중단하고 청열 처방으로.', modify: '천식엔 행인·후박, 비염 만성엔 신이·창이자, 기허엔 인삼(소청룡탕가인삼).',
      caution: '마황·세신 함유 — 고혈압·심질환·불면·전립선비대 신중. 마른기침·누런 가래(폐열)에는 부적합.',
      contra: ['mahwang', 'htn', 'preg'], ac: false
    },
    {
      id: 'hyeonggaeyeongyo', name: '형개연교탕', hanja: '荊芥連翹湯', sub: '淸熱解毒 · 散風消腫',
      cat: '코·호흡', axis: 'heat', hy: '열', xu: '중', src: '《일관당방함》 · 風熱鬱熱',
      m100: '형개연교탕', core: '형개·연교',
      signature: '누런 콧물·얼굴 열감, 목·귀까지 번지는 울열',
      pulse: '맥 홍삭(洪數) · 유력', tongue: '설 홍 · 태 박황',
      herbs: [['형개', 3, '풍열을 흩어 표를 푼다'], ['연교', 3, '열독을 내리고 종기를 푼다'], ['방풍', 3, '풍을 흩고 코·목의 울체를 푼다'], ['황금', 3, '폐·상초의 열을 내린다'], ['치자', 3, '삼초의 열을 소변으로'], ['백지', 3, '전두통·코 주변의 풍을 흩는다'], ['당귀', 3, '혈을 움직여 울체를 푼다'], ['천궁', 3, '두경부 혈류를 돌린다'], ['작약', 3, '긴장을 풀고 혈을 조화'], ['시호', 3, '소양의 울열을 푼다'], ['지각', 3, '기를 내려 머리의 막힘을 푼다'], ['길경', 3, '인후로 약을 이끈다'], ['감초', 2, '중을 조화한다']],
      sym: { yellow_rhinorrhea: 3, nasal_block: 2, headache: 2, sore_throat: 2, hot_flush: 2, face_pressure: 1 },
      primary: ['yellow_rhinorrhea', 'hot_flush', 'sore_throat'],
      signs: ['누런 콧물·코 주변 충혈', '얼굴·목이 달아오르고 붓는다', '만성 축농증·중이염·림프절 붓기', '여드름·피부 열감 동반'],
      path: '풍열이 오래 머리·얼굴에 울체된 상태. 청열(황금·치자·연교)과 활혈(당귀·천궁)을 함께 써서 열을 내리면서 울체를 푼다. 급성 감기보다 만성·재발성 이비인후 염증에 맞다.',
      ask: ['콧물이 누렇고 끈적하며 얼굴이 달아오르나요?', '목·귀 주변이 붓거나 아픈 적이 반복되나요?'],
      dose: '1첩 3회, 식후 복용.', period: '1~2주. 축농증은 2~4주까지 보되 위장 반응을 본다.',
      stop: '설사·속쓰림·식욕 저하가 생기면 감량하거나 중단 — 황금·치자가 위를 식힌 신호.', modify: '축농증 심하면 신이·창이자·배농산급탕 합방, 코막힘엔 천궁·신이, 여드름엔 황련·황백.',
      caution: '차고 쓴 약 — 위장이 약하면 식후 복용·감량. 임신 중에는 상담. 순수 한증(맑은 콧물·오한)에는 부적합.',
      contra: ['stomach', 'preg', 'ac'], ac: true
    },
    {
      id: 'sinicheongpye', name: '신이청폐탕', hanja: '辛夷淸肺湯', sub: '淸肺通竅 · 滋潤鼻黏膜',
      cat: '코·호흡', axis: 'heat', hy: '열', xu: '중', src: '《외과정종》 · 肺熱鼻淵',
      m100: null, core: '신이',
      signature: '코가 막히고 누런 콧물, 코 안이 마르고 후각이 둔해짐',
      pulse: '맥 부삭(浮數)', tongue: '설 홍·건조 · 태 박황',
      herbs: [['신이', 2, '군 — 코의 막힘을 뚫고 풍을 흩는다'], ['황금', 3, '폐열을 내린다'], ['치자', 2, '열을 소변으로 내린다'], ['석고', 10, '폐위의 큰 열을 내린다'], ['지모', 3, '열이 진액을 태우는 것을 막는다'], ['백합', 3, '폐음을 윤택하게 한다'], ['맥문동', 5, '폐의 진액을 보충한다'], ['비파엽', 2, '폐기를 내리고 기침을 멎게'], ['승마', 1, '기를 위로 올려 코로 약을 이끈다'], ['감초', 2, '중을 조화한다']],
      sym: { yellow_rhinorrhea: 3, nasal_block: 3, face_pressure: 3, thirsty: 2, headache: 1 },
      primary: ['yellow_rhinorrhea', 'nasal_block', 'face_pressure'],
      signs: ['코막힘이 심하고 누런 콧물·후비루', '코 안이 마르고 코가 부스럭거림', '후각 저하·냄새를 못 맡음', '얼굴 앞쪽 압박·묵직한 두통'],
      path: '폐에 열이 쌓여 코의 점막이 마르고 막힌 상태(肺熱鼻淵). 청열(석고·황금·치자)로 열을 내리면서 맥문동·백합·지모로 마른 점막을 적신다. 신이·승마가 약을 코로 끌어올린다.',
      ask: ['코가 막히고 코 안이 마르거나 부스럭거리나요?', '냄새를 잘 못 맡거나 얼굴 앞쪽이 눌리는 느낌인가요?'],
      dose: '1첩 3회, 식후 온복.', period: '2~4주. 만성 비염·축농증은 4주 단위로 평가.',
      stop: '코가 시원해지고 콧물이 줄면 1~2주 더 쓰고 감량. 설사·복냉이 생기면 석고·치자를 줄인다.', modify: '축농증엔 배농산급탕·길경, 비강 건조엔 맥문동 증량, 알레르기엔 오매·방풍.',
      caution: '100처방 외 — 조제 범위 확인 필요. 석고·치자·황금이 차서 비위 허한·설사에는 부담. 임신 중 상담.',
      contra: ['stomach', 'preg'], ac: false
    },
    {
      id: 'galgeunchungung', name: '갈근탕가천궁신이', hanja: '葛根湯加川芎辛夷', sub: '解表 · 通鼻竅 · 止頭痛',
      cat: '코·호흡', axis: 'form', hy: '한', xu: '중', src: '갈근탕 가미 (천궁·신이)',
      m100: null, core: '천궁·신이',
      signature: '코가 꽉 막히고 이마·정수리가 아픈 감기 초기',
      pulse: '맥 부긴(浮緊)', tongue: '설 담홍 · 태 박백',
      herbs: [['갈근', 9, '진액을 올려 목덜미 긴장을 푼다'], ['마황', 6, '표를 열어 땀을 낸다'], ['계지', 6, '위기를 조화한다'], ['작약', 6, '근육의 긴장을 완화'], ['천궁', 3, '두경부 혈류를 돌려 두통을 푼다'], ['신이', 3, '코막힘을 뚫는다'], ['감초', 5, '중을 조화한다'], ['생강', 5, '표를 푼다'], ['대조', 4, '진액을 보탠다']],
      sym: { nasal_block: 3, headache: 3, neck_stiff: 2, no_sweat: 2, face_pressure: 1 },
      primary: ['nasal_block', 'headache', 'neck_stiff'],
      signs: ['코막힘이 주증, 감기 초기', '이마·정수리 두통', '목덜미 결림과 땀 없음', '축농증 초기·비강 울혈'],
      path: '갈근탕의 표한 해제에 천궁(두경부 활혈)과 신이(통규)를 더한 가미방. 코막힘과 두통이 갈근탕보다 앞설 때 쓴다. 코 증상이 없으면 원방 갈근탕으로 충분하다.',
      ask: ['코가 막혀서 숨쉬기 답답하고 이마가 아픈가요?', '목덜미가 당기면서 땀이 없나요?'],
      dose: '1첩 3회, 식전 온복.', period: '3~7일. 급성기 단기 사용이 원칙.',
      stop: '코가 뚫리고 두통이 줄면 중단. 마황 반응(심계·불면)이 오면 즉시 중단.', modify: '코막힘 심하면 신이 증량, 누런 콧물이면 형개연교탕·신이청폐탕으로 전환.',
      caution: '100처방 외(가미방) — 조제 범위 확인. 마황 함유로 고혈압·심질환·임신 신중. 열성·누런 콧물에는 부적합.',
      contra: ['mahwang', 'htn', 'preg'], ac: false
    },
    {
      id: 'eungyosan', name: '은교산', hanja: '銀翹散', sub: '辛凉透表 · 淸熱解毒',
      cat: '코·호흡', axis: 'heat', hy: '열', xu: '중', src: '《온병조변》 · 衛分風熱',
      m100: null, core: '금은화·연교',
      signature: '목이 칼로 긋듯 아프고 미열·갈증, 막 시작된 열성 감기',
      pulse: '맥 부삭(浮數)', tongue: '설 변홍 · 설첨 홍',
      herbs: [['금은화', 10, '군 — 풍열을 흩고 열독을 없앤다'], ['연교', 10, '열독을 내리고 인후를 편하게'], ['길경', 6, '인후로 약을 이끌고 가래를 푼다'], ['박하', 6, '머리·목의 풍열을 흩는다'], ['형개', 4, '표의 풍을 흩는다'], ['두시', 5, '열을 내리고 목을 편하게'], ['우방자', 6, '인후 부종을 가라앉힌다'], ['죽엽', 4, '청열한다'], ['감초', 5, '중을 조화한다']],
      sym: { sore_throat: 3, fever: 3, thirsty: 2, headache: 1, cough: 1 },
      primary: ['sore_throat', 'fever', 'thirsty'],
      signs: ['목이 아프고 침 삼키기 힘들다', '미열·오한은 가벼움', '목이 마르고 입이 건조', '편도 붓기·목 충혈'],
      path: '온병 초기의 풍열이 위분(衛分)에 있는 상태.辛凉으로 표를 풀면서 청열해독한다. 한증 감기(오한·맑은 콧물)에는 방향이 반대.',
      ask: ['목 아픈 것이 먼저 시작됐고 열은 조금 나나요?', '찬물이 당기고 목이 붓는 느낌인가요?'],
      dose: '1첩 3회, 식후. 원방은 산제로 3회 복용.', period: '2~4일. 열과 인후통이 가라앉으면 중단.',
      stop: '열이 내리고 목이 편해지면 끝. 오한·설사로 돌아서면 풍열이 아님.', modify: '기침 중심이면 상국음, 편도 화농엔 황금·판람근·길경 증량, 갈증 심하면 석고·지모.',
      caution: '100처방 외 — 조제 범위 확인. 찬 약이라 한증·비위 허한(설사)에는 부적합. 박하·우방자는 위장 자극.',
      contra: ['stomach'], ac: false
    },
    {
      id: 'insampadok', name: '인삼패독산', hanja: '人蔘敗毒散', sub: '益氣解表 · 扶正祛邪',
      cat: '코·호흡', axis: 'energy', hy: '한', xu: '허', src: '《소아약증직결》 · 氣虛外感',
      m100: '인삼패독산', core: '인삼',
      signature: '감기를 달고 사는 허한 사람의 몸살·오한, 기운 없이 앓음',
      pulse: '맥 부연(浮軟)·무력', tongue: '설 담홍 · 태 백',
      herbs: [['인삼', 4, '군 — 기를 보해 사기를 밀어낼 힘을 준다'], ['강활', 3, '표의 풍한·습을 흩는다'], ['독활', 3, '하반신·관절의 풍한을 푼다'], ['시호', 3, '반표반리의 사기를 푼다'], ['전호', 3, '폐기를 내려 기침·담을 다스린다'], ['천궁', 3, '두통·혈류를 돕는다'], ['지각', 3, '기를 내려 가슴 답답함을 푼다'], ['길경', 3, '인후·폐로 약을 이끈다'], ['복령', 3, '비를 돕고 습을 뺀다'], ['감초', 2, '중을 조화한다']],
      sym: { fatigue: 3, body_ache: 3, fever: 2, no_sweat: 2, loose_stool: 2, nasal_block: 1 },
      primary: ['fatigue', 'body_ache', 'fever'],
      signs: ['기운이 없는데 감기 기운이 겹침', '몸살·관절이 쑤시고 오한', '땀이 없고 코가 막힘', '설사·복만이 동반된 시역(時疫)'],
      path: '기허가 바탕에 있어 사기를 밀어낼 힘이 없는 상태. 인삼으로 정기를 세우고 강활·독활·시호·전호로 사기를 흩는다. 실열에는 인삼이 열을 돕는다.',
      ask: ['감기에 자주 걸리고 앓으면 오래가나요?', '기운이 없으면서 몸살·오한이 있나요?'],
      dose: '1첩 3회, 식후 온복. 복용 후 땀을 살짝 낸다.', period: '2~3일. 급성기 짧게.',
      stop: '몸살·오한이 풀리면 중단. 고열·인후 화농으로 바뀌면 인삼을 빼고 청열로.', modify: '기허 심하면 황기, 설사엔 창출·곽향, 기침엔 행인·오미자.',
      caution: '실열(고열·누런 가래·변비)에는 부적합. 고혈압·당뇨는 감초·인삼 용량 주의. 임신 중 상담.',
      contra: ['htn', 'dm', 'preg'], ac: false
    },
    {
      id: 'pyeongwi', name: '평위산', hanja: '平胃散', sub: '燥濕健脾 · 行氣和胃',
      cat: '소화·중초', axis: 'energy', hy: '중', xu: '실', src: '《태평혜민화제국방》 · 濕滯',
      m100: '평위산', core: '창출',
      signature: '위가 무겁고 물이 걸리며, 설태가 두껍고 하얗다',
      pulse: '맥 완(緩)·유력', tongue: '설 담 · 태 백니(白膩)',
      herbs: [['창출', 8, '군 — 습을 마르게 하고 비를 깨운다'], ['후박', 4, '가득 찬 기를 내려 복만을 푼다'], ['진피', 4, '기를 돌리고 담을 다스린다'], ['감초', 2, '중을 조화한다'], ['생강', 3, '구역을 내리고 위를 보호'], ['대조', 2, '비위를 편하게 한다']],
      sym: { dyspepsia: 3, nausea: 2, appetite_no: 2, loose_stool: 1, fatigue: 1 },
      primary: ['dyspepsia', 'nausea', 'appetite_no'],
      signs: ['식후 위가 무겁고 물이 걸림', '트림·속 울렁거림', '입맛 없고 몸이 무거움', '기름진 음식·과식 뒤 악화'],
      path: '비위에 습담과 식적이 끼어 위가 내려가지 못한 상태. 핵심은 열이 아니라 습 — 설태 백니, 입이 마르지 않음, 몸이 무거움. 창출이 군약인 이유.',
      ask: ['혀에 하얀 설태가 두껍게 끼었나요?', '물을 마시면 위에 걸리는 느낌이고 입은 마르지 않나요?'],
      dose: '1첩 3회, 식후 30분~1시간.', period: '1~2주. 증상이 풀리면 3~5일 더 쓰고 중단.',
      stop: '설태가 얇아지고 입맛이 돌면 끝. 설태가 노래지고 입이 마르면 습열 — 황련·황금을 더하거나 교체.', modify: '식적엔 산사·신곡·맥아, 습열엔 황련·황금, 한증엔 건강, 구역엔 반하·곽향(향사평위산).',
      caution: '위음허(입 마름·설 홍·설태 없음)에는 창출이 부담. 급성 복통(맹장·담낭)은 감별 없이 쓰지 않는다.',
      contra: ['stomach', 'preg'], ac: false
    },
    {
      id: 'daehwajung', name: '대화중음', hanja: '大和中飮', sub: '溫中理氣 · 消食化濕',
      cat: '소화·중초', axis: 'energy', hy: '한', xu: '허', src: '《경악전서》 · 虛寒 + 滯',
      m100: null, core: '백출·건강',
      signature: '찬 음식 먹으면 배가 아프고 묽은 변, 배를 데우면 편해짐',
      pulse: '맥 침완(沈緩)', tongue: '설 담 · 태 백활',
      herbs: [['백출', 4, '비를 세우고 습을 마른다'], ['건강', 3, '중초를 데워 찬 것을 몰아낸다'], ['후박', 3, '막힌 기를 내려 복만을 푼다'], ['진피', 3, '기와 담을 함께 다스린다'], ['복령', 3, '비를 돕고 습을 뺀다'], ['택사', 3, '수습을 소변으로 돌린다'], ['지실', 2, '기를 아래로 내린다'], ['사인', 2, '향기로 습을 깨고 소화를 돕는다'], ['목향', 1.5, '막힌 기를 풀어 통하게'], ['감초', 2, '중을 조화한다']],
      sym: { dyspepsia: 3, loose_stool: 3, cold_hands: 2, nausea: 2, appetite_no: 2, fatigue: 2 },
      primary: ['dyspepsia', 'loose_stool', 'cold_hands'],
      signs: ['찬 음식 뒤 복만·복통·묽은 변', '배를 따뜻하게 하면 편해짐', '식후 더부룩·잦은 트림', '냉방·과음 뒤 소화불량'],
      path: '중초의 양기가 허한 데다 기가 막히고 습이 머물러 음식이 데워지지도 내려가지도 못하는 상태. 평위산이 습담·식적을 내리는 처방이라면, 이쪽은 허한을 함께 데운다.',
      ask: ['찬 음료를 먹으면 배가 아프고 변이 묽어지나요?', '배를 따뜻하게 하면 편해지나요?'],
      dose: '1첩 3회, 식후 온복.', period: '1~2주. 증상이 풀리면 3~5일 더 쓰고 중단.',
      stop: '복만·묽은 변이 풀리고 입맛이 돌면 끝. 입 마름·설 홍·변비로 돌아서면 열이 생긴 것 — 중단.', modify: '설사엔 백두구·곽향, 복통엔 작약, 식적엔 산사·신곡, 기허 심하면 인삼·황기 합방.',
      caution: '100처방 외 — 조제 범위 확인. 열성·습열(설 황·구취)·변비에는 부적합. 건강·후박이 위염에 자극될 수 있어 식후 복용.',
      contra: ['stomach', 'preg'], ac: false
    },
    {
      id: 'banhasasim', name: '반하사심탕', hanja: '半夏瀉心湯', sub: '寒熱錯雜 · 消痞散結',
      cat: '소화·중초', axis: 'energy', hy: '중', xu: '중', src: '《상한론》 · 心下痞',
      m100: '반하사심탕', core: '반하',
      signature: '명치가 답답하고 속쓰림·쓴물, 설태는 노랗고 변은 묽다',
      pulse: '맥 현삭(弦數)', tongue: '설 홍 · 태 황니(黃膩)',
      herbs: [['반하', 6, '군 — 담을 내리고 기를 내려 痞를 푼다'], ['황금', 4.5, '열을 내리고 위를 편하게'], ['황련', 3, '중초의 열을 내린다'], ['건강', 4.5, '한을 데워 한열을 조화'], ['인삼', 4.5, '중기를 보해 공하를 막는다'], ['감초', 4.5, '중을 조화하고 통증을 푼다'], ['대조', 4, '비위를 돕는다']],
      sym: { reflux: 3, dyspepsia: 2, nausea: 2, bitter_mouth: 2, loose_stool: 1, thirsty: 1 },
      primary: ['reflux', 'dyspepsia', 'bitter_mouth'],
      signs: ['명치가 막힌 듯 답답하고 눌러 아픔', '속쓰림·쓴물·입 쓴맛', '설태 황니, 변은 묽거나 불규칙', '스트레스·과음 뒤 악화'],
      path: '한열착잡으로 중초의 기가 막힌 상태(心下痞). 황금·황련으로 열을 내리고 건강으로 한을 데우며, 반하로 담과 기를 내린다. 순수한 찬 배(이중탕)도 순수한 열(백호탕)도 아니다.',
      ask: ['명치가 답답하고 속이 쓰리면서 입이 쓴가요?', '설태는 노란데 변은 묽거나 불규칙한가요?'],
      dose: '1첩 3회, 식후 복용.', period: '1~2주. 위염·역류는 2~4주 단위 평가.',
      stop: '답답함·속쓰림이 풀리면 감량해 마무리. 복냉·설사만 남으면 건강 비중을 늘리거나 이중탕 쪽으로.', modify: '역류엔 오적산·좌금환 합방, 복통엔 작약, 식적엔 산사·신곡, 위허냉엔 건강 증량.',
      caution: '순수 한증·순수 열증 단독에는 맞지 않는다. 반하는 법제품, 임신 중 상담. 장기 복용 시 인삼·감초 용량 확인.',
      contra: ['preg'], ac: false
    },
    {
      id: 'yukgunja', name: '육군자탕', hanja: '六君子湯', sub: '補氣健脾 · 燥濕化痰',
      cat: '소화·중초', axis: 'energy', hy: '중', xu: '허', src: '《의학심오》 · 氣虛痰濕',
      m100: '육군자탕', core: '인삼',
      signature: '기운 없고 입맛 없는데, 밥 먹으면 더부룩하고 가래가 붙는다',
      pulse: '맥 허연(虛軟)', tongue: '설 담 · 태 백',
      herbs: [['인삼', 4, '군 — 기를 보해 비위를 세운다'], ['백출', 4, '비를 세우고 습을 마른다'], ['복령', 4, '습을 빼고 담을 다스린다'], ['감초', 2, '중을 조화한다'], ['진피', 3, '기를 돌려 담음을 풀어 준다'], ['반하', 3, '담음을 내리고 구역을 멎게']],
      sym: { dyspepsia: 3, fatigue: 2, appetite_no: 2, nausea: 2, loose_stool: 2 },
      primary: ['dyspepsia', 'appetite_no', 'fatigue'],
      signs: ['무기력하고 입맛이 없다', '조금 먹어도 더부룩하고 트림', '가래가 붙은 듯 목이 개운하지 않음', '묽은 변·얼굴이 창백'],
      path: '비위의 기가 허해 운화가 느려지고 담습이 생긴 상태. 사군자탕에 진피·반하를 더해 담습을 함께 다스린다. 평위산(실)과 달리 허가 바탕.',
      ask: ['기운이 없고 입맛이 없는데 먹으면 더부룩한가요?', '가래가 붙은 듯하고 변이 묽은 편인가요?'],
      dose: '1첩 3회, 식전 온복.', period: '2~4주. 만성 소화기 허약은 4주 단위 평가.',
      stop: '입맛·기력이 돌면 2주 더 쓰고 감량. 복만이 심해지면 기체를 먼저 풀고 보한다.', modify: '설사엔 산약·연자육, 복만엔 목향·사인, 속쓰림엔 황련(향사육군자탕 계열).',
      caution: '실열·담열(설 황·구취)에는 인삼이 부담. 고혈압·당뇨는 감초 용량 주의.',
      contra: ['htn', 'dm'], ac: false
    },
    {
      id: 'bojungikgi', name: '보중익기탕', hanja: '補中益氣湯', sub: '補氣升陽 · 甘溫除熱',
      cat: '피로·허손', axis: 'energy', hy: '중', xu: '허', src: '《비위론》 · 中氣下陷',
      m100: '보중익기탕', core: '황기',
      signature: '밥 먹으면 졸리고, 가만히 있어도 땀, 아래로 처지는 느낌',
      pulse: '맥 홍대이허(洪大而虛)', tongue: '설 담홍 · 태 박백',
      herbs: [['황기', 8, '군 — 기를 크게 보하고 피부의 문을 닫는다'], ['인삼', 4, '기력을 세우고 진액을 아낀다'], ['백출', 4, '비를 세워 운화를 돕는다'], ['감초', 2, '보기하고 약을 조화한다'], ['당귀', 3, '혈을 보태 기가 의지할 곳을 만든다'], ['진피', 3, '보약이 머물지 않게 기를 돌린다'], ['승마', 2, '기를 위로 끌어올린다'], ['시호', 2, '기를 올리고 울체를 푼다']],
      sym: { drowsy_after_meal: 3, fatigue: 3, sweating: 3, dizziness: 2, appetite_no: 1, loose_stool: 1 },
      primary: ['drowsy_after_meal', 'fatigue', 'sweating'],
      signs: ['식후 심한 졸림·머리 무거움', '조금만 움직여도 땀이 남(자한)', '오래 서면 아래가 빠지는 느낌·탈항', '만성 피로와 과로 뒤 미열'],
      path: '비기가 허해 기를 만들지 못하는 데서 나아가 중기가 아래로 처진 상태. 단순 기허(사군자탕)와 다른 점은 처짐 — 승마·시호로 올린다.',
      ask: ['밥을 먹으면 졸려서 눕고 싶나요?', '가만히 있어도 땀이 나고 바람이 싫은가요?'],
      dose: '1첩 3회, 식전 온복. 아침·낮 복용을 권한다.', period: '4~8주, 2주마다 평가.',
      stop: '졸림·힘이 돌아오면 2주 더 쓰고 감량. 복만·두통·불면이 생기면 승양이 지나친 신호 — 승마·시호를 뺀다.', modify: '냉증엔 건강·계지, 설사엔 백출 증량, 기침엔 오미자·맥문동, 담음 동반 시 반하·복령.',
      caution: '실열·감염성 발열 금기(황기·인삼이 열을 돕는다). 조절되지 않는 고혈압·부종 주의. 소화 안 되는데 계속 보하면 복만이 심해진다.',
      contra: ['htn', 'dm'], ac: false
    },
    {
      id: 'gwibi', name: '귀비탕', hanja: '歸脾湯', sub: '補益心脾 · 養血安神',
      cat: '피로·허손', axis: 'circ', hy: '중', xu: '허', src: '《제생방》 · 心脾兩虛',
      m100: '귀비탕', core: '인삼·황기',
      signature: '잠이 얕고 잊어버리며 두근거림, 밥맛과 기운이 함께 없음',
      pulse: '맥 세약(細弱)', tongue: '설 담 · 태 박',
      herbs: [['황기', 4, '기를 보해 혈을 만들 힘을 준다'], ['인삼', 4, '심비의 기를 보한다'], ['백출', 4, '비를 세운다'], ['복령', 4, '심신을 편하게 하고 습을 뺀다'], ['당귀', 3, '혈을 보한다'], ['용안육', 4, '심혈을 보하고 안신한다'], ['산조인', 3, '잠을 들게 한다'], ['원지', 3, '심신을 안정시키고 기억을 돕는다'], ['목향', 2, '보약이 머물지 않게 기를 돌린다'], ['감초', 2, '중을 조화한다']],
      sym: { insomnia: 3, palpitation: 3, fatigue: 2, appetite_no: 2, dizziness: 1, sweating: 1 },
      primary: ['insomnia', 'palpitation', 'fatigue'],
      signs: ['잠들기 어렵고 꿈이 많으며 자주 깸', '두근거림·건망·집중 어려움', '식욕 저하와 기력 없음', '얼굴이 창백하고 어지럼'],
      path: '심과 비가 함께 허해 혈을 만들지 못하고 신을 기르지 못한 상태(心脾兩虛). 보기와 보혈을 함께 하고 산조인·용안육·원지로 신을 안정시킨다.',
      ask: ['잠이 얕고 자주 깨며 꿈이 많나요?', '두근거리거나 잊어버리는 일이 늘었나요?'],
      dose: '1첩 3회, 식후 온복. 저녁 복용을 포함한다.', period: '4~8주. 불면은 2주 단위로 반응 확인.',
      stop: '잠·식욕·기력이 돌면 감량해 마무리. 복만·속쓰림이 생기면 목향·용안육을 줄인다.', modify: '불면 심하면 산조인 증량·천왕보심단, 식욕 저하엔 사인·향부자, 어지럼엔 천궁.',
      caution: '고혈압·당뇨는 황기·감초 용량 주의. 습열·담열(설 황니)에는 보익이 부담. 항응고제 복용 시 당귀·천궁 상담.',
      contra: ['htn', 'dm', 'ac'], ac: true
    },
    {
      id: 'ssanghwa', name: '쌍화탕', hanja: '雙和飮', sub: '補氣血 · 解勞倦',
      cat: '피로·허손', axis: 'circ', hy: '중', xu: '허', src: '《태평혜민화제국방》 · 氣血俱傷',
      m100: '쌍화탕', core: '숙지황·황기',
      signature: '과로·병후에 몸살이 겹치고 기운이 축 빠짐',
      pulse: '맥 부완(浮緩)·허', tongue: '설 담 · 태 박백',
      herbs: [['숙지황', 6, '혈을 보하고 정을 채운다'], ['당귀', 4, '혈을 보하고 움직인다'], ['작약', 4, '영음을 거두고 근육을 편하게'], ['천궁', 3, '혈을 돌려 통증을 푼다'], ['황기', 4, '기를 보해 땀을 잡는다'], ['계지', 3, '온경하고 표를 조화'], ['감초', 2, '중을 조화한다'], ['생강', 3, '위를 따뜻하게'], ['대조', 2, '진액을 보탠다']],
      sym: { body_ache: 3, fatigue: 3, sweating: 2, cold_hands: 1, dizziness: 1 },
      primary: ['body_ache', 'fatigue', 'sweating'],
      signs: ['과로·병후에 몸살과 피로', '손발이 차고 땀이 축축', '얼굴이 창백하고 기운이 없음', '산후·수술 후 회복기'],
      path: '기와 혈이 함께 상해(氣血俱傷) 몸을 지탱할 힘과 적실 진액이 같이 모자란 상태. 사물탕(혈)과 황기·계지(기·온)를 합쳐 회복을 돕는다.',
      ask: ['최근 과로하거나 앓고 난 뒤 몸살이 겹쳤나요?', '기운이 없고 손발이 차며 땀이 축축한가요?'],
      dose: '1첩 3회, 식후 온복. 공복 시 속이 쓰리면 식후로.', period: '3~7일. 회복기에는 2주까지.',
      stop: '몸살과 기운이 돌면 중단. 열이 나거나 목이 아프면 감기 초기 — 쌍화탕보다 해표가 먼저.', modify: '기허 심하면 인삼·백출, 냉증엔 부자·건강, 불면엔 산조인·용안육.',
      caution: '감기 초기(오한·발열)·실열에는 쓰지 않는다. 고혈압·당뇨는 감초·숙지황 주의. 항응고제 복용 시 당귀·천궁·계지 상담.',
      contra: ['htn', 'dm', 'ac'], ac: true
    },
    {
      id: 'sagunja', name: '사군자탕', hanja: '四君子湯', sub: '補氣健脾',
      cat: '피로·허손', axis: 'energy', hy: '중', xu: '허', src: '《태평혜민화제국방》 · 氣虛基本',
      m100: '사군자탕', core: '인삼',
      signature: '기운이 없고 입맛이 없으며 변이 무른, 기허의 기본',
      pulse: '맥 허연(虛軟)', tongue: '설 담 · 태 박백',
      herbs: [['인삼', 4, '군 — 비위의 기를 크게 보한다'], ['백출', 4, '비를 세우고 습을 마른다'], ['복령', 4, '습을 빼고 비를 돕는다'], ['감초', 2, '기를 보하고 중을 조화']],
      sym: { fatigue: 3, appetite_no: 2, loose_stool: 2, dyspepsia: 1 },
      primary: ['fatigue', 'appetite_no', 'loose_stool'],
      signs: ['무기력하고 말소리가 약함', '입맛 없고 조금 먹어도 배부름', '변이 무르고 화장실에 자주 감', '얼굴이 창백하고 맥이 무력'],
      path: '비위의 기가 허한 기본 상태. 보기(인삼)·건비(백출)·삼습(복령)·조화(감초)의 최소 구조로, 모든 보기 처방의 출발점.',
      ask: ['기운이 없고 입맛이 없으며 변이 무른가요?', '조금만 먹어도 배가 부르고 나른한가요?'],
      dose: '1첩 3회, 식전 온복.', period: '2~4주. 만성 허약은 4주 단위 평가.',
      stop: '기력·식욕이 돌면 2주 더 쓰고 감량. 복만·구취가 생기면 기체·습열을 먼저 본다.', modify: '담음엔 진피·반하(육군자탕), 기허 심하면 황기, 설사엔 산약·연자육, 냉증엔 건강.',
      caution: '실증·열증에는 보익이 부담. 고혈압·당뇨는 감초·인삼 용량 주의. 소화 안 되는데 계속 보하면 복만이 심해진다.',
      contra: ['htn', 'dm'], ac: false
    }
  ];

  /* 1:1 감별 노트 — key: 두 id를 사전순 정렬해 '|'로 연결 */
  const PAIRS = {
    'galgeun|socheongryong': '둘 다 표한·무한이지만 갈림점은 코와 가래. 갈근탕은 목덜미·어깨가 당기고 코 증상은 부차적이며, 소청룡탕은 맑은 콧물이 줄줄 흐르고 기침·재채기·물 같은 가래가 앞선다.',
    'socheongryong|sinicheongpye': '콧물의 색이 갈림점. 맑고 묽으면 소청룡탕(표한+수음), 누렇고 끈적하며 코가 마르면 신이청폐탕(폐열·비강 건조).',
    'hyeonggaeyeongyo|sinicheongpye': '신이청폐탕은 코 국소의 폐열·건조(후각 저하, 코 마름)에 집중하고, 형개연교탕은 얼굴·목·귀까지 번지는 울열(축농증·중이염·림프절, 얼굴 열감)에 넓게 쓴다.',
    'eungyosan|hyeonggaeyeongyo': '급성 인후통·발열·갈증이면 은교산, 만성·재발성 축농증과 얼굴 열감이면 형개연교탕.',
    'galgeun|galgeunchungung': '갈근탕은 표한과 목덜미 긴장이 중심. 코막힘과 이마·정수리 두통이 주증이면 천궁·신이를 더한 갈근탕가천궁신이를 쓴다.',
    'bojungikgi|sagunja': '사군자탕은 기허의 기본(무기력·식욕 저하·무른 변). 보중익기탕은 여기에 처짐이 더해져 식후 졸림·자한·탈항이 표지다.',
    'bojungikgi|gwibi': '보중익기탕은 낮의 졸림·처짐·자한, 귀비탕은 밤의 불면·심계·건망이 앞선다. 같은 기허라도 시간대와 표지가 다르다.',
    'gwibi|ssanghwa': '쌍화탕은 과로·병후의 급성 몸살 회복, 귀비탕은 만성 불면·심계·건망의 심비양허.',
    'bojungikgi|ssanghwa': '보중익기탕은 만성 처짐·식후 졸림을 올려 주고, 쌍화탕은 급성 과로 뒤 기혈을 채워 몸살을 푼다.',
    'daehwajung|pyeongwi': '평위산은 열 없는 습담·식적(설태 백니, 위 무거움), 대화중음은 허한이 더해 찬 음식에 배가 아프고 변이 묽다.',
    'pyeongwi|yukgunja': '평위산은 막힌 실증(습담·식적), 육군자탕은 기허에 담습이 겹친 허증. 설태는 둘 다 하얗지만 맥과 기력에서 갈린다.',
    'banhasasim|pyeongwi': '속쓰림·쓴물·설 황니는 한열착잡(반하사심탕), 위가 무겁고 물이 걸리며 설 백니면 습담(평위산).',
    'banhasasim|yukgunja': '반하사심탕은 막힌 痞를 푸는 쪽(한열착잡), 육군자탕은 모자란 기를 보하는 쪽(기허+담).',
    'galgeun|insampadok': '인삼패독산은 기허가 바탕이라 감기를 달고 사는 사람의 몸살, 갈근탕은 체력 있는 사람의 초기 표한.',
    'insampadok|socheongryong': '인삼패독산은 기허+외감(몸살·무력), 소청룡탕은 표한+수음(맑은 콧물·기침).',
    'galgeunchungung|socheongryong': '둘 다 코막힘·표한이지만 갈림점은 콧물과 목덜미. 소청룡탕은 맑은 콧물이 줄줄 흐르고 기침·재채기가 앞서며, 갈근탕가천궁신이는 목덜미 긴장과 이마·정수리 두통(비강 울혈)이 앞선다.',
    'galgeunchungung|sinicheongpye': '코막힘은 같아도 분비물이 갈림점. 맑은 콧물·오한·무한이면 갈근탕가천궁신이, 누런 콧물·코 건조·후각 저하·얼굴 압박이면 신이청폐탕.',
    'galgeunchungung|hyeonggaeyeongyo': '급성 감기 초기의 코막힘·두통이면 갈근탕가천궁신이, 만성·재발성 축농증과 얼굴 열감이면 형개연교탕.',
    'banhasasim|daehwajung': '속쓰림·쓴물·설 황니는 한열착잡(반하사심탕), 찬 음식 뒤 복통·묽은 변은 허한(대화중음).',
    'daehwajung|yukgunja': '대화중음은 찬 음식에 복통·묽은 변(한), 육군자탕은 무기력·식욕 저하에 담(담습).',
    'sagunja|yukgunja': '육군자탕 = 사군자탕 + 진피·반하. 기허에 담음(가래·구역)이 겹치면 육군자탕.'
  };

  function key(a, b) { return [a, b].sort().join('|'); }
  function pairNote(aId, bId) {
    const direct = PAIRS[key(aId, bId)];
    if (direct) return direct;
    const a = byId(aId), b = byId(bId);
    return `${a.name}의 표지는 ‘${a.signature}’, ${b.name}의 표지는 ‘${b.signature}’입니다. 한열(${a.hy}/${b.hy})과 허실(${a.xu}/${b.xu})이 다르면 그 차이를 먼저 봅니다.`;
  }
  function byId(id) { return FORMULAS.find(f => f.id === id); }
  const SYM = Object.fromEntries(SYMPTOMS.map(s => [s.id, s]));
  const symLabel = id => (SYM[id] ? SYM[id].label : id);

  /* 매칭 엔진 */
  function score(f, sel) {
    const picked = sel.symptoms || [];
    let pts = 0; const matched = [];
    picked.forEach(t => { const w = f.sym[t] || 0; if (w) { pts += w * 6; matched.push(t); } });
    let pen = 0, hanFit = 'mid', xuFit = 'mid';
    if (sel.han === 'han') { if (f.hy === '한') { pts += 14; hanFit = 'ok'; } else if (f.hy === '열') { pen += 26; hanFit = 'no'; } else { pts += 4; } }
    if (sel.han === 'heat') { if (f.hy === '열') { pts += 14; hanFit = 'ok'; } else if (f.hy === '한') { pen += 26; hanFit = 'no'; } else { pts += 4; } }
    if (sel.xu === 'heo') { if (f.xu === '허') { pts += 12; xuFit = 'ok'; } else if (f.xu === '실') { pen += 10; xuFit = 'no'; } }
    if (sel.xu === 'sil') { if (f.xu === '실') { pts += 12; xuFit = 'ok'; } else if (f.xu === '허') { pen += 6; xuFit = 'no'; } }
    const primaryHits = (f.primary || []).filter(t => picked.includes(t)).length;
    const raw = 30 + pts - pen;
    const total = Math.max(12, Math.min(97, Math.round(raw)));
    return { total, matched, primaryHits, hanFit, xuFit };
  }

  const FLAG_RULES = [
    { test: (f, s) => s.has('mahwang') && f.contra.includes('mahwang'), level: 'stop', msg: '마황 함유 — 심계·불면이 있는 분에게는 쓰지 않습니다. 마황 없는 처방으로 바꾸세요.' },
    { test: (f, s) => s.has('htn') && f.contra.includes('htn') && f.contra.includes('mahwang'), level: 'stop', msg: '마황 + 혈압약 — 혈압 상승·심계 위험. 이 처방은 권하지 않습니다.' },
    { test: (f, s) => s.has('htn') && f.contra.includes('htn'), level: 'warn', msg: '인삼·황기·감초 계열 — 혈압과 부종을 보면서 복용하세요.' },
    { test: (f, s) => s.has('preg') && f.contra.includes('mahwang'), level: 'warn', msg: '임신·수유 중 마황 — 상담 없이 복용하지 마세요.' },
    { test: (f, s) => s.has('preg') && f.contra.includes('preg') && !f.contra.includes('mahwang'), level: 'warn', msg: '임신·수유 중 — 용량과 복용 기간을 반드시 상담하세요.' },
    { test: (f, s) => s.has('ac') && f.contra.includes('ac'), level: 'warn', msg: '항응고제 + 당귀·천궁·계지 — 출혈 경향을 확인하세요.' },
    { test: (f, s) => s.has('stomach') && f.contra.includes('stomach'), level: 'warn', msg: '위장이 약하면 식후 복용·감량. 속쓰림·설사가 생기면 중단하세요.' },
    { test: (f, s) => s.has('dm') && f.contra.includes('dm'), level: 'warn', msg: '당뇨·혈당약 — 감초·인삼 용량과 혈당을 함께 보세요.' }
  ];

  function rank(sel) {
    const flags = new Set(sel.flags || []);
    const out = FORMULAS.map((f, i) => {
      const sc = score(f, sel);
      const alerts = FLAG_RULES.filter(r => r.test(f, flags)).map(r => ({ level: r.level, msg: r.msg }));
      const stop = alerts.some(a => a.level === 'stop');
      return Object.assign({ f, idx: i, alerts, stop }, sc);
    });
    out.sort((a, b) => {
      if (a.stop !== b.stop) return a.stop ? 1 : -1;
      if (b.total !== a.total) return b.total - a.total;
      if (b.primaryHits !== a.primaryHits) return b.primaryHits - a.primaryHits;
      return a.idx - b.idx;
    });
    return out;
  }

  function reasons(r, sel) {
    const out = [];
    const labels = r.matched.map(symLabel);
    if (labels.length) out.push(`표지 일치 — ${labels.slice(0, 3).join(' · ')}${labels.length > 3 ? ` 외 ${labels.length - 3}` : ''}`);
    const hanMap = { han: '한증(찬바람 악화)', heat: '열증(열감·충혈)', mid: '한열 중간' };
    if (r.hanFit === 'ok') out.push(`${hanMap[sel.han]} 방향과 일치`);
    else if (r.hanFit === 'no') out.push(`${hanMap[sel.han]}과 방향이 반대 — 감별 필요`);
    const xuMap = { heo: '허증(쉽게 지침)', sil: '실증(맥·팽만)', mid: '허실 중간' };
    if (r.xuFit === 'ok') out.push(`${xuMap[sel.xu]}에 맞는 구성`);
    else if (r.xuFit === 'no') out.push(`${xuMap[sel.xu]}과 허실이 다름 — 주의`);
    if (!out.length) out.push('선택한 조건과 직접 겹치는 표지는 적지만, 사전에서 병리 축으로 확인해 보세요.');
    return out;
  }

  function searchFormulas(q, filters) {
    const f = filters || {};
    const term = (q || '').trim();
    return FORMULAS.filter(x => {
      if (f.axis && x.axis !== f.axis) return false;
      if (f.hy && x.hy !== f.hy) return false;
      if (f.xu && x.xu !== f.xu) return false;
      if (f.symptom && !(x.sym[f.symptom] >= 2)) return false;
      if (f.only100 && !x.m100) return false;
      if (term) {
        const hay = [x.name, x.hanja, x.sub, x.signature, x.path, x.core].concat(x.herbs.map(h => h[0])).join(' ');
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }

  /* 로컬 저장 (노트·담기) */
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  const NOTES_KEY = 'hm.notes.v1', BOOK_KEY = 'hm.bookmarks.v1';
  function notes() { return LS.get(NOTES_KEY, {}); }
  function setNote(id, text) { const n = notes(); if (text && text.trim()) n[id] = text; else delete n[id]; LS.set(NOTES_KEY, n); }
  function bookmarks() { return LS.get(BOOK_KEY, []); }
  function isBooked(id) { return bookmarks().includes(id); }
  function toggleBook(id) {
    const b = bookmarks(); const i = b.indexOf(id);
    if (i >= 0) b.splice(i, 1); else b.push(id);
    LS.set(BOOK_KEY, b); return i < 0;
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function badge(f) {
    return f.m100
      ? `<span class="bd bd-in">100처방</span>`
      : `<span class="bd bd-out">백처방 외</span>`;
  }
  function compareRows(a, b) {
    return [
      ['표지', a.signature, b.signature],
      ['맥 · 설', `${a.pulse} · ${a.tongue}`, `${b.pulse} · ${b.tongue}`],
      ['군약', a.core, b.core],
      ['한열 / 허실', `${a.hy} / ${a.xu === '중' ? '허실 중간' : a.xu + '증'}`, `${b.hy} / ${b.xu === '중' ? '허실 중간' : b.xu + '증'}`],
      ['복용 기간', a.period, b.period],
      ['100처방', a.m100 ? `수재 · ${a.m100}` : '별표2 목록 외', b.m100 ? `수재 · ${b.m100}` : '별표2 목록 외'],
      ['주의', a.caution, b.caution]
    ];
  }

  return { SYMPTOMS, FLAGS, AXES, FORMULAS, byId, pairNote, rank, reasons, searchFormulas, symLabel, notes, setNote, bookmarks, isBooked, toggleBook, esc, badge, compareRows };
})();
