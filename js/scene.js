// ============================================================
// scene.js — 店面剖面場景：每一層一條「帶」(band)
//   上：店面 store（外送出去賣）  中：吧台 prep（搖飲料）  下：食材 ingr 樓層（越下面越高級）
//   左側：送料升降梯（吧台每一輪會下去收食材再上來）
// 只負責「畫」，遊戲規則在 logic.js。
// ============================================================
import { CONFIG } from './config.js';
import * as L from './logic.js';
import { PLACEHOLDER, sprite } from './icons.js';

const BAND_BG = {
  store: 'band_storefront.png', prep: 'band_prep.png',
  ingr: (i) => `band_ingr_${i + 1}.png`, locked: 'band_ingr_locked.png',
};
// 沒有素材時的底色（每層一個顏色，越下面越深）
const FALLBACK_BG = {
  store: 'linear-gradient(#BFE6F2 0 62%, #E9D6BE 62%)',
  prep: 'linear-gradient(#FFF1DD 0 78%, #C98A55 78%)',
  ingr: ['#F3E2C8', '#EDD7BB', '#E5F0F4', '#E8D0B4', '#E8DDF0', '#DDEBD9'],
};

export const els = {};       // id → DOM 參考
let sceneEl, liftEl, cache = new Map();

const setText = (el, key, t) => { if (cache.get(key) !== t) { cache.set(key, t); el.textContent = t; } };
const setHTML = (el, key, h) => { if (cache.get(key) !== h) { cache.set(key, h); el.innerHTML = h; } };

export function fmt(n) {
  n = Math.floor(n);
  if (n < 10000) return n.toLocaleString('en-US');
  if (n < 1e8) return (n / 1e4).toFixed(n < 1e5 ? 1 : 0) + '萬';
  return (n / 1e8).toFixed(n < 1e9 ? 1 : 0) + '億';
}

// ---------- 建立場景 ----------
export function buildScene(S, handlers) {
  sceneEl = document.getElementById('scene');
  sceneEl.innerHTML = '';
  cache = new Map();
  const zone = CONFIG.gauge.zone;

  const band = (st) => {
    const c = L.stationCfg(S, st);
    const isIngr = st.kind === 'ingr';
    const b = document.createElement('div');
    b.className = `band band-${st.kind}`;
    b.id = 'band-' + st.id;
    const bgFile = isIngr ? BAND_BG.ingr(st.idx) : BAND_BG[st.kind];
    const fb = isIngr ? FALLBACK_BG.ingr[st.idx % FALLBACK_BG.ingr.length] : FALLBACK_BG[st.kind];
    b.style.background = `url(assets/${bgFile}) center/cover no-repeat, ${fb}`;

    const workerHTML = st.kind === 'ingr'
      ? sprite('char_helper_walk.png', PLACEHOLDER.helper, 'pose-walk') + sprite('char_helper_work.png', PLACEHOLDER.helper, 'pose-work')
      : st.kind === 'prep'
        ? sprite('char_barista_walk.png', PLACEHOLDER.barista, 'pose-walk') + sprite('char_barista_shake.png', PLACEHOLDER.barista, 'pose-work')
        : sprite('char_rider.png', PLACEHOLDER.rider, 'pose-walk');
    const pileHTML = st.kind === 'ingr'
      ? [1, 2, 3].map((k) => sprite(`prop_ingr_${k}.png`, PLACEHOLDER.ingrPile, `pile-${k}`)).join('')
      : st.kind === 'store'
        ? [1, 2, 3].map((k) => sprite(`prop_cups_${k}.png`, PLACEHOLDER.cupsPile, `pile-${k}`)).join('')
        : '';
    const mgrFile = { ingr: 'mgr_ingr.png', prep: 'mgr_prep.png', store: 'mgr_store.png' }[st.kind];

    b.innerHTML = `
      <div class="b-label"><span class="b-name">${c.name}</span><span class="lv"></span><span class="b-sub"></span><span class="tag-bn hidden">瓶頸</span></div>
      <div class="gauge"><div class="zone" style="left:${(0.5 - zone / 2) * 100}%;width:${zone * 100}%"></div>
        <div class="prog"></div><div class="needle"></div><div class="gauge-msg"></div><div class="mgr-timer"></div></div>
      ${pileHTML ? `<div class="pile">${pileHTML}<span class="stock hidden"></span></div>` : ''}
      <div class="worker">${workerHTML}</div>
      <div class="side">
        <button class="up"></button>
        <button class="hire"></button>
        <div class="mgr-badge hidden">${sprite(mgrFile, PLACEHOLDER.mgr('#FFC83D'))}</div>
      </div>
      ${isIngr && !st.unlocked ? `<div class="lock" style="background:url(assets/${BAND_BG.locked}) center/cover, #D9CBB8"><span class="lock-name">${c.name}</span><button class="btn unlock-btn"></button></div>` : ''}`;
    sceneEl.appendChild(b);

    const q = (s) => b.querySelector(s);
    const e = {
      band: b, lv: q('.lv'), sub: q('.b-sub'), bn: q('.tag-bn'),
      gauge: q('.gauge'), zone: q('.zone'), needle: q('.needle'), prog: q('.prog'), msg: q('.gauge-msg'), mgrTimer: q('.mgr-timer'),
      pile: q('.pile'), stock: q('.stock'), worker: q('.worker'),
      up: q('.up'), hire: q('.hire'), mgrBadge: q('.mgr-badge'),
      lock: q('.lock'), unlockBtn: q('.unlock-btn'),
    };
    els[st.id] = e;

    // 點站點：按下瞬間判定時機，放開時「沒在捲動」才算數（避免捲動誤觸）
    let down = null;
    b.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('button')) return;
      down = { x: ev.clientX, y: ev.clientY, t: performance.now(), perfect: L.inZone(S, st) };
    });
    b.addEventListener('pointerup', (ev) => {
      if (!down) return;
      const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y);
      const quick = performance.now() - down.t < 500;
      if (moved < 12 && quick) handlers.tap(st.id, down.perfect);
      down = null;
    });
    b.addEventListener('pointercancel', () => (down = null));
    e.up.addEventListener('click', () => handlers.upgrade(st.id));
    e.hire.addEventListener('click', () => handlers.hire(st.id));
    if (e.unlockBtn) e.unlockBtn.addEventListener('click', () => handlers.unlock(st.id));
  };

  band(S.store);
  band(S.prep);
  S.ingr.forEach(band);

  // 升降梯（跨吧台到食材樓層的左側欄）
  sceneEl.insertAdjacentHTML('beforeend', `<div class="shaft"></div><div class="lift">${sprite('prop_lift.png', PLACEHOLDER.lift)}</div>`);
  liftEl = sceneEl.querySelector('.lift');
}

export function unlockBand(id) {
  const e = els[id];
  if (e.lock) { e.lock.remove(); e.lock = null; }
}

// ---------- 角色位置（依這一輪的進度 p 計算）----------
function workerPose(st, p) {
  // 回傳 { x: 0~1 (帶寬比例), face: 1 右 / -1 左, work: bool }
  if (!st.busy) return { x: st.kind === 'store' ? 0.2 : 0.22, face: 1, work: false };
  if (st.kind === 'ingr') {
    if (p < 0.3) return { x: 0.22 + (p / 0.3) * 0.36, face: 1, work: false };
    if (p < 0.7) return { x: 0.58, face: 1, work: true };
    return { x: 0.58 - ((p - 0.7) / 0.3) * 0.36, face: -1, work: false };
  }
  if (st.kind === 'prep') {
    if (p < 0.5) return { x: 0.2, face: -1, work: false };              // 等升降梯
    if (p < 0.65) return { x: 0.2 + ((p - 0.5) / 0.15) * 0.38, face: 1, work: false };
    return { x: 0.58, face: 1, work: true };                             // 搖！
  }
  // store：騎出去再騎回來
  if (p < 0.45) return { x: 0.2 + (p / 0.45) * 0.95, face: 1, work: false };
  if (p < 0.55) return { x: 1.2, face: 1, work: false };
  return { x: 1.15 - ((p - 0.55) / 0.45) * 0.95, face: -1, work: false };
}

// ---------- 每幀更新 ----------
export function renderScene(S) {
  const tp = L.throughput(S);
  const firstLocked = S.ingr.find((g) => !g.unlocked);

  for (const st of L.stations(S)) {
    const e = els[st.id];
    const c = L.stationCfg(S, st);
    // 只顯示已解鎖 + 下一個要解鎖的樓層
    if (st.kind === 'ingr' && !st.unlocked) {
      const show = st === firstLocked;
      e.band.classList.toggle('hidden', !show);
      if (show) {
        setText(e.unlockBtn, st.id + 'ul', `解鎖 ${fmt(c.unlockCost)}`);
        e.unlockBtn.classList.toggle('no', S.cash < c.unlockCost);
      }
      continue;
    }

    setText(e.lv, st.id + 'lv', 'Lv' + st.level);
    const amt = L.amountPerCycle(S, st);
    setText(e.sub, st.id + 'sub', `${fmt(amt)}/輪`);
    e.bn.classList.toggle('hidden', !(S.started && tp.bottleneck === st.kind));

    // 量表 / 進度
    const can = L.canStart(S, st);
    const dur = c.duration;
    if (st.busy) {
      e.prog.style.width = (st.t / dur * 100) + '%';
      e.prog.classList.toggle('perfect', st.perfect);
      e.needle.style.display = e.zone.style.display = 'none';
      setText(e.msg, st.id + 'msg', '');
      e.mgrTimer.style.width = '0';
    } else {
      e.prog.style.width = '0';
      e.zone.style.display = e.needle.style.display = can ? '' : 'none';
      if (can) e.needle.style.left = (L.needlePos(st) * 100) + '%';
      setText(e.msg, st.id + 'msg', can ? '' : (st.kind === 'prep' ? '等食材…' : '等飲料…'));
      e.mgrTimer.style.width = (st.manager && can ? Math.min(1, st.idle / CONFIG.manager.delay) * 100 : 0) + '%';
    }
    e.band.classList.toggle('ready', can && !st.busy);

    // 角色
    const pose = workerPose(st, st.busy ? st.t / dur : 0);
    e.worker.style.left = (pose.x * 100) + '%';
    e.worker.style.transform = `translateX(-50%) scaleX(${pose.face})`;
    e.worker.classList.toggle('working', pose.work);
    e.worker.classList.toggle('moving', st.busy && !pose.work);

    // 庫存堆（食材樓層＝自己的庫存；店面＝吧台做好的飲料）
    if (e.pile) {
      const stock = st.kind === 'ingr' ? st.buffer : S.prep.buffer;
      const level = stock < 1 ? 0 : stock < amt * 1.5 ? 1 : stock < amt * 4 ? 2 : 3;
      e.pile.dataset.level = level;
      e.stock.classList.toggle('hidden', stock < 1);
      setText(e.stock, st.id + 'stk', fmt(stock));
    }

    // 升級 / 店長
    const cost = L.upgradeCost(S, st);
    const ms = L.nextMilestone(CONFIG, st.level);
    const isMs = ms && ms.level === st.level + 1;
    const gain = Math.round((L.amountPerCycle(S, st, st.level + 1) / amt - 1) * 100);
    setHTML(e.up, st.id + 'up', `升級<b>${fmt(cost)}</b><small>${isMs ? `產量 ×${ms.mult}！` : '+' + gain + '%'}</small>`);
    e.up.classList.toggle('no', S.cash < cost);
    e.up.classList.toggle('ms', !!isMs);
    e.hire.classList.toggle('hidden', st.manager);
    e.mgrBadge.classList.toggle('hidden', !st.manager);
    setHTML(e.hire, st.id + 'hire', `請店長<small>${fmt(c.managerCost)}</small>`);
    e.hire.classList.toggle('no', S.cash < c.managerCost);
  }

  // 升降梯：吧台每一輪的前半段下去最深的樓層收貨再上來
  const prepTop = els.prep.band.offsetTop;
  const deepest = [...S.ingr].reverse().find((g) => g.unlocked);
  const deepTop = els[deepest.id].band.offsetTop;
  const p = S.prep.busy ? S.prep.t / CONFIG.prep.duration : 1;
  const k = p < 0.25 ? p / 0.25 : p < 0.5 ? 1 - (p - 0.25) / 0.25 : 0;
  const bandH = els.prep.band.offsetHeight;
  liftEl.style.transform = `translateY(${prepTop + (deepTop - prepTop) * k + bandH * 0.3}px)`;
  const shaft = sceneEl.querySelector('.shaft');
  shaft.style.top = prepTop + 'px';
  shaft.style.height = (deepTop + els[deepest.id].band.offsetHeight - prepTop) + 'px';
}

// 飄字特效
export function floatText(id, text, cls, x = 45, y = 55) {
  const e = els[id];
  if (!e) return;
  const f = document.createElement('div');
  f.className = 'float ' + cls; f.textContent = text;
  f.style.left = x + '%'; f.style.top = y + '%';
  e.band.appendChild(f);
  setTimeout(() => f.remove(), 900);
}

export function shake(id) {
  const b = els[id]?.band;
  if (!b) return;
  b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
}
