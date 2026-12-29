/* FloxLand 고객센터: 도움말 자연어 검색(기기 안에서 처리) + 관리자 문의 */
(function () {
  const $ = id => document.getElementById(id);
  // [질문, 답, 검색에 쓰는 말들]
  const FAQ = [
    ['비밀번호를 잊어버렸어요', '이메일로 찾는 기능은 없어요. 담임 선생님(관리자)에게 아이디를 알려 주세요. 비밀번호는 누구에게도 알려 주지 마세요.', '비밀번호 비번 암호 잊 까먹 분실 찾기 생각 안 나 기억'],
    ['비밀번호나 닉네임을 바꾸고 싶어요', '왼쪽 메뉴의 👤 계정에서 "비밀번호 바꾸기" 또는 "닉네임 바꾸기"를 눌러 주세요.', '비밀번호 비번 닉네임 별명 이름 바꾸 변경 수정'],
    ['회원가입은 어떻게 하나요?', '첫 화면에서 "가입하기"를 누르고 아이디(한글·영문·숫자 2~16자), 닉네임, 비밀번호(6자 이상)를 입력한 뒤 약관에 동의해 주세요. 만 14세 미만은 보호자 동의가 필요해요.', '회원가입 가입 계정 만들 아이디 생성 처음'],
    ['로그인이 안 돼요', '아이디와 비밀번호의 띄어쓰기와 한/영 키를 확인해 주세요. "자동 로그인"을 끄면 창을 닫을 때 로그아웃돼요. 그래도 안 되면 선생님에게 알려 주세요.', '로그인 접속 안 돼 안됨 실패 튕겨 로그아웃 세션 만료 들어가'],
    ['게임이 안 켜지거나 멈춰요', '인터넷 연결을 확인하고 화면을 새로고침해 주세요. 홈의 "🧹 캐시 정리"를 누르고, "⚡ 가벼운 모드"를 켜면 느린 기기에서 도움이 돼요.', '게임 안 켜 실행 멈춰 멈춤 느려 렉 버벅 튕 로딩 검은 화면 오류 에러'],
    ['친구랑 같이 게임하려면?', '게임에서 방을 만들면 방 코드가 나와요. 친구가 같은 게임에서 그 코드를 입력하면 함께할 수 있어요. 친구 목록의 "함께하기"를 눌러도 돼요.', '친구 같이 함께 멀티 방 코드 초대 참여 들어오'],
    ['친구는 어떻게 추가하나요?', '왼쪽 메뉴의 👥 친구에서 이름이나 아이디를 검색해 요청을 보내세요. 상대가 수락하면 친구가 돼요.', '친구 추가 요청 신청 검색 수락 맺'],
    ['채팅은 어떻게 하나요?', '왼쪽 메뉴의 💬 채팅에서 친구를 골라 1:1로 대화하거나 그룹을 만들 수 있어요. 선생님이 채팅을 꺼 두면 보낼 수 없어요.', '채팅 대화 메시지 쪽지 디엠 DM 그룹 말 보내'],
    ['나쁜 말을 하거나 괴롭히는 사람이 있어요', '답하지 말고 신고해 주세요. 👤 계정의 "🚩 신고" 또는 친구 목록의 "🚩 신고"를 누르면 돼요. 그리고 꼭 선생님이나 보호자에게 바로 알려 주세요.', '욕 욕해 욕하 욕했 욕을 욕설 나쁜 말 괴롭 놀려 따돌 신고 차단 무서 협박 싫은'],
    ['루비는 어떻게 모으나요?', '게임을 해서 보상을 받거나, 하루 접속 보상을 받을 수 있어요. 게임 안 메뉴(≡)에서 소개 영상을 보면 보상이 있는 게임도 있어요.', '루비 돈 모으 벌 받 얻 보상 다이아'],
    ['거래소는 무엇인가요?', '✨ 기능의 "🏪 거래소"에서 아이템을 경매하거나 친구와 교환해요. 경매 판매 수수료는 10%이고, 상점에서 산 아이템만 거래돼요.', '거래소 거래 경매 교환 팔 판매 선물 아이템'],
    ['아바타는 어떻게 꾸미나요?', '왼쪽 메뉴의 🧍 아바타에서 모자·옷 등을 고른 뒤 "저장"을 누르세요. "코디 코드"로 친구와 꾸밈을 주고받을 수 있어요.', '아바타 캐릭터 옷 모자 꾸미 코디 입'],
    ['게임이나 맵을 직접 만들 수 있나요?', '왼쪽 메뉴의 🧱 스튜디오나 홈의 "🗺 맵 만들기"에서 만들 수 있어요. 맵은 선생님이 확인한 뒤 보일 수 있어요.', '만들 제작 스튜디오 맵 점프맵 퀴즈 창작 올리'],
    ['게임이 잠겼다고 나와요', '선생님이 수업 중에 잠근 게임이에요. 수업이 끝난 뒤 다시 해 보거나 선생님에게 물어보세요.', '잠김 잠겨 잠금 자물쇠 못 해 수업'],
    ['언어나 화면 색을 바꾸고 싶어요', '언어는 왼쪽 메뉴 아래의 🌐 버튼, 밝은 화면은 홈 위쪽의 "☀️ 밝게" 버튼으로 바꿔요.', '언어 영어 일본어 번역 밝게 어둡게 테마 색 화면'],
    ['앱으로 설치할 수 있나요?', '✨ 기능이나 홈의 "📲 앱 설치"를 눌러 보세요. 버튼이 없으면 브라우저 메뉴에서 "홈 화면에 추가"를 선택하면 돼요.', '앱 설치 다운로드 태블릿 휴대폰 컴퓨터 플레이스토어 홈 화면'],
    ['계정을 삭제(탈퇴)하고 싶어요', '👤 계정의 "🗑 회원 탈퇴"를 누르고 "탈퇴"를 입력하세요. 계정과 데이터가 지워지고 되돌릴 수 없어요. 보호자와 먼저 상의해 주세요.', '탈퇴 삭제 지우 계정 없애 그만'],
  ];
  const clean = s => String(s).toLowerCase().replace(/[^0-9a-z가-힣 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const grams = s => { const t = clean(s).replace(/ /g, ''), out = new Set(); for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2)); return out; };
  const INDEX = FAQ.map(([q, a, k]) => ({ q, a, words: clean(k).split(' '), g: grams(q) }));
  // 낱말이 겹치면 점수를 크게, 두 글자 조각이 겹치면 조금 줘요. 드문 낱말일수록 더 중요해요.
  function search(text) {
    const t = clean(text), tight = t.replace(/ /g, ''), g = grams(text);
    if (!tight) return [];
    const has = w => w.length === 1 ? t.split(' ').includes(w) : tight.includes(w);
    return INDEX.map(f => {
      let s = 0;
      f.words.forEach(w => { if (has(w)) s += 6 / INDEX.filter(x => x.words.includes(w)).length + Math.min(w.length, 4); });
      let same = 0; g.forEach(x => { if (f.g.has(x)) same++; });
      s += same * 0.8;
      return { f, s };
    }).filter(r => r.s >= 4).sort((a, b) => b.s - a.s).slice(0, 3).map(r => r.f);
  }

  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const item = (f, open) => { const d = el('details'); d.open = !!open; d.append(el('summary', f.q), el('p', f.a)); return d; };
  INDEX.forEach(f => $('faq').appendChild(item(f)));
  $('ask').onsubmit = e => {
    e.preventDefault();
    const box = $('result'), text = $('q').value.trim(); box.textContent = '';
    if (!text) return;
    const found = search(text);
    if (found.length) {
      box.appendChild(el('p', '이 도움말이 맞을 것 같아요.', 'muted'));
      found.forEach((f, i) => box.appendChild(item(f, i === 0)));
    } else box.appendChild(el('p', '딱 맞는 도움말을 찾지 못했어요. 아래에서 관리자에게 문의해 주세요.', 'box'));
    const more = el('button', '📮 해결이 안 되면 문의하기'); more.type = 'button';
    more.onclick = () => { if (!$('body').value) $('body').value = text; $('contact').scrollIntoView({ behavior: 'smooth' }); };
    box.appendChild(more);
  };

  /* ---------- 문의 (로그인한 사람) ---------- */
  const cfg = window.SABLOX_CONFIG || {};
  if (!window.supabase || !cfg.url || !cfg.key) return;
  const store = () => { try { return localStorage.getItem('sablox_auto') !== '0' ? localStorage : sessionStorage; } catch (e) { return sessionStorage; } };
  const sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { storage: { getItem: k => store().getItem(k), setItem: (k, v) => store().setItem(k, v), removeItem: k => { localStorage.removeItem(k); sessionStorage.removeItem(k); } } } });
  const KIND = { account: '계정·로그인', game: '게임', bug: '오류', safety: '안전', etc: '기타' };
  const when = d => new Date(d).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const card = (head, body, answer) => {
    const d = el('div', null, 'box'); d.append(el('div', head, 'muted'), el('p', body));
    if (answer) d.appendChild(el('p', '💬 답변: ' + answer, 'answer'));
    return d;
  };
  async function mine() {
    const box = $('mine'), { data, error } = await sb.rpc('inquiry_mine'); box.textContent = '';
    if (error) return box.appendChild(el('p', '내 문의를 불러오지 못했어요. 새로고침해 주세요.', 'muted'));
    if (!(data || []).length) return box.appendChild(el('p', '아직 보낸 문의가 없어요.', 'muted'));
    data.forEach(r => box.appendChild(card((KIND[r.kind] || '기타') + ' · ' + when(r.created_at) + (r.answer ? '' : ' · 답변 기다리는 중'), r.body, r.answer)));
  }
  async function inbox() {
    const box = $('inbox-list'), { data, error } = await sb.rpc('inquiry_list'); box.textContent = '';
    if (error) return box.appendChild(el('p', '문의를 불러오지 못했어요.', 'muted'));
    if (!(data || []).length) return box.appendChild(el('p', '받은 문의가 없어요.', 'muted'));
    data.forEach(r => {
      const d = card((r.display_name || r.username || '?') + ' (@' + (r.username || '-') + ') · ' + (KIND[r.kind] || '기타') + ' · ' + when(r.created_at), r.body, r.answer);
      const input = el('textarea'); input.maxLength = 500; input.placeholder = r.answer ? '답변 고치기' : '답변 쓰기'; input.setAttribute('aria-label', '답변');
      const b = el('button', '답변 보내기'); b.type = 'button';
      b.onclick = async () => {
        if (!input.value.trim()) return input.focus();
        b.disabled = true;
        const { error } = await sb.rpc('inquiry_answer', { p_id: r.id, p_answer: input.value });
        if (error) { b.disabled = false; b.textContent = '실패했어요. 다시 보내기'; return; }
        inbox();
      };
      d.append(input, b); box.appendChild(d);
    });
  }
  $('send').onsubmit = async e => {
    e.preventDefault();
    const text = $('body').value.trim(), out = $('send-msg'), btn = e.target.querySelector('button');
    if (text.length < 5) { out.textContent = '5글자 이상 적어 주세요.'; return; }
    btn.disabled = true;
    const { error } = await sb.rpc('inquiry_add', { p_kind: $('kind').value, p_body: text });
    btn.disabled = false;
    if (error) { out.textContent = /daily limit/.test(error.message || '') ? '문의는 하루에 5번까지 보낼 수 있어요.' : '보내지 못했어요. 잠시 뒤 다시 해 주세요.'; return; }
    $('body').value = ''; out.textContent = '✅ 보냈어요. 답변이 오면 아래에 보여요.'; mine();
  };
  (async () => {
    const { data } = await sb.auth.getSession();
    if (!data || !data.session) return;
    $('login-need').classList.add('hidden'); $('send').classList.remove('hidden'); $('mine-wrap').classList.remove('hidden');
    mine();
    const { data: admin } = await sb.rpc('is_admin');
    if (admin === true) { $('inbox-wrap').classList.remove('hidden'); await inbox(); if (location.hash === '#inbox') $('inbox').scrollIntoView(); }
  })();
})();
