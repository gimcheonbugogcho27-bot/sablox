/* FloxLand 광고 보상 공용 라이브러리 — 게임 안에서 "📺 광고 보고 보상 받기" 버튼을 만들어요.
   - 광고 영상은 플랫폼(부모 창)이 재생하고, 끝까지 보면 결과(ok)를 돌려줘요.
   - 보상은 각 게임이 정해요: SBXAD.mount({ game, text: () => '보상 설명', give: () => {...} }) */
(function () {
  'use strict';
  const inFrame = window.parent !== window;
  const COOLDOWN = 180;                 // 같은 게임에서 광고 보상 간격(초)
  const pend = {};
  let seq = 0;
  const post = o => { try { parent.postMessage(o, '*'); } catch (e) { /* 무시 */ } };
  addEventListener('message', e => {
    const d = e.data || {};
    if (d.type !== 'sablox-ad-result' || !pend[d.reqId]) return;
    const p = pend[d.reqId];
    delete pend[d.reqId];
    clearTimeout(p.t);
    p.cb(!!d.ok, d.error || '');
  });
  function request(game, cb) {
    if (!inFrame) { cb(true, ''); return; }            // 단독 실행(테스트)일 때는 바로 보상
    const id = ++seq;
    pend[id] = { cb, t: setTimeout(() => { delete pend[id]; cb(false, 'timeout'); }, 180000) };
    post({ type: 'sablox-ad-request', game, reqId: id });
  }
  function mount(opt) {
    window.SBXAD.opt = opt;
    // IB 퀴즈도 같은 보상 함수를 써서 함께 붙여요
    const sc = document.createElement('script'); sc.src = '/games/iblib.js?v=3';
    sc.onload = () => { if (window.SBXIB) window.SBXIB.mount(opt); };
    document.head.appendChild(sc);
    const key = 'sbxad_' + opt.game;
    const left = () => { let t = 0; try { t = +localStorage.getItem(key) || 0; } catch (e) { /* 무시 */ } return Math.max(0, Math.ceil((t - Date.now()) / 1000)); };
    const css = document.createElement('style');
    css.textContent = '#adBtn{position:fixed;right:8px;top:52%;z-index:35;height:42px;padding:0 14px 0 12px;border-radius:21px;border:3px solid #fff;background:#7c3aed;color:#fff;font:900 14px system-ui,sans-serif;box-shadow:0 3px 12px #000a;cursor:pointer;animation:adPulse 1.6s infinite}@keyframes adPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}#adBtn.cd{background:#475569;opacity:.75;animation:none;font-size:12px}#adBox{position:fixed;inset:0;z-index:80;background:#000b;display:none;align-items:center;justify-content:center}#adBox>div{background:#111a33;border:3px solid #a78bfa;border-radius:18px;padding:18px;width:min(90vw,380px);text-align:center;color:#fff;font-family:system-ui,sans-serif}#adBox h3{margin:0 0 8px}#adBox p{margin:0 0 12px;line-height:1.5}#adBox button{border:0;border-radius:12px;padding:11px 16px;font-weight:900;font-size:15px;margin:4px;cursor:pointer}';
    css.textContent += '#adBtn{display:none!important}'; // 게임 안 버튼은 숨기고, 플랫폼 상단 📺 버튼만 사용
    document.head.appendChild(css);
    const btn = document.createElement('button');
    btn.id = 'adBtn'; btn.title = '광고 보고 보상 받기';
    document.body.appendChild(btn);
    const box = document.createElement('div');
    box.id = 'adBox';
    document.body.appendChild(box);
    const tell = (title, msg, ok) => {
      box.style.display = 'flex';
      box.innerHTML = '<div><h3>' + title + '</h3><p>' + msg + '</p>' + (ok ? '<button id="adGo" style="background:#7c3aed;color:#fff">📺 시청하기</button>' : '') + '<button id="adNo" style="background:#334155;color:#fff">' + (ok ? '취소' : '확인') + '</button></div>';
      box.querySelector('#adNo').onclick = () => { box.style.display = 'none'; };
      if (ok) box.querySelector('#adGo').onclick = ok;
    };
    function paint() {
      const l = left();
      if (l > 0) { btn.className = 'cd'; btn.innerHTML = '📺 ' + Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0'); }
      else { btn.className = ''; btn.innerHTML = '📺 소개 영상 보고 보상 받기'; }
    }
    btn.onclick = () => {
      const l = left();
      if (l > 0) { tell('📺 잠시만요', '다음 소개 영상 보상까지 ' + Math.floor(l / 60) + '분 ' + (l % 60) + '초 남았어요.'); return; }
      let txt = '';
      try { txt = opt.text(); } catch (e) { txt = '보상'; }
      tell('📺 광고 보고 보상 받기', '약 30초 광고를 끝까지 보면<br><b>' + txt + '</b><br>을(를) 받아요!', () => {
        box.style.display = 'none';
        request(opt.game, (ok, err) => {
          if (!ok) { tell('앗!', err === 'cooldown' ? '조금 뒤에 다시 시도해 주세요.' : '광고를 끝까지 보지 못해서 보상이 없어요.'); return; }
          try { localStorage.setItem(key, String(Date.now() + COOLDOWN * 1000)); } catch (e) { /* 무시 */ }
          let msg = '';
          try { msg = opt.give() || txt; } catch (e) { console.error('SBXAD give', e); }
          tell('🎁 보상 받았어요!', msg || txt);
          paint();
        });
      });
    };
    paint();
    setInterval(paint, 1000);
    addEventListener('message', e => { if (e.data && e.data.type === 'sablox-ad-open') btn.onclick(); });
    post({ type: 'sablox-ad-ready', game: opt.game });
  }
  window.SBXAD = { mount, request, opt: null };
})();
