// ============================================================
// main.js — 流程：開始畫面 → 營業日 → 打烊結算（夜班）→ 開店（下一天）
// 存檔、廣告流程、新手引導、爆單小遊戲。規則在 logic.js，畫面在 scene.js。
// ============================================================
import { CONFIG } from './config.js';
import * as L from './logic.js';
import { buildScene, renderScene, applyTierArt, serveCustomer, floatText, shake, els, fmt } from './scene.js';
import { showAd } from './ads.js';
import { sfx, initAudio, toggleMute } from './audio.js';
import { track } from './track.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SPEED = +params.get('speed') || 1;   // ?speed=4 測試用加速
const SAVE_KEY = 'shake_save_v1';

// ---------- 存檔（localStorage 可能被擋 → 包起來）----------
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};
function loadSave() {
  if (params.has('reset')) store.del(SAVE_KEY);
  try { return L.migrateSave(JSON.parse(store.get(SAVE_KEY) || 'null')); } catch { return L.newSave(); }
}
function persist() {
  if (S && !S.over) L.writeSave(S, save);
  save.lastSeen = Date.now();
  store.set(SAVE_KEY, JSON.stringify(save));
}

let save = loadSave();
let S = null;          // 今天的狀態
let modal = false;     // 彈窗/廣告/小遊戲時暫停
let last = 0;
let tappedIds = new Set();
let lastAutosave = 0;
let settled = null;    // 今天的結算結果（打烊後）

const vibrate = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch { /* iOS 不支援 */ } };
function showScreen(name) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + name));
}
function pause() { modal = true; if (S) S.paused = true; }
function resume() { modal = false; if (S) S.paused = false; last = performance.now(); }

// ============================================================
// 開始畫面
// ============================================================
function refreshStart() {
  $('btn-start').textContent = save.day === 1 ? '開店' : `開店 · 第 ${save.day} 天`;
  $('start-info').textContent = save.day > 1
    ? `現金 ${fmt(save.cash)} · 累計營收 ${fmt(save.lifetime)} · 單日最高 ${fmt(save.bestDay)}` : '';
  $('btn-reset').classList.toggle('hidden', save.day === 1);
}

// 離線收益：重新打開遊戲時，店長在你不在的時候幫你賺的錢
function checkOffline() {
  const off = L.offlineIncome(save, Date.now());
  if (off.amount <= 0) return;
  const h = Math.floor(off.seconds / 3600), m = Math.floor((off.seconds % 3600) / 60);
  $('off-time').textContent = h ? `${h} 小時 ${m} 分` : `${m} 分鐘`;
  $('off-amount').textContent = '+' + fmt(off.amount);
  $('offline').classList.remove('hidden');
  track('ad_offer', { placement: 'offline', amount: off.amount });
  const take = (mult) => {
    save.cash += off.amount * mult; save.lifetime += off.amount * mult;
    save.lastSeen = Date.now(); persist();
    $('offline').classList.add('hidden'); refreshStart(); sfx.big();
  };
  $('btn-off-take').onclick = () => take(1);
  $('btn-off-ad').onclick = async () => {
    $('offline').classList.add('hidden');
    await showAd({ kind: 'rewarded', placement: 'offline', reward: `離線收益 ×${CONFIG.nightAd.mult}` });
    take(CONFIG.nightAd.mult);
  };
}

let resetArmed = 0;
$('btn-reset').addEventListener('click', () => {
  if (Date.now() - resetArmed > 3000) {
    resetArmed = Date.now();
    $('btn-reset').textContent = '確定要清除進度？再按一次';
    setTimeout(() => ($('btn-reset').textContent = '重新開店（清除進度）'), 3000);
    return;
  }
  store.del(SAVE_KEY); save = L.newSave(); refreshStart();
  $('btn-reset').textContent = '重新開店（清除進度）';
  track('reset', {});
});

$('btn-start').addEventListener('click', () => { initAudio(); track('start_click', { day: save.day }); startDay(); });

// ============================================================
// 營業日
// ============================================================
const handlers = {
  tap(id, perfect) {
    initAudio();
    if (modal || !S || S.over) return;
    const st = L.byId(S, id);
    const wasStarted = S.started;
    const r = L.tap(S, st, perfect);
    if (!r.ok) {
      if (r.reason === 'busy') return;   // 正在做，不打擾
      shake(id); sfx.deny();
      if (r.reason === 'empty') floatText(id, st.kind === 'prep' ? '沒有食材' : '沒有飲料', 'good');
      return;
    }
    tappedIds.add(id);
    if (!wasStarted) track('day_start', { day: S.day });
  },
  openSheet(id) { initAudio(); if (modal) return; openSheet(id); },
  unlock(id) {
    initAudio(); if (modal) return;
    const g = L.byId(S, id);
    if (!L.unlock(S, g)) { sfx.deny(); return; }
    track('unlock', { id, day: S.day });
  },
  renovate() { initAudio(); if (modal) return; openReno(); },
};

// ============================================================
// 升級面板：點 ⬆ 打開。點備料站 → 面板在上半；點吧台/店面 → 面板在下半
// ============================================================
let sheetId = null;
function openSheet(id) {
  sheetId = id;
  const sh = $('sheet');
  const top = id.startsWith('ingr');
  sh.classList.toggle('at-top', top);
  sh.style.top = top ? $('scene').offsetTop + 'px' : '';
  sh.classList.remove('hidden');
  document.querySelectorAll('.picked').forEach((el) => el.classList.remove('picked'));
  els[id].band.classList.add('picked');
  sheetCache.clear();
  track('sheet_open', { id, day: S.day });
}
function closeSheet() {
  sheetId = null;
  $('sheet').classList.add('hidden');
  document.querySelectorAll('.picked').forEach((el) => el.classList.remove('picked'));
}
const sheetCache = new Map();
const setSh = (id, html) => { if (sheetCache.get(id) !== html) { sheetCache.set(id, html); $(id).innerHTML = html; } };
function renderSheet() {
  if (!sheetId) return;
  const st = L.byId(S, sheetId);
  const c = L.stationCfg(S, st);
  const amt = L.amountPerCycle(S, st);
  setSh('sh-name', st.kind === 'ingr' ? `${c.station}・${c.name}` : c.name);
  setSh('sh-lv', 'Lv' + st.level);
  setSh('sh-amt', `${fmt(amt)} → <b>${fmt(L.amountPerCycle(S, st, st.level + 1))}</b>/輪`);
  const ms = L.nextMilestone(CONFIG, st.level);
  if (ms) {
    const prev = [...CONFIG.milestones].reverse().find((m) => m.level <= st.level)?.level || 1;
    $('sh-ms-fill').style.width = ((st.level - prev) / (ms.level - prev) * 100) + '%';
    setSh('sh-ms-text', `Lv${ms.level} 產量 ×${ms.mult}（還差 ${ms.level - st.level} 級）`);
  } else {
    $('sh-ms-fill').style.width = '100%';
    setSh('sh-ms-text', '所有里程碑都達成了！');
  }
  const c1 = L.upgradeCost(S, st), c10 = L.upgradeCostN(S, st, 10);
  setSh('sh-up1', `升級 ×1<b>${fmt(c1)}</b>`);
  setSh('sh-up10', `升級 ×10<b>${fmt(c10)}</b>`);
  $('sh-up1').classList.toggle('no', S.cash < c1);
  $('sh-up10').classList.toggle('no', S.cash < c10);
  $('sh-hire').classList.toggle('hidden', st.manager);
  $('sh-mgr-on').classList.toggle('hidden', !st.manager);
  setSh('sh-hire', `請店長<b>${fmt(c.managerCost)}</b>`);
  $('sh-hire').classList.toggle('no', S.cash < c.managerCost);
  setSh('sh-note', st.manager
    ? `店長：閒置 ${CONFIG.manager.delay} 秒就自動做（×1），打烊後顧夜班。自己點綠區還是 ×2！`
    : '店長：你沒點時自動做（×1），打烊後顧夜班賺放置收益');
}
function sheetUpgrade(n) {
  initAudio();
  if (!sheetId || modal) return;
  const st = L.byId(S, sheetId);
  if (!L.upgrade(S, st, n)) { sfx.deny(); shake(sheetId); return; }
  track('upgrade', { id: sheetId, level: st.level, n, day: S.day });
}
$('sh-up1').addEventListener('click', () => sheetUpgrade(1));
$('sh-up10').addEventListener('click', () => sheetUpgrade(10));
$('sh-hire').addEventListener('click', () => {
  initAudio();
  if (!sheetId || modal) return;
  const st = L.byId(S, sheetId);
  if (!L.hire(S, st)) { sfx.deny(); return; }
  track('hire', { id: sheetId, day: S.day });
});
$('sh-close').addEventListener('click', closeSheet);

// ============================================================
// 翻修（中期目標）/ 旗艦店之後：分店預告
// ============================================================
function openReno() {
  pause();
  const nt = L.nextTier(S), cur = L.tierCfg(S);
  const list = $('reno-list'), go = $('btn-reno-go');
  if (nt) {
    const n = S.tier + 2;
    $('reno-art').style.background = `url(assets/bg_store_t${n}.png) center/cover no-repeat, linear-gradient(#CFE9F1 0 58%, #E9D6BE 58%)`;
    $('reno-title').textContent = `翻修成「${nt.name}」`;
    list.innerHTML = `<li>每杯售價 <b>×${nt.sellMult}</b>（現在 ×${cur.sellMult}）</li>`
      + (nt.slots > cur.slots ? `<li>備料空位 ${cur.slots} → <b>${nt.slots}</b>：可以開新飲料</li>` : '')
      + '<li>店面換新裝潢，等級和店長都保留</li>';
    go.innerHTML = `翻修 ${fmt(nt.cost)}`;
    go.classList.toggle('no', S.cash < nt.cost);
    go.classList.remove('hidden');
    $('btn-reno-cancel').textContent = '再想想';
  } else {
    $('reno-art').style.background = 'url(assets/key_branch.png) center/cover no-repeat, linear-gradient(#FFE4B8, #F6E7D2)';
    $('reno-title').textContent = CONFIG.renovation.branchTeaser;
    list.innerHTML = '<li>每個城市有自己的招牌飲料和店面</li><li>這家店交給店長，離線也繼續賺</li><li><b>即將開幕！</b></li>';
    go.classList.add('hidden');
    $('btn-reno-cancel').textContent = '好期待！';
    track('branch_teaser', { day: S.day });
  }
  $('reno').classList.remove('hidden');
}
$('btn-reno-go').addEventListener('click', () => {
  if (!L.renovate(S)) { sfx.deny(); shake('store'); return; }
  track('renovate', { tier: S.tier, day: S.day });
  $('reno').classList.add('hidden');
  resume();
});
$('btn-reno-cancel').addEventListener('click', () => { $('reno').classList.add('hidden'); resume(); });

function startDay() {
  S = L.createDay(save, CONFIG);
  settled = null;
  tappedIds = new Set();
  buildScene(S, handlers);
  closeSheet();
  const top = S.targets[2];
  document.querySelectorAll('.tick').forEach((tk, i) => (tk.style.left = (S.targets[i] / top * 100) + '%'));
  $('day-tag').textContent = `第 ${S.day} 天`;
  $('btn-boost').classList.add('hidden');
  $('result').classList.add('hidden');
  $('scene').classList.remove('night');
  tut = !save.tutorialDone || params.has('tutorial') ? { i: 0, shownFor: 0 } : null;
  showScreen('game');
  modal = false;
  last = performance.now();
  if (params.has('debug')) window.__game = { get S() { return S; }, get save() { return save; }, L, CONFIG, els };
}

// ---------- 特效 ----------
let lastCashSfx = 0;
function drainFx() {
  while (S.fx.length) {
    const f = S.fx.shift();
    switch (f.type) {
      case 'perfect': floatText(f.id, f.id.startsWith('ingr') ? '×2!' : 'PERFECT ×2', 'perfect', 50, f.id.startsWith('ingr') ? 55 : 45); sfx.perfect(); vibrate(15); break;
      case 'good': floatText(f.id, f.id.startsWith('ingr') ? '×1' : '普通 ×1', 'good', 50, f.id.startsWith('ingr') ? 55 : 45); sfx.good(); break;
      case 'cash': {
        if (f.id === 'store') { floatText(f.id, '+' + fmt(f.v), 'cash', 22, 40); serveCustomer(); }
        const now = performance.now();
        if (now - lastCashSfx > 120) { sfx.cash(); lastCashSfx = now; }
        const c = $('cash').parentElement; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
        break;
      }
      case 'upgrade':
        if (f.milestone) { floatText(f.id, '里程碑！產量加倍', 'big'); sfx.big(); vibrate(30); } else sfx.upgrade();
        break;
      case 'hire': floatText(f.id, f.id.startsWith('ingr') ? '店長！' : '店長上工！', 'big'); sfx.big(); break;
      case 'unlock': floatText(f.id, '開張！', 'big'); sfx.big(); vibrate(30); break;
      case 'renovate':
        applyTierArt(S);
        floatText('store', `翻修完成：${L.tierCfg(S).name}！`, 'big');
        sfx.big(); vibrate(40);
        for (let i = 0; i < 3; i++) setTimeout(() => sfx.star(i), 150 * i);
        break;
      default: break;
    }
  }
}

// ---------- HUD ----------
const hudCache = new Map();
const setT = (id, v) => { if (hudCache.get(id) !== v) { hudCache.set(id, v); $(id).textContent = v; } };
function renderHud() {
  const t = Math.ceil(S.timeLeft);
  setT('timer', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`);
  $('timer').classList.toggle('warn', S.started && S.timeLeft <= 15);
  setT('cash', fmt(S.cash));
  setT('earned', fmt(S.earned));
  $('goal-fill').style.width = Math.min(100, S.earned / S.targets[2] * 100) + '%';
  document.querySelectorAll('.tick').forEach((tk, i) => tk.classList.toggle('got', S.earned >= S.targets[i]));
  const boostBtn = $('btn-boost');
  const showBoost = L.canBoost(S) && !modal;
  if (showBoost && boostBtn.classList.contains('hidden')) track('ad_offer', { placement: 'boost', day: S.day, t: Math.round(S.elapsed) });
  boostBtn.classList.toggle('hidden', !showBoost);
  $('boost-banner').classList.toggle('hidden', S.boostLeft <= 0);
  setT('boost-left', String(Math.ceil(S.boostLeft)));
}

// ============================================================
// 新手引導（只在第一次玩的第 1 天）
// ============================================================
const bnId = () => { const b = L.throughput(S).bottleneck; return b === 'ingr' ? L.bestIngr(S).id : b; };
const sheetOn = (id) => sheetId && (!id || sheetId === id);
const TUT = [
  { el: () => els.ingr0.gauge, text: () => '指針進<b style="color:#8ED16F">綠區</b>時點「紅茶」<br>產量 ×2！',
    when: () => true, done: () => tappedIds.has('ingr0') },
  { el: () => els.prep.gauge, text: () => '備料好了！點吧台搖成飲料',
    when: () => L.ingrStock(S) > 0, done: () => tappedIds.has('prep') },
  { el: () => els.store.gauge, text: () => '點店面，賣給客人才賺錢！',
    when: () => S.prep.buffer > 0, done: () => tappedIds.has('store') },
  { el: () => (sheetOn() ? $('sh-up1') : els[bnId()].up),
    text: () => (sheetOn() ? '點「升級」！' : '有錢了！點標著<b>「瓶頸」</b>那站的 ⬆'),
    when: () => S.cash >= L.upgradeCost(S, L.byId(S, bnId())), done: () => S.stats.upgrades > 0 },
  { el: () => (sheetOn() ? $('sh-hire') : els.ingr0.up),
    text: () => (sheetOn() ? '請店長：你沒空時自動做（只有 ×1）<br>打烊後還會顧夜班！' : '點 ⬆ 也可以請店長'),
    when: () => S.cash >= CONFIG.ingredients[0].managerCost, done: () => S.stats.managers > 0, timeout: 10 },
];
let tut = null;
function updateTutorial(dt) {
  const box = $('tut');
  if (!tut || modal) { box.classList.add('hidden'); return; }
  let step = TUT[tut.i];
  while (step && step.done()) { tut.i++; tut.shownFor = 0; step = TUT[tut.i]; }
  if (!step) { tut = null; save.tutorialDone = true; box.classList.add('hidden'); return; }
  if (!step.when()) { box.classList.add('hidden'); return; }
  tut.shownFor += dt;
  if (step.timeout && tut.shownFor > step.timeout) { tut.i++; tut.shownFor = 0; return; }
  const target = step.el();
  if (!target || target.offsetParent === null) { box.classList.add('hidden'); return; }
  const r = target.getBoundingClientRect(), a = $('app').getBoundingClientRect();
  const cx = r.left - a.left + r.width / 2, cy = r.top - a.top + r.height / 2;
  const hand = box.querySelector('.tut-hand'), bub = $('tut-text');
  hand.style.left = cx + 'px'; hand.style.top = cy + 'px';
  const above = cy > a.height * 0.5;
  box.classList.toggle('above', above);
  const text = step.text();
  if (bub.dataset.t !== text) { bub.innerHTML = text; bub.dataset.t = text; }
  const bw = bub.offsetWidth || 220, bh = bub.offsetHeight || 40;
  const left = Math.max(8, Math.min(a.width - bw - 8, cx - bw / 2));
  bub.style.left = left + 'px';
  bub.style.top = (above ? r.top - a.top - bh - 12 : r.bottom - a.top + 12) + 'px';
  bub.style.setProperty('--ax', (cx - left) + 'px');
  box.classList.remove('hidden');
}

// ============================================================
// 爆單小遊戲（每天一次）
// ============================================================
function startRush(idx) {
  pause();
  const R = CONFIG.rush;
  const perHit = L.rushPerHit(S);
  $('rush-per').textContent = fmt(perHit);
  const grid = $('rush-grid');
  grid.innerHTML = '<div class="cell"></div>'.repeat(9);
  const cells = [...grid.children];
  $('rush-result').classList.add('hidden');
  $('rush').classList.remove('hidden');
  sfx.big(); vibrate(40);
  let hits = 0, t = -0.8, spawnT = 0, prev = performance.now();
  const live = [];
  const fill = $('rush-fill');
  const tick = (now) => {
    const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
    t += dt;
    if (t >= 0) {
      fill.style.width = Math.max(0, 1 - t / R.duration) * 100 + '%';
      spawnT -= dt;
      if (spawnT <= 0 && t < R.duration - 0.3) {
        spawnT = R.spawnEvery;
        const free = cells.filter((c) => !c.firstChild);
        if (free.length) {
          const cell = free[Math.floor(Math.random() * free.length)];
          const p = document.createElement('div');
          p.className = 'pearl';
          p.addEventListener('pointerdown', (ev) => {
            ev.preventDefault();
            if (p.classList.contains('hit')) return;
            p.classList.add('hit'); hits++; sfx.pop(); vibrate(10);
            setTimeout(() => p.remove(), 250);
          });
          cell.appendChild(p);
          live.push({ p, born: t });
        }
      }
      for (const l of live) if (!l.p.classList.contains('hit') && t - l.born > R.lifetime) l.p.remove();
    }
    if (t < R.duration) { requestAnimationFrame(tick); return; }
    cells.forEach((c) => (c.innerHTML = ''));
    const reward = L.completeRush(S, idx, hits, perHit);
    track('rush_end', { day: S.day, hits, reward });
    const res = $('rush-result');
    res.textContent = hits ? `${hits} 顆珍珠！+${fmt(reward)}` : '沒點到…下次加油！';
    res.classList.remove('hidden');
    if (hits) sfx.big();
    setTimeout(() => { $('rush').classList.add('hidden'); S.fx = S.fx.filter((f) => f.type !== 'cash'); resume(); }, 1300);
  };
  requestAnimationFrame(tick);
}

// ============================================================
// 廣告點
// ============================================================
// 獎勵影片 1：白天收入 ×2
$('btn-boost').addEventListener('click', async () => {
  if (!L.canBoost(S) || modal) return;
  pause();
  await showAd({ kind: 'rewarded', placement: 'boost', reward: `收入 ×${CONFIG.boost.mult}（${CONFIG.boost.seconds} 秒）` });
  L.applyBoost(S); S.stats.ads++; sfx.big();
  resume();
});

// 獎勵影片 2：時間到差一點 → +20 秒
function onTimeUp() {
  const next = L.rescueOffer(S);
  if (next === null) { endDay(); return; }
  pause();
  const idx = S.targets.indexOf(next);
  $('rescue-stars').textContent = '★'.repeat(idx + 1);
  $('rescue-need').textContent = fmt(next - S.earned);
  $('btn-rescue-ad').innerHTML = `<span class="ad-tag">AD</span> 看廣告 +${CONFIG.rescue.seconds} 秒`;
  $('rescue').classList.remove('hidden');
  track('ad_offer', { placement: 'rescue', day: S.day, need: Math.round(next - S.earned) });
}
$('btn-rescue-ad').addEventListener('click', async () => {
  $('rescue').classList.add('hidden');
  await showAd({ kind: 'rewarded', placement: 'rescue', reward: `延長 ${CONFIG.rescue.seconds} 秒` });
  L.applyRescue(S); S.stats.ads++;
  resume();
});
$('btn-rescue-skip').addEventListener('click', () => {
  $('rescue').classList.add('hidden');
  S.rescueUsed = true;
  track('rescue_skip', { day: S.day });
  endDay();
});

// ============================================================
// 打烊結算 + 夜班
// ============================================================
function endDay() {
  S.over = true; modal = true;
  closeSheet();
  $('tut').classList.add('hidden');
  $('btn-boost').classList.add('hidden');
  const day = S.day;
  settled = L.settleDay(S, save, false);   // 先結算存檔（關掉網頁也不會丟）
  persist();

  const pr = S.stats.taps ? Math.round(S.stats.perfects / S.stats.taps * 100) : 0;
  $('res-title').textContent = `第 ${day} 天 打烊`;
  [...$('res-stars').children].forEach((s, i) => s.classList.toggle('on', i < settled.stars));
  $('res-earned').textContent = fmt(S.earned);
  $('res-bonus').textContent = '+' + fmt(settled.bonus);
  $('res-night').textContent = '+' + fmt(settled.night);
  $('res-night-note').textContent = settled.night > 0 ? `（店長顧店 ${CONFIG.night.seconds} 秒）` : '（沒有店長顧店）';
  $('btn-night-ad').classList.toggle('hidden', settled.night <= 0);
  if (settled.night > 0) track('ad_offer', { placement: 'night', day, amount: settled.night });

  // 提示：依玩家這一天的狀況挑一句
  const managedAll = S.ingr.filter((g) => g.unlocked).every((g) => g.manager) && S.prep.manager && S.store.manager;
  const goal = L.nextGoal(S);
  let tip;
  if (pr < 40) tip = '提示：等指針進<b>綠區</b>再點，產量直接 ×2。店長只會 ×1！';
  else if (!managedAll) tip = '提示：每一站<b>都請店長</b>，晚上才會有完整的夜班收入。';
  else if (goal.type !== 'branch' && save.cash >= goal.cost * 0.5) tip = `提示：快存到了！${goal.type === 'unlock' ? `開「${goal.name}」` : `翻修成「${goal.name}」`}收入會大跳。`;
  else tip = '提示：升級標著<b>「瓶頸」</b>的那一站，整條產線才會變快。';
  $('res-tip').innerHTML = tip;
  $('res-next').textContent = goal.type === 'unlock' ? `下一個目標：開新飲料「${goal.name}」（${fmt(goal.cost)}）`
    : goal.type === 'renovate' ? `下一個目標：翻修成「${goal.name}」（${fmt(goal.cost)}）`
      : `下一個目標：${goal.name}（即將開幕）`;
  $('btn-next').textContent = `開店 · 第 ${save.day} 天`;

  $('scene').classList.add('night');
  $('result').classList.remove('hidden');
  for (let i = 0; i < settled.stars; i++) sfx.star(i);
  track('day_end', {
    day, earned: Math.round(S.earned), stars: settled.stars, perfectRate: pr,
    stations: S.ingr.filter((g) => g.unlocked).length, tier: S.tier, managers: S.stats.managers,
    upgrades: S.stats.upgrades, ads: S.stats.ads, rescued: S.rescueUsed, seconds: Math.round(S.elapsed),
  });
}

// 獎勵影片 3：夜班收益 ×2
$('btn-night-ad').addEventListener('click', async () => {
  if (!settled || settled.night <= 0) return;
  await showAd({ kind: 'rewarded', placement: 'night', reward: `夜班收益 ×${CONFIG.nightAd.mult}` });
  const extra = settled.night * (CONFIG.nightAd.mult - 1);
  save.cash += extra; save.lifetime += extra; persist();
  settled.night += extra;
  $('res-night').textContent = '+' + fmt(settled.night);
  $('btn-night-ad').classList.add('hidden');
  sfx.big();
});

// 開店（下一天）：插頁廣告在這裡（第 2 天起）
$('btn-next').addEventListener('click', async () => {
  const ic = CONFIG.interstitial;
  if (save.day >= ic.fromDay && (save.day - ic.fromDay) % ic.everyNDays === 0) {
    await showAd({ kind: 'interstitial', placement: 'next_day' });
  }
  startDay();
});

$('btn-mute').addEventListener('click', (e) => e.currentTarget.classList.toggle('off', toggleMute()));

// 離開頁面時存檔（算離線收益用）
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
window.addEventListener('pagehide', persist);

// ============================================================
// 主迴圈
// ============================================================
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000) * SPEED;
  last = now;
  if (S && !S.over) {
    if (!modal) {
      L.step(S, dt);
      const ri = L.dueRush(S);
      if (ri !== null) startRush(ri);
      else if (S.timeUp) onTimeUp();
    }
    drainFx();
    renderScene(S);
    renderHud();
    renderSheet();
    updateTutorial(dt);
    if (now - lastAutosave > 5000) { lastAutosave = now; persist(); }
  }
  requestAnimationFrame(loop);
}

refreshStart();
checkOffline();
track('open', { day: save.day, ua: navigator.userAgent.includes('iPhone') ? 'ios' : navigator.userAgent.includes('Android') ? 'android' : 'other' });
requestAnimationFrame(loop);
