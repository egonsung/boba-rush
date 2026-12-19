// ============================================================
// track.js — 數據埋點（Demo 版：存在 localStorage + console）
// 正式版把 send() 換成 Firebase / GameAnalytics 即可
// 事件：open, start_click, day_start, upgrade, hire, unlock, buy_delivery, renovate,
//       rush_end, ad_offer, ad_show, ad_complete, rescue_skip, day_end（含 perfectRate）
// ============================================================
const KEY = 'boba_events';
const MAX = 400;

export function track(name, props = {}) {
  const e = { t: Date.now(), name, ...props };
  try {
    const arr = JSON.parse(localStorage.getItem(KEY) || '[]');
    arr.push(e);
    localStorage.setItem(KEY, JSON.stringify(arr.slice(-MAX)));
  } catch { /* 隱私模式等情況忽略 */ }
  if (location.search.includes('debug')) console.info('[track]', name, props);
}

export function readEvents() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}
