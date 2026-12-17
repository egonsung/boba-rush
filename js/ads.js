// ============================================================
// ads.js — 模擬廣告：全螢幕「廣告（模擬）」，倒數 N 秒後可關閉
// showAd({kind:'interstitial'|'rewarded', reward:'文字'}) → Promise<boolean 是否看完>
// ============================================================
import { CONFIG } from './config.js';
import { track } from './track.js';

const $ = (id) => document.getElementById(id);

export function showAd({ kind, placement, reward = '' }) {
  return new Promise((resolve) => {
    const el = $('ad'), btn = $('ad-close');
    $('ad-kind').textContent = kind === 'rewarded' ? '獎勵影片' : '插頁廣告';
    $('ad-reward').textContent = reward ? `看完可獲得：${reward}` : '';
    el.classList.remove('hidden');
    track('ad_show', { kind, placement });

    let left = CONFIG.ad.countdown;
    btn.disabled = true; btn.textContent = left;
    const iv = setInterval(() => {
      left -= 1;
      if (left > 0) { btn.textContent = left; return; }
      clearInterval(iv);
      btn.disabled = false; btn.textContent = '✕';
    }, 1000);

    btn.onclick = () => {
      if (btn.disabled) return;
      el.classList.add('hidden');
      btn.onclick = null;
      track('ad_complete', { kind, placement });
      resolve(true);
    };
  });
}
