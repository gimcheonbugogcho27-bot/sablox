// 가짜 Supabase: 실제 DB 없이 로그인한 화면을 띄워 버튼과 메뉴를 점검해요.
export function stubScript({ admin, rpc = {} }) {
  return `(() => {
  const ADMIN = ${admin ? 'true' : 'false'};
  const user = { id: '00000000-0000-0000-0000-000000000001', email: 't@t', user_metadata: {} };
  const rpcData = {
    is_admin: ADMIN, admin_usernames: ADMIN ? ['tester'] : [], claim_daily: -1, online_count: 1,
    news_list: [{ id: 1, kind: 'news', title: { ko: '테스트 소식' }, body: { ko: '본문' }, starts_at: new Date(Date.now() - 1000).toISOString(), ends_at: null, pinned: false }],
    discover_stats: { week: { chess: 5, speed: 2 }, now: { chess: 1 }, likes: { chess: [3, 0] }, mine: { speed: { fav: true, vote: 0 } }, plays: { speed: { days: 3, last: '2026-01-01T00:00:00Z' } }, recentdays: [['2026-01-01', 'speed']], today: '2026-01-01' },
    game_rank: [{ name: '테스터', days: 3, plays: 4, me: true }],
    admin_cmd_list: [], friend_list: [],
    avatar_friend_looks: [{ username: 'friend1', display_name: '친구1', title: '반장', config: {}, likes: 2, liked: false, me: false }], avatar_like_toggle: true,
    admin_action_log: [{ id: 1, actor: 'tester', action: '명령', detail: '/who', created_at: new Date().toISOString() }],
    ...${JSON.stringify(rpc)}
  };
  const q = table => {
    const row = table === 'profiles' ? { username: 'tester', display_name: '테스터', robux: 100, bio: '', title: '', terms_ver: 99 } : null;
    let single = false;
    const p = new Proxy(function () {}, { get(_, k) {
      if (k === 'then') return (ok, no) => Promise.resolve({ data: single ? row : [], error: null, count: 0 }).then(ok, no);
      if (k === 'maybeSingle' || k === 'single') return () => { single = true; return p; };
      return () => p;
    } });
    return p;
  };
  const chan = () => { const c = { on: (type, f, cb) => { (window.__on = window.__on || []).push([f && f.event, cb]); return c; }, subscribe: f => { if (f) setTimeout(() => f('SUBSCRIBED'), 0); return c; }, send: async () => 'ok', track: async () => 'ok', untrack: async () => 'ok', unsubscribe: async () => 'ok', presenceState: () => ({}) }; return c; };
  window.__rpcCalls = [];
  window.supabase = { createClient: () => ({
    auth: { getUser: async () => ({ data: { user }, error: null }), getSession: async () => ({ data: { session: { user, access_token: 'x' } }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), signOut: async () => ({}), refreshSession: async () => ({ data: {}, error: null }), updateUser: async () => ({ data: {}, error: null }), signInWithPassword: async () => ({ data: { user }, error: null }) },
    from: q,
    rpc: async (name, args) => { window.__rpcCalls.push([name, args]); return { data: name in rpcData ? rpcData[name] : null, error: null }; },
    channel: chan, removeChannel: async () => {}, getChannels: () => [],
    storage: { from: () => ({ upload: async () => ({ data: null, error: null }), getPublicUrl: () => ({ data: { publicUrl: '' } }), list: async () => ({ data: [], error: null }), remove: async () => ({}), download: async () => ({ data: null, error: null }), createSignedUrl: async () => ({ data: null, error: null }) }) }
  }) };
})();`;
}
