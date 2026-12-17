// ============================================================
// scene.js — 店面剖面（一個畫面，不捲動）
//   上 25%：店面 store（客人排隊 → 收銀 → 賣出）
//   中 25%：吧台 prep（搖飲料、封口）
//   下 50%：備料區 2×3 格，每格一個備料站 = 菜單上的一款飲料
// 只負責「畫」，遊戲規則在 logic.js。背景圖依翻修等級切換（缺圖時往下一級找，最後用底色）。
// ============================================================
import { CONFIG } from './config.js';
import * as L from './logic.js';
import { PLACEHOLDER, sprite } from './icons.js';

// 角色分工（美術 prompt 用同一份名單，見 docs/art-prompts.md）
export const CAST = {
  store: { file: 'char_cashier.png', ph: () => PLACEHOLDER.person('#E2647C', '#5A3A22', true) },
  prep: { file: 'char_barista.png', ph: () => PLACEHOLDER.person('#6DBB4F', '#2B1D14') },
  ingr: [
    { file: 'char_st1.png', ph: () => PLACEHOLDER.bear('#F6E7D2') },
    { file: 'char_st2.png', ph: () => PLACEHOLDER.person('#C98A55', '#DDD', false, true) },
    { file: 'char_st3.png', ph: () => PLACEHOLDER.cat() },
    { file: 'char_st4.png', ph: () => PLACEHOLDER.pangolin() },
    { file: 'char_st5.png', ph: () => PLACEHOLDER.bird() },
    { file: 'char_st6.png', ph: () => PLACEHOLDER.monkey() },
  ],
};
const CUSTOMERS = 6;

export const els = {};       // id → DOM 參考
let sceneEl, cache = new Map(), custShift = 0;

const setText = (el, key, t) => { if (cache.get(key) !== t) { cache.set(key, t); el.textContent = t; } };
const setHTML = (el, key, h) => { if (cache.get(key) !== h) { cache.set(key, h); el.innerHTML = h; } };

export function fmt(n) {
  n = Math.floor(n);
  if (n < 10000) return n.toLocaleString('en-US');
  if (n < 1e8) return (n / 1e4).toFixed(n < 1e5 ? 1 : 0) + '萬';
  return (n / 1e8).toFixed(n < 1e9 ? 1 : 0) + '億';
}

// 卡片上空間小：1,000–9,999 寫成「1.3千」
const fmtShort = (n) => (n >= 1000 && n < 10000 ? (Math.floor(n / 100) / 10) + '千' : fmt(n));

// 背景：bg_<zone>_t<翻修等級>.png，缺圖往下一級找，最後是底色
const FALLBACK_BG = {
  store: 'linear-gradient(#CFE9F1 0 58%, #E9D6BE 58%)',
  prep: 'linear-gradient(#FFF1DD 0 74%, #C98A55 74%)',
  stations: 'linear-gradient(#F3E2C8, #E8D0B4)',
};
function bgFor(zone, tier) {
  const layers = [];
  for (let t = tier; t >= 0; t--) layers.push(`url(assets/bg_${zone}_t${t + 1}.png) center/cover no-repeat`);
  return [...layers, FALLBACK_BG[zone]].join(', ');
}
export function applyTierArt(S) {
  els.store.band.style.background = bgFor('store', S.tier);
  els.prep.band.style.background = bgFor('prep', S.tier);
  els.zoneSt.style.background = bgFor('stations', S.tier);
}

// ---------- 共用：量表 ----------
const gaugeHTML = (zone) => `<div class="gauge"><div class="zone" style="left:${(0.5 - zone / 2) * 100}%;width:${zone * 100}%"></div>
  <div class="prog"></div><div class="needle"></div><div class="gauge-msg"></div><div class="mgr-timer"></div></div>`;

// 點站點：按下瞬間判定時機，放開時沒移動才算數（避免誤觸）
function bindTap(root, S, st, handlers) {
  let down = null;
  root.addEventListener('pointerdown', (ev) => {
    if (ev.target.closest('button')) return;
    down = { x: ev.clientX, y: ev.clientY, t: performance.now(), perfect: L.inZone(S, st) };
  });
  root.addEventListener('pointerup', (ev) => {
    if (!down) return;
    const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y);
    if (moved < 12 && performance.now() - down.t < 500) handlers.tap(st.id, down.perfect);
    down = null;
  });
  root.addEventListener('pointercancel', () => (down = null));
}

const q = (root, s) => root.querySelector(s);
function refs(root) {
  return {
    band: root, lv: q(root, '.lv'), sub: q(root, '.b-sub'), bn: q(root, '.tag-bn'),
    gauge: q(root, '.gauge'), zone: q(root, '.zone'), needle: q(root, '.needle'), prog: q(root, '.prog'),
    msg: q(root, '.gauge-msg'), mgrTimer: q(root, '.mgr-timer'),
    worker: q(root, '.worker'), stock: q(root, '.stock'), up: q(root, '.up'), mgrBadge: q(root, '.mgr-badge'),
  };
}

// ---------- 建立場景 ----------
export function buildScene(S, handlers) {
  sceneEl = document.getElementById('scene');
  sceneEl.innerHTML = '';
  cache = new Map();
  const zone = CONFIG.gauge.zone;
  const mgrBadge = `<div class="mgr-badge hidden">${sprite('icon_manager.png', PLACEHOLDER.mgrBadge)}</div>`;
  const upBtn = '<button class="up" aria-label="升級"></button>';

  // ===== 上：店面 =====
  const store = document.createElement('div');
  store.className = 'band band-store';
  store.innerHTML = `
    <div class="b-label"><span class="b-name">店面</span><span class="tier-chip"></span><span class="lv"></span><span class="b-sub"></span><span class="tag-bn hidden">瓶頸</span></div>
    ${gaugeHTML(zone)}
    <div class="queue">${[0, 1, 2].map((k) => `<div class="cust c${k}"></div>`).join('')}</div>
    <div class="counter">${sprite('prop_cups.png', PLACEHOLDER.cupsPile)}<span class="stock hidden"></span></div>
    <div class="worker">${sprite(CAST.store.file, CAST.store.ph())}</div>
    <div class="side">${upBtn}${mgrBadge}</div>
    <button class="reno"></button>`;
  sceneEl.appendChild(store);
  els.store = refs(store);
  els.store.reno = q(store, '.reno');
  els.store.tier = q(store, '.tier-chip');
  els.store.custs = [...store.querySelectorAll('.cust')];
  bindTap(store, S, S.store, handlers);
  els.store.up.addEventListener('click', () => handlers.openSheet('store'));
  els.store.reno.addEventListener('click', () => handlers.renovate());

  // ===== 中：吧台 =====
  const prep = document.createElement('div');
  prep.className = 'band band-prep';
  prep.innerHTML = `
    <div class="b-label"><span class="b-name">吧台</span><span class="lv"></span><span class="b-sub"></span><span class="tag-bn hidden">瓶頸</span></div>
    ${gaugeHTML(zone)}
    <div class="tray">${sprite('prop_tray.png', PLACEHOLDER.tray)}<span class="stock hidden"></span></div>
    <div class="worker">${sprite(CAST.prep.file, CAST.prep.ph())}</div>
    <div class="sealer">${sprite('prop_sealer.png', PLACEHOLDER.sealer)}</div>
    <div class="side">${upBtn}${mgrBadge}</div>`;
  sceneEl.appendChild(prep);
  els.prep = refs(prep);
  bindTap(prep, S, S.prep, handlers);
  els.prep.up.addEventListener('click', () => handlers.openSheet('prep'));

  // ===== 下：備料區 2×3 =====
  const zoneSt = document.createElement('div');
  zoneSt.className = 'zone-stations';
  sceneEl.appendChild(zoneSt);
  els.zoneSt = zoneSt;
  S.ingr.forEach((g) => {
    const c = L.stationCfg(S, g);
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="c-head"><span class="b-name">${c.name}</span><span class="lv"></span><span class="tag-bn hidden">瓶頸</span></div>
      ${gaugeHTML(zone)}
      <div class="c-art">
        <div class="prop">${sprite(`prop_st${g.idx + 1}.png`, PLACEHOLDER.station[g.idx])}<span class="stock hidden"></span></div>
        <div class="worker">${sprite(CAST.ingr[g.idx].file, CAST.ingr[g.idx].ph())}</div>
      </div>
      <div class="c-foot"><span class="b-sub"></span>${upBtn}</div>
      ${mgrBadge}
      <div class="c-lock"><div class="lock-name">${c.name}</div><div class="lock-why"></div><button class="btn unlock-btn"></button></div>`;
    zoneSt.appendChild(card);
    const e = refs(card);
    e.lock = q(card, '.c-lock'); e.lockWhy = q(card, '.lock-why'); e.unlockBtn = q(card, '.unlock-btn');
    els[g.id] = e;
    bindTap(card, S, g, handlers);
    e.up.addEventListener('click', () => handlers.openSheet(g.id));
    e.unlockBtn.addEventListener('click', () => handlers.unlock(g.id));
  });

  custShift = 0;
  drawCustomers();
  applyTierArt(S);
}

// 客人：3 個排隊位置，每賣出一杯就換下一位
function drawCustomers() {
  els.store.custs.forEach((el, k) => {
    const n = ((custShift + k) % CUSTOMERS) + 1;
    el.innerHTML = sprite(`char_cust${n}.png`, PLACEHOLDER.customer(n));
  });
}
export function serveCustomer() {
  const front = els.store.custs[0];
  front.classList.remove('leave'); void front.offsetWidth; front.classList.add('leave');
  setTimeout(() => { custShift++; drawCustomers(); front.classList.remove('leave'); }, 350);
}

// ---------- 每幀更新 ----------
function renderStation(S, st, e, tp, best) {
  const c = L.stationCfg(S, st);
  setText(e.lv, st.id + 'lv', 'Lv' + st.level);
  const amt = L.amountPerCycle(S, st);
  setText(e.sub, st.id + 'sub', `${st.kind === 'ingr' ? fmtShort(amt) : fmt(amt)}/輪`);
  const isBn = S.started && tp.bottleneck === st.kind && (st.kind !== 'ingr' || st === best);
  e.bn.classList.toggle('hidden', !isBn);

  const can = L.canStart(S, st);
  if (st.busy) {
    e.prog.style.width = (st.t / c.duration * 100) + '%';
    e.prog.classList.toggle('perfect', st.perfect);
    e.needle.style.display = e.zone.style.display = 'none';
    setText(e.msg, st.id + 'msg', '');
    e.mgrTimer.style.width = '0';
  } else {
    e.prog.style.width = '0';
    e.zone.style.display = e.needle.style.display = can ? '' : 'none';
    if (can) e.needle.style.left = (L.needlePos(st) * 100) + '%';
    setText(e.msg, st.id + 'msg', can ? '' : (st.kind === 'prep' ? '等備料…' : '等飲料…'));
    e.mgrTimer.style.width = (st.manager && can ? Math.min(1, st.idle / CONFIG.manager.delay) * 100 : 0) + '%';
  }
  e.band.classList.toggle('ready', can && !st.busy);
  e.worker.classList.toggle('working', st.busy);

  // 升級按鈕：買得起就亮
  const cost = L.upgradeCost(S, st);
  const ms = L.nextMilestone(CONFIG, st.level);
  setHTML(e.up, st.id + 'up', `<i>⬆</i><small>${st.kind === 'ingr' ? fmtShort(cost) : fmt(cost)}</small>`);
  e.up.classList.toggle('no', S.cash < cost);
  e.up.classList.toggle('ms', !!ms && ms.level === st.level + 1);
  e.up.classList.toggle('hire-ready', !st.manager && S.cash >= c.managerCost);
  e.mgrBadge.classList.toggle('hidden', !st.manager);
}

export function renderScene(S) {
  const tp = L.throughput(S);
  const best = L.bestIngr(S);
  const slots = L.slots(S);
  const next = L.nextUnlock(S);

  renderStation(S, S.store, els.store, tp, best);
  renderStation(S, S.prep, els.prep, tp, best);

  // 店面：做好的飲料數 + 翻修按鈕
  setText(els.store.tier, 'tier', L.tierCfg(S).name);
  const drinks = S.prep.buffer;
  els.store.stock.classList.toggle('hidden', drinks < 1);
  setText(els.store.stock, 'stk-store', fmt(drinks));
  const nt = L.nextTier(S);
  if (nt) {
    setHTML(els.store.reno, 'reno', `翻修：${nt.name}<b>${fmt(nt.cost)}</b>`);
    els.store.reno.classList.toggle('no', S.cash < nt.cost);
    els.store.reno.classList.remove('teaser');
  } else {
    setHTML(els.store.reno, 'reno', `${CONFIG.renovation.branchTeaser}<b>即將開幕</b>`);
    els.store.reno.classList.add('teaser');
  }
  // 吧台：等著被做的備料
  const stock = L.ingrStock(S);
  els.prep.stock.classList.toggle('hidden', stock < 1);
  setText(els.prep.stock, 'stk-prep', fmt(stock));

  // 備料站
  for (const g of S.ingr) {
    const e = els[g.id];
    const c = L.stationCfg(S, g);
    e.band.classList.toggle('locked', !g.unlocked);
    if (!g.unlocked) {
      e.band.classList.remove('ready');
      let why, btn = '';
      if (g.idx >= slots) {
        const need = CONFIG.renovation.tiers.find((t) => t.slots > g.idx);
        why = `翻修<br>「${need.name}」<br>後開放`;
      } else if (g === next) {
        why = '新飲料！';
        btn = `開站 ${fmt(c.unlockCost)}`;
      } else {
        why = `先開「${L.stationCfg(S, S.ingr[g.idx - 1]).name}」`;
      }
      setHTML(e.lockWhy, g.id + 'why', why);
      e.unlockBtn.classList.toggle('hidden', !btn);
      if (btn) {
        setText(e.unlockBtn, g.id + 'ul', btn);
        e.unlockBtn.classList.toggle('no', S.cash < c.unlockCost);
      }
      continue;
    }
    renderStation(S, g, e, tp, best);
    e.stock.classList.toggle('hidden', g.buffer < 1);
    setText(e.stock, g.id + 'stk', fmt(g.buffer));
  }
}

// 飄字特效
export function floatText(id, text, cls, x = 50, y = 50) {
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
