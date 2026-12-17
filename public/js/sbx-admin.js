/* 선생님 전용 관리자 패널 (게임 공통)
   - 플랫폼이 보낸 sablox-init 의 user.isAdmin 이 true 일 때만 보여요.
   - 게임은 아래 값만 읽어서 움직임에 반영하면 돼요.
     SBXA.on      : 관리자 기능이 켜졌는지
     SBXA.noclip  : true 면 벽·바닥 충돌을 무시해요
     SBXA.fly     : true 면 위아래로 떠요 (SBXA.vy 에 -1, 0, 1 이 들어가요)
     SBXA.speed   : true 면 이동 속도 ×2.5
     SBXA.mult()  : 속도 배율 (스피드 꺼짐이면 1)
     SBXA.vy      : 날기 중 위(+1)·아래(-1)·정지(0) 입력값
     SBXA.extra([{ label, fn }]) : 게임별 추가 버튼을 패널에 붙여요
     SBXA.toast(text) : 간단한 안내 문구
*/
(function () {
  'use strict';
  const SBXA = window.SBXA = {
    on: false, noclip: false, fly: false, speed: false, god: false, up: false, down: false, vy: 0,
    mult() { return this.on && this.speed ? 2.5 : 1; },
    extra(list) {
      if (!list || !list.length) return;
      const box = document.getElementById('sbxa-extra'); if (!box) { pendingExtra.push(list); return; }
      list.forEach(it => box.appendChild(mkBtn(it.label, it.fn)));
    },
    toast(t) { const m = document.getElementById('sbxa-toast'); if (!m) return; m.textContent = t; m.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => { m.style.opacity = 0; }, 1800); }
  };
  let toastT = 0, pendingExtra = [];
  const css = `
#sbxa-btn{position:fixed;right:10px;bottom:10px;z-index:99990;display:none;background:#7c3aed;color:#fff;border:1px solid #fff6;border-radius:12px;padding:7px 11px;font:900 13px system-ui,sans-serif;cursor:pointer}
#sbxa-panel{position:fixed;right:10px;bottom:52px;z-index:99991;display:none;flex-direction:column;gap:6px;width:200px;max-height:70vh;overflow:auto;background:#1e1b4bf2;border:1px solid #a78bfa;border-radius:14px;padding:10px;color:#fff;font:700 14px system-ui,sans-serif}
#sbxa-panel.open{display:flex}
#sbxa-panel button{background:#334155;color:#fff;border:1px solid #fff4;border-radius:10px;padding:8px;font:800 13px system-ui,sans-serif;cursor:pointer;text-align:left}
#sbxa-panel button.on{background:#7c3aed}
#sbxa-panel .ud{display:flex;gap:6px}#sbxa-panel .ud button{flex:1;text-align:center}
#sbxa-toast{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99992;background:#1e1b4bf2;color:#fff;border:1px solid #a78bfa;border-radius:12px;padding:8px 14px;font:800 14px system-ui,sans-serif;opacity:0;transition:opacity .2s;pointer-events:none}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function mkBtn(label, fn) { const b = document.createElement('button'); b.textContent = label; b.onclick = fn; return b; }
  function build() {
    const b = document.createElement('button'); b.id = 'sbxa-btn'; b.textContent = '🛠️ 관리자';
    const p = document.createElement('div'); p.id = 'sbxa-panel';
    const t = document.createElement('div'); t.id = 'sbxa-toast';
    const tog = (key, label) => { const el = mkBtn(label + ': 꺼짐', () => { SBXA[key] = !SBXA[key]; el.classList.toggle('on', SBXA[key]); el.textContent = label + ': ' + (SBXA[key] ? '켜짐' : '꺼짐'); if (key === 'fly') ud.style.display = SBXA.fly ? 'flex' : 'none'; }); return el; };
    const ud = document.createElement('div'); ud.className = 'ud'; ud.style.display = 'none';
    const hold = (label, key) => { const el = mkBtn(label, () => {}); const on = e => { e.preventDefault(); SBXA[key] = true; }, off = () => { SBXA[key] = false; }; el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off); return el; };
    ud.append(hold('▲ 위', 'up'), hold('▼ 아래', 'down'));
    const ex = document.createElement('div'); ex.id = 'sbxa-extra'; ex.style.cssText = 'display:flex;flex-direction:column;gap:6px';
    p.append(tog('noclip', '🧱 노클립'), tog('fly', '🕊️ 날기'), ud, tog('speed', '⚡ 스피드 ×2.5'), tog('god', '🛡️ 무적'), ex);
    b.onclick = () => p.classList.toggle('open');
    // 관리자만: 빈 곳을 마우스 왼쪽으로 두 번 클릭하면 🛠️ 버튼이 나타나고 다시 두 번 하면 사라져요
    document.addEventListener('dblclick', e => {
      if (!SBXA.on) return;
      if (e.target.closest && e.target.closest('button,select,input,textarea,a,#board,#sbxa-panel,#sbxa-btn')) return;
      const showing = b.style.display === 'block';
      b.style.display = showing ? 'none' : 'block';
      if (showing) p.classList.remove('open');
    });
    document.body.append(b, p, t);
    pendingExtra.splice(0).forEach(list => SBXA.extra(list));
    SBXA.on = true; b.style.display = 'none';
  }
  // 키보드: Space 위, Shift 아래 (날기 중)
  addEventListener('keydown', e => { if (SBXA.on && SBXA.fly) { if (e.code === 'Space') SBXA.up = true; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') SBXA.down = true; } });
  addEventListener('keyup', e => { if (e.code === 'Space') SBXA.up = false; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') SBXA.down = false; });
  // 매 프레임 게임이 읽을 날기 입력
  setInterval(() => { SBXA.vy = (SBXA.up ? 1 : 0) - (SBXA.down ? 1 : 0); }, 16);
  // 관리자 여부는 플랫폼이 보내는 sablox-init 메시지로만 판단해요
  addEventListener('message', e => {
    if (e.source !== window.parent || !e.data || e.data.type !== 'sablox-init') return;
    if (e.data.user && e.data.user.isAdmin === true && !SBXA.on) {
      if (document.body) build(); else addEventListener('DOMContentLoaded', build);
    }
  });
})();
