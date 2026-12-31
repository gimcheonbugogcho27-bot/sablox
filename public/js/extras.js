// 로비 편의: 새 게임 표시(7), 조작 아이콘(9), 첫 게임 배지(14), 버전·진단(179·180), 번역 오류 신고(163)
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가 */ } };
  if (window.I18N && I18N.table) I18N.table(`
새 게임|New game|新しいゲーム|Juego nuevo|新游戏|Trò chơi mới|Jogo novo
🏅 첫 게임 도전 배지|🏅 First game badge|🏅 初ゲームバッジ|🏅 Insignia del primer juego|🏅 首次游戏徽章|🏅 Huy hiệu trò chơi đầu tiên|🏅 Selo do primeiro jogo
🩺 문제 진단|🩺 Diagnostics|🩺 問題診断|🩺 Diagnóstico|🩺 问题诊断|🩺 Chẩn đoán|🩺 Diagnóstico
🌐 번역 오류 신고|🌐 Report a translation error|🌐 翻訳ミスを報告|🌐 Reportar error de traducción|🌐 报告翻译错误|🌐 Báo lỗi dịch|🌐 Informar erro de tradução
`);
  function icons(key) {
    const c = window.SABLOX_CORE, h = c && c.help && c.help(key); if (!h) return '';
    const t = h.t || '', out = [];
    if (/조이스틱/.test(t)) out.push('🕹️');
    if (/드래그|끌|밀어/.test(t)) out.push('↔️');
    if (/탭|누르|버튼/.test(t)) out.push('👆');
    if (h.k && /WASD|키|마우스|클릭/.test(h.k)) out.push('⌨️');
    return out.join(' ');
  }
  function decorate() {
    const cards = [...document.querySelectorAll('#game-list .game-card[data-key]')]; if (!cards.length) return;
    const c = window.SABLOX_CORE, all = c ? c.games().map(g => g.key) : [];
    let seen = get('fl_seen_games', null);
    if (!seen && all.length) { seen = {}; all.forEach(k => { seen[k] = 0; }); set('fl_seen_games', seen); }
    let changed = false;
    all.forEach(k => { if (seen && seen[k] === undefined) { seen[k] = Date.now(); changed = true; } });
    if (changed) set('fl_seen_games', seen);
    cards.forEach(card => {
      if (card.dataset.fx) return; card.dataset.fx = 1;
      const k = card.dataset.key, i = icons(k);
      if (i) { const e = document.createElement('i'); e.className = 'ctl-icons'; e.textContent = i; e.style.cssText = 'font-style:normal;font-size:13px;letter-spacing:2px'; card.appendChild(e); }
      if (seen && seen[k] && Date.now() - seen[k] < 7 * 864e5) { const b = document.createElement('i'); b.className = 'new-badge'; b.textContent = '새 게임'; b.style.cssText = 'font-style:normal;font-size:12px;font-weight:800;color:#111;background:#fde047;border-radius:8px;padding:2px 8px;align-self:flex-start'; card.appendChild(b); }
    });
    const me = $('me-name');
    if (me && !$('first-badge') && get('fl_first_game', 0)) { const s = document.createElement('span'); s.id = 'first-badge'; s.textContent = ' 🏅'; s.title = '첫 게임 도전 배지'; me.after(s); }
  }
  async function diagnose() {
    let ver = '-', net = '❌';
    try { const t0 = performance.now(); const r = await fetch('/api/version', { cache: 'no-store' }); ver = (await r.json()).v; net = '✅ (' + Math.round(performance.now() - t0) + 'ms)'; } catch (e) { /* 연결 안 됨 */ }
    const gl = !!document.createElement('canvas').getContext('webgl');
    let store = false; try { localStorage.setItem('fl_t', '1'); localStorage.removeItem('fl_t'); store = true; } catch (e) { /* 차단 */ }
    alert(['FloxLand ' + ver, '서버 연결 ' + net, '3D 그래픽 ' + (gl ? '✅' : '❌'), '저장 공간 ' + (store ? '✅' : '❌'), '화면 ' + innerWidth + '×' + innerHeight, navigator.userAgent].join('\n'));
  }
  async function report() {
    const text = prompt('어느 화면의 어떤 말이 이상한가요?'); if (!text || !text.trim()) return;
    const c = window.SABLOX_CORE, sb = c && c.sb && c.sb(); if (!sb) return;
    const lang = document.documentElement.lang || 'ko';
    const { error } = await sb.rpc('inquiry_add', { p_kind: 'etc', p_body: ('[번역 ' + lang + '] ' + text.trim()).slice(0, 300) });
    alert(error ? '보내지 못했어요. 잠시 후 다시 해 주세요' : '고마워요! 선생님께 전달했어요');
  }
  function footer() {
    const f = $('site-footer'); if (!f || $('btn-diag')) return;
    const row = document.createElement('div'); row.style.cssText = 'margin-top:8px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap';
    [['btn-diag', '🩺 문제 진단', diagnose], ['btn-tr-report', '🌐 번역 오류 신고', report]].forEach(([id, label, fn]) => {
      const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'ghost'; b.textContent = label; b.style.cssText = 'font-size:12px;padding:6px 10px'; b.onclick = fn; row.appendChild(b);
    });
    f.appendChild(row);
  }
  const start = () => { footer(); const l = $('game-list'); if (l) new MutationObserver(decorate).observe(l, { childList: true }); decorate(); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
})();
