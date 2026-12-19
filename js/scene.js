// ============================================================
// scene.js — v0.4 畫面
//   一開始整個畫面是店：空房間 + 一件件家具圖層（js/shop_layers.js，tools/shop_layers.py 產生）
//       三個工作是圖上的面板：接單（入口）→ 製作（吧台）→ 出杯（櫃台交給客人）；外送（機車）是一次買斷的升級
//   往下滑（或點底部的「飲料菜單 ▼」）：飲料菜單 2×3 升級卡（不生產，決定每杯售價）
//   升級直接在面板 / 卡片上：點 ⬆ 升 1 級，按住連續升級；工作面板下面掛著「請店長」，請了店員才會出現在店裡
// 圖上的位置都用「整張原圖的百分比」（1125×2000），螢幕矮的時候只是鏡頭裁掉屋頂 / 最底下。
// 只負責「畫」，遊戲規則在 logic.js。
// ============================================================
import { CONFIG } from './config.js';
import * as L from './logic.js';
import { PLACEHOLDER, sprite } from './icons.js';
import { SHOP_FULL, SHOP_CROP, SHOP_LAYERS } from './shop_layers.js';

// 圖上的點（整張原圖的 %）：chip = 工作面板左上角；角色 = 腳的位置（x 中心、y 底部）、h = 身高
const SPOTS = {
  order: { chip: { left: 1, top: 25.7 } },      // 左上：入口旁（客人從這裡點單）
  serve: { chip: { right: 1, top: 35.1 } },     // 右側：右邊收銀機 / 高腳椅
  prep: { chip: { left: 34, top: 54.6 } },      // 吧台冰箱門（備料台上方）
  delivery: { chip: { left: 60, top: 18.3 } },  // 機車上方（買了外送，機車才會出現）
  cashier: { x: 37, y: 47.6, h: 12.5 },         // 左收銀機前（腳要在櫃台圖層底部之下，才會畫在櫃台前面）
  barista: { x: 22, y: 56.2, h: 12.5 },         // 吧台左端、果汁機旁
  server: { x: 64, y: 47.6, h: 12.5 },          // 右收銀機前（第三位店員：出杯；位置等圖來了再對）
  queue: [{ x: 57, y: 32 }, { x: 49, y: 33 }, { x: 41, y: 34.6 }],   // 最後一個 = 排最前面
  custH: 11,   // 1700px 高的客人；矮的客人（柴犬、小孩、阿嬤）按比例變矮
};

// 角色名單（美術 prompt 用同一份名單，見 docs/art-prompts.md）
// 店員有動作圖（tools/staff_frames.py 產生）：char_<角色>_<姿勢>.webp，aspect = 寬 / 高
// 每位店員 = 一個工作的店長：請了才出現在店裡（task）。optional = 還沒有圖：缺圖時整個不顯示（不用佔位圖）
export const CAST = {
  cashier: { task: 'order', poses: ['idle', 'order'], aspect: 285 / 600, ph: () => PLACEHOLDER.person('#E2647C', '#5A3A22', true) },
  barista: { task: 'prep', poses: ['idle', 'ready', 'shake1', 'shake2'], aspect: 335 / 600, ph: () => PLACEHOLDER.person('#6DBB4F', '#2B1D14') },
  server: { task: 'serve', poses: ['idle', 'serve'], aspect: 300 / 600, optional: true },
};
const STAFF = ['cashier', 'barista', 'server'];
// 客人 10 位 × 2 個姿勢（tools/staff_frames.py 產生）：char_cust<n>_wait.webp（排隊）/ _drink.webp（拿到飲料離開）
//   aspect = 寬 / 高；hp = 原圖身高（px），用來保留高矮比例：1700px 的人 = SPOTS.custH
CAST.customers = [
  { name: '運動少年', aspect: 268 / 600, hp: 1691 },
  { name: '阿伯', aspect: 307 / 600, hp: 1630 },
  { name: '高中生', aspect: 201 / 600, hp: 1606 },
  { name: '阿嬤', aspect: 398 / 600, hp: 1349 },
  { name: '上班族', aspect: 318 / 600, hp: 1502 },
  { name: '柴犬', aspect: 351 / 600, hp: 1248 },
  { name: '觀光客', aspect: 308 / 600, hp: 1698 },
  { name: '大學生', aspect: 264 / 600, hp: 1673 },
  { name: '小朋友', aspect: 367 / 600, hp: 1360 },
  { name: '畫家', aspect: 214 / 600, hp: 1674 },
];
const CUST_REF_H = 1700;
let custOrder = [];   // 客人出場順序（每天洗牌一次，排完再洗）
const custAt = (i) => {
  while (custOrder.length <= i) {
    const deck = CAST.customers.map((_, k) => k);
    for (let k = deck.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [deck[k], deck[j]] = [deck[j], deck[k]]; }
    if (custOrder.length && deck[0] === custOrder[custOrder.length - 1]) deck.push(deck.shift());   // 接縫不要連續同一位
    custOrder.push(...deck);
  }
  return custOrder[i];
};

export const els = {};
let cache = new Map(), custShift = 0;
const setText = (el, key, t) => { if (cache.get(key) !== t) { cache.set(key, t); el.textContent = t; } };
const setHTML = (el, key, h) => { if (cache.get(key) !== h) { cache.set(key, h); el.innerHTML = h; } };

export function fmt(n) {
  n = Math.floor(n);
  if (n < 10000) return n.toLocaleString('en-US');
  if (n < 1e8) return (n / 1e4).toFixed(n < 1e5 ? 1 : 0) + '萬';
  return (n / 1e8).toFixed(n < 1e9 ? 1 : 0) + '億';
}
export const fmtShort = (n) => (n >= 1000 && n < 10000 ? (Math.floor(n / 100) / 10) + '千' : fmt(n));
export const fmtCups = (n) => (n < 100 ? (Math.round(n * 10) / 10).toString() : fmt(n));

// ---------- 圖層 ----------
// 原圖像素 → 整張圖的 %；z-index = 物件底部的 y（越下面越前面），角色用腳的位置，所以會自然前後遮擋
const pctX = (x) => (x / SHOP_FULL.w) * 100;
const pctY = (y) => (y / SHOP_FULL.h) * 100;
const zOfFeet = (yPct) => Math.round((yPct / 100) * SHOP_FULL.h);

// 翻修：shop_<名稱>_t<等級>.webp 存在就用，沒有就往下一級找，最後用基本圖
const exists = new Map();
function probe(url) {
  if (!exists.has(url)) exists.set(url, new Promise((ok) => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); i.src = url; }));
  return exists.get(url);
}
async function tierSrc(file, tier) {
  const dot = file.lastIndexOf('.');
  for (let t = tier + 1; t >= 2; t--) {
    const url = `assets/${file.slice(0, dot)}_t${t}${file.slice(dot)}`;
    if (await probe(url)) return url;
  }
  return 'assets/' + file;
}
export function applyTierArt(S) {
  if (!els.layers) return;
  for (const [img, file] of els.layers) tierSrc(file, S.tier).then((src) => { if (img.getAttribute('src') !== src) img.src = src; });
}

// 鏡頭：店面用滿寬度；畫面高度 = 一個螢幕（扣掉底部「飲料菜單」那一條）。
// 放得下整張就整張；放不下先裁屋頂（最多裁到屋簷下），再裁最底下的備料架。
export function layoutShop() {
  const sc = document.getElementById('scene'), shop = els.shop;
  if (!sc || !shop) return;
  const w = sc.clientWidth, k = w / SHOP_FULL.w;
  const peek = els.menuHead ? els.menuHead.offsetHeight : 36;
  const viewH = Math.max(200, sc.clientHeight - peek);
  const roomH = Math.min(SHOP_FULL.h, viewH / k);          // 看得到的原圖高度（像素）
  const y0 = Math.min(SHOP_CROP.y, SHOP_FULL.h - roomH);    // 從哪裡開始看
  shop.style.height = roomH * k + 'px';
  els.stage.style.height = SHOP_FULL.h * k + 'px';
  els.stage.style.top = -y0 * k + 'px';
  els.menu.style.minHeight = Math.max(320, sc.clientHeight * 0.56) + 'px';
}
// 店面 ↔ 飲料菜單（點底部那一條切換）
export const menuShown = () => { const sc = document.getElementById('scene'); return sc.scrollTop > (sc.scrollHeight - sc.clientHeight) / 2; };
export function showMenu(on) {
  const sc = document.getElementById('scene');
  sc.scrollTo({ top: on ? sc.scrollHeight : 0, behavior: 'smooth' });
}

const gaugeHTML = (zone) => `<div class="gauge"><div class="zone" style="left:${(0.5 - zone / 2) * 100}%;width:${zone * 100}%"></div>
  <div class="prog"></div><div class="needle"></div><div class="gauge-msg"></div><div class="mgr-timer"></div></div>`;
const pos = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}%`).join(';');
const q = (root, s) => root.querySelector(s);

// 點工作：按下瞬間判定時機，放開時沒移動才算數（避免誤觸）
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

// ⬆ 按鈕：點一下升 1 級；按住 0.45 秒後每 0.11 秒再升 1 級（等級很多時不用一直點）
// 用 click 觸發第一次：在菜單上滑動時瀏覽器會取消 click，不會誤買
function bindUp(btn, buy) {
  let hold = null, repeated = false;
  const stop = () => { clearTimeout(hold); clearInterval(hold); hold = null; };
  btn.addEventListener('pointerdown', () => {
    repeated = false; stop();
    hold = setTimeout(() => { repeated = true; buy(); hold = setInterval(buy, 110); }, 450);
  });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, stop);
  btn.addEventListener('click', () => { if (!repeated) buy(); repeated = false; });
  btn.addEventListener('contextmenu', (ev) => ev.preventDefault());   // 手機長按不要跳出選單
}

// ---------- 建立場景 ----------
export function buildScene(S, handlers) {
  const sceneEl = document.getElementById('scene');
  sceneEl.innerHTML = '';
  cache = new Map();
  const zone = CONFIG.gauge.zone;
  const mgr = `<div class="mgr-badge hidden">${sprite('icon_manager.png', PLACEHOLDER.mgrBadge)}</div>`;

  // ===== 上：店面插圖 =====
  const wrap = document.createElement('div');
  wrap.className = 'shop-wrap';
  const shop = document.createElement('div');
  shop.className = 'shop';
  const stage = document.createElement('div');   // 整張原圖大小的舞台，鏡頭（.shop）只露出一部分
  stage.className = 'stage';
  const fig = (cls, file, ph, x, y, h) => `<div class="fig ${cls}" style="left:${x}%;bottom:${100 - y}%;height:${h}%;z-index:${zOfFeet(y)}">${sprite(file, ph)}</div>`;
  // 員工：一張 <img>，每幀依遊戲狀態換姿勢（缺圖時用佔位圖）
  const staff = (who) => {
    const c = CAST[who], p = SPOTS[who], file = `char_${who}_${c.poses[0]}.webp`;
    const img = c.optional   // 還沒有圖的店員：缺圖就整個藏起來
      ? `<span class="spr"><img src="assets/${file}" alt="" draggable="false" onerror="this.closest('.fig').classList.add('no-art')" /></span>`
      : sprite(file, c.ph());
    return `<div class="fig staff ${who} worker-${c.task} hidden" style="left:${p.x}%;bottom:${100 - p.y}%;height:${p.h}%;aspect-ratio:${c.aspect};z-index:${zOfFeet(p.y)}">${img}</div>`;
  };
  const layer = (L) => `<img class="layer layer-${L.id}" alt="" draggable="false" src="assets/${L.file}" style="left:${pctX(L.x)}%;top:${pctY(L.y)}%;width:${pctX(L.w)}%;height:${pctY(L.h)}%;z-index:${L.y + L.h}">`;
  stage.innerHTML = `
    <img class="layer layer-room" alt="" draggable="false" src="assets/shop_room.jpg" style="left:0;top:0;width:100%;height:100%;z-index:0">
    ${SHOP_LAYERS.map(layer).join('')}
    ${SPOTS.queue.map((p, k) => `<div class="fig cust c${k}" style="left:${p.x}%;bottom:${100 - p.y}%;z-index:${zOfFeet(p.y)}"></div>`).join('')}
    ${STAFF.map(staff).join('')}
    <div class="deliv" style="${pos(SPOTS.delivery.chip)}">
      <button class="deliv-buy"></button>
      <div class="deliv-on hidden"><b>外送</b><span class="deliv-x">×${CONFIG.delivery.priceMult}</span><div class="deliv-bar"><i></i></div></div>
    </div>`;
  for (const id of L.TASK_IDS) {
    const chip = document.createElement('div');
    chip.className = 'chip chip-' + id;
    chip.style.cssText = pos(SPOTS[id].chip);
    chip.innerHTML = `
      <div class="c-head"><span class="b-name">${CONFIG.tasks[id].name}</span><span class="lv"></span><span class="tag-bn hidden">瓶頸</span></div>
      ${gaugeHTML(zone)}
      <div class="c-foot"><span class="b-sub"></span><span class="queue-n hidden"></span><button class="up" aria-label="升級"></button></div>${mgr}
      <button class="hire hidden"></button>`;
    stage.appendChild(chip);
    const e = {
      band: chip, lv: q(chip, '.lv'), sub: q(chip, '.b-sub'), bn: q(chip, '.tag-bn'),
      gauge: q(chip, '.gauge'), zone: q(chip, '.zone'), needle: q(chip, '.needle'), prog: q(chip, '.prog'),
      msg: q(chip, '.gauge-msg'), mgrTimer: q(chip, '.mgr-timer'), up: q(chip, '.up'), mgrBadge: q(chip, '.mgr-badge'),
      queueN: q(chip, '.queue-n'), worker: q(stage, '.worker-' + id), hire: q(chip, '.hire'),
    };
    els[id] = e;
    bindTap(chip, S, S[id], handlers);
    bindUp(e.up, () => handlers.upgrade(id));
    e.hire.addEventListener('click', () => handlers.hire(id));
  }
  shop.appendChild(stage);
  shop.insertAdjacentHTML('beforeend', '<button class="reno"></button>');   // 翻修鈕跟著鏡頭，不跟著圖
  wrap.appendChild(shop);
  sceneEl.appendChild(wrap);
  els.shop = shop;
  els.stage = stage;
  for (const who of STAFF) {
    els[who] = q(stage, '.staff.' + who);
    CAST[who].poses.forEach((pose) => { new Image().src = `assets/char_${who}_${pose}.webp`; });   // 先載入，換姿勢不會閃
  }
  els.layers = [[q(shop, '.layer-room'), 'shop_room.jpg'], ...SHOP_LAYERS.map((L) => [q(shop, '.layer-' + L.id), L.file])];
  els.scooter = q(shop, '.layer-scooter');
  shop.style.setProperty('--deliv-dur', CONFIG.delivery.duration + 's');
  els.shopFx = { band: shop };   // 翻修飄字
  els.reno = q(shop, '.reno');
  els.reno.addEventListener('click', () => handlers.renovate());
  els.custs = [...shop.querySelectorAll('.cust')];
  els.delivery = { band: q(shop, '.deliv'), buy: q(shop, '.deliv-buy'), on: q(shop, '.deliv-on'), bar: q(shop, '.deliv-bar i') };
  els.delivery.buy.addEventListener('click', () => handlers.buyDelivery());

  // ===== 下：飲料菜單 =====
  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.innerHTML = `<button class="menu-head"><b>飲料菜單</b><span>每杯 <b class="menu-price"></b> 元</span>
    <span class="menu-badge hidden"></span><span class="menu-tier"></span><span class="menu-arrow">▼</span></button><div class="menu-grid"></div>`;
  sceneEl.appendChild(menu);
  els.menu = menu;
  els.menuHead = q(menu, '.menu-head');
  els.menuBadge = q(menu, '.menu-badge');
  els.menuArrow = q(menu, '.menu-arrow');
  els.menuHead.addEventListener('click', () => showMenu(!menuShown()));
  els.menuPrice = q(menu, '.menu-price');
  els.menuTier = q(menu, '.menu-tier');
  const grid = q(menu, '.menu-grid');
  S.drinks.forEach((d) => {
    const c = L.stationCfg(S, d);
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="c-head"><span class="b-name">${c.name}</span></div>
      <div class="c-art"><span class="lv"></span><span class="tag-best hidden">划算</span><div class="drink-art">${sprite(`drink_${d.idx + 1}.webp`, PLACEHOLDER.drink[d.idx])}</div></div>
      <div class="c-foot"><span class="b-sub"></span><button class="up" aria-label="升級"></button></div>
      <div class="c-lock"><div class="lock-name">${c.name}</div><div class="lock-why"></div><button class="btn unlock-btn"></button></div>`;
    grid.appendChild(card);
    const e = {
      band: card, lv: q(card, '.lv'), sub: q(card, '.b-sub'), best: q(card, '.tag-best'), up: q(card, '.up'),
      lock: q(card, '.c-lock'), lockWhy: q(card, '.lock-why'), unlockBtn: q(card, '.unlock-btn'),
    };
    els[d.id] = e;
    bindUp(e.up, () => handlers.upgrade(d.id));
    e.unlockBtn.addEventListener('click', () => handlers.unlock(d.id));
  });

  custShift = 0;
  custOrder = [];
  CAST.customers.forEach((_, k) => ['wait', 'drink'].forEach((pose) => { new Image().src = `assets/char_cust${k + 1}_${pose}.webp`; }));
  drawCustomers();
  applyTierArt(S);
  sceneEl.scrollTop = 0;
  layoutShop();
}
window.addEventListener('resize', layoutShop);

// 客人：3 個排隊位置（最後一個 = 排最前面），每出一杯：最前面的客人換成拿飲料的姿勢走掉，後面的往前補
function custHTML(el, n, pose) {
  const c = CAST.customers[n];
  el.style.height = (SPOTS.custH * c.hp / CUST_REF_H) + '%';
  el.style.aspectRatio = c.aspect;
  el.innerHTML = sprite(`char_cust${n + 1}_${pose}.webp`, PLACEHOLDER.customer(n + 1));
}
function drawCustomers() {
  const len = els.custs.length;
  els.custs.forEach((el, k) => custHTML(el, custAt(custShift + (len - 1 - k)), 'wait'));
}
let handUntil = 0;   // 賣出一杯後，出杯店員把飲料遞出去的時間
let leaving = false;
export function serveCustomer() {
  handUntil = performance.now() + 700;
  if (leaving) return;   // 上一位還在走（出杯很快的時候）→ 只算錢，不重播動畫
  leaving = true;
  const front = els.custs[els.custs.length - 1];
  custHTML(front, custAt(custShift), 'drink');
  front.classList.remove('leave'); void front.offsetWidth; front.classList.add('leave');
  setTimeout(() => { custShift++; drawCustomers(); front.classList.remove('leave'); leaving = false; }, 650);
}

// ---------- 每幀更新 ----------
// 下一級是里程碑 → 按鈕顯示「×1.5」（金色），不然顯示 ⬆
const upLabel = (ms, st, cost) => `<i>${ms && ms.level === st.level + 1 ? '×' + ms.mult : '⬆'}</i><small>${fmtShort(cost)}</small>`;
function renderTask(S, st, e, tp) {
  const c = L.stationCfg(S, st);
  setText(e.lv, st.id + 'lv', 'Lv' + st.level);
  setText(e.sub, st.id + 'sub', `${fmtCups(L.amountPerCycle(S, st))}杯/輪`);
  e.bn.classList.toggle('hidden', !(S.started && tp.bottleneck === st.id));
  // 等著做的數量：製作看「單」、出杯看「做好的飲料」
  const waiting = st.id === 'prep' ? S.order.buffer : st.id === 'serve' ? S.prep.buffer : 0;
  e.queueN.classList.toggle('hidden', waiting < 1);
  e.sub.classList.toggle('hidden', waiting >= 1);   // 窄面板：有排隊數字時先藏產量（升級面板看得到）
  setText(e.queueN, st.id + 'q', (st.id === 'prep' ? '單 ' : '杯 ') + fmtCups(Math.floor(waiting)));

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
    setText(e.msg, st.id + 'msg', can ? '' : (st.id === 'prep' ? '等客人點單…' : '等飲料…'));
    e.mgrTimer.style.width = (st.manager && can ? Math.min(1, st.idle / CONFIG.manager.delay) * 100 : 0) + '%';
  }
  e.band.classList.toggle('ready', can && !st.busy);
  if (e.worker && !e.worker.querySelector('img')) e.worker.classList.toggle('working', st.busy);   // 只有佔位圖才用跳動動畫

  const cost = L.upgradeCost(S, st);
  const ms = L.nextMilestone(CONFIG, st.level);
  setHTML(e.up, st.id + 'up', upLabel(ms, st, cost));
  e.up.classList.toggle('no', S.cash < cost);
  e.up.classList.toggle('ms', !!ms && ms.level === st.level + 1);
  e.mgrBadge.classList.toggle('hidden', !st.manager);
  e.hire.classList.toggle('hidden', st.manager);
  if (!st.manager) {
    setHTML(e.hire, st.id + 'hire', `請店長 <b>${fmtShort(c.managerCost)}</b>`);
    e.hire.classList.toggle('no', S.cash < c.managerCost);
  }
}

// 店員：請了那個工作的店長才出現（出現時跳一下）。
// 姿勢：阿珠姨（接單）= 寫單（接單中）> 待機；小葵（製作）= 搖（製作中，兩張輪流）> 準備（有單可做）> 待機；
//       出杯店員 = 遞飲料（剛賣出 / 出杯中）> 待機
function setPose(who, pose) {
  const img = els[who]?.querySelector('img');
  if (!img) return;   // 缺圖 → 已換成佔位圖
  const src = `assets/char_${who}_${pose}.webp`;
  if (img.getAttribute('src') !== src) img.setAttribute('src', src);
}
function renderStaff(S) {
  for (const who of STAFF) {
    const el = els[who];
    if (!el) continue;
    const on = S[CAST[who].task].manager;
    if (on === el.classList.contains('hidden')) {
      el.classList.toggle('hidden', !on);
      if (on && S.started) { el.classList.remove('arrive'); void el.offsetWidth; el.classList.add('arrive'); }
    }
  }
  const now = performance.now();
  setPose('cashier', S.order.busy ? 'order' : 'idle');
  setPose('barista', S.prep.busy ? (Math.floor(now / 140) % 2 ? 'shake2' : 'shake1') : L.canStart(S, S.prep) ? 'ready' : 'idle');
  setPose('server', now < handUntil || S.serve.busy ? 'serve' : 'idle');
}

export function renderScene(S) {
  const tp = L.throughput(S);
  for (const id of L.TASK_IDS) renderTask(S, S[id], els[id], tp);
  renderStaff(S);

  // 翻修 / 分店預告
  const nt = L.nextTier(S);
  if (nt) {
    setHTML(els.reno, 'reno', `翻修：${nt.name}<b>${fmt(nt.cost)}</b>`);
    els.reno.classList.toggle('no', S.cash < nt.cost);
    els.reno.classList.remove('teaser');
  } else {
    setHTML(els.reno, 'reno', `${CONFIG.renovation.branchTeaser}<b>即將開幕</b>`);
    els.reno.classList.add('teaser');
  }

  // 外送
  const dv = els.delivery;
  dv.buy.classList.toggle('hidden', S.delivery);
  dv.on.classList.toggle('hidden', !S.delivery);
  if (els.scooter) {   // 機車：買了才出現；送貨中開出去再回來
    els.scooter.classList.toggle('hidden', !S.delivery);
    els.scooter.classList.toggle('driving', S.delivery && S.deliv.busy);
  }
  if (!S.delivery) {
    setHTML(dv.buy, 'dbuy', `外送<b>${fmt(CONFIG.delivery.cost)}</b><small>每杯 ×${CONFIG.delivery.priceMult}</small>`);
    dv.buy.classList.toggle('no', S.cash < CONFIG.delivery.cost);
  } else {
    dv.bar.style.width = (S.deliv.busy ? S.deliv.t / CONFIG.delivery.duration * 100 : 0) + '%';
  }

  // 飲料菜單
  setText(els.menuPrice, 'mp', fmt(L.menuPrice(S) * L.sellMult(S)));
  setText(els.menuTier, 'mt', L.tierCfg(S).name + (L.sellMult(S) > 1 ? ` ×${L.sellMult(S)}` : ''));
  const slots = L.slots(S), next = L.nextUnlock(S), best = S.started ? L.bestDrink(S) : null;
  // 菜單在畫面外時，底部那一條提醒「有東西可以買」
  const canBuy = S.drinks.filter((d) => (d.unlocked ? S.cash >= L.upgradeCost(S, d) : d === next && d.idx < slots && S.cash >= L.stationCfg(S, d).unlockCost)).length;
  const shown = menuShown();
  els.menuBadge.classList.toggle('hidden', !canBuy || shown);
  setText(els.menuBadge, 'mb', `⬆ ${canBuy}`);
  setText(els.menuArrow, 'ma', shown ? '▲' : '▼');
  for (const d of S.drinks) {
    const e = els[d.id], c = L.stationCfg(S, d);
    e.band.classList.toggle('locked', !d.unlocked);
    if (!d.unlocked) {
      let why, btn = '';
      if (d.idx >= slots) {
        const need = CONFIG.renovation.tiers.find((t) => t.slots > d.idx);
        why = `翻修<br>「${need.name}」<br>後開放`;
      } else if (d === next) { why = `每杯 +${fmtShort(c.price)} 元`; btn = `上架 ${fmtShort(c.unlockCost)}`; }
      else why = `先上架「${L.stationCfg(S, S.drinks[d.idx - 1]).name}」`;
      setHTML(e.lockWhy, d.id + 'why', why);
      e.unlockBtn.classList.toggle('hidden', !btn);
      if (btn) { setText(e.unlockBtn, d.id + 'ul', btn); e.unlockBtn.classList.toggle('no', S.cash < c.unlockCost); }
      continue;
    }
    setText(e.lv, d.id + 'lv', 'Lv' + d.level);
    const add = fmtShort(L.amountPerCycle(S, d));
    setText(e.sub, d.id + 'sub', `+${add}${add.length > 3 ? '' : '元'}`);   // 數字長的時候省略「元」，窄卡片放得下
    e.best.classList.toggle('hidden', d !== best);
    const cost = L.upgradeCost(S, d);
    const ms = L.nextMilestone(CONFIG, d.level);
    setHTML(e.up, d.id + 'up', upLabel(ms, d, cost));
    e.up.classList.toggle('no', S.cash < cost);
    e.up.classList.toggle('ms', !!ms && ms.level === d.level + 1);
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
