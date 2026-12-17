// ============================================================
// main.js — 畫面、輸入、新手引導、爆單小遊戲、廣告流程
// 遊戲規則與數值在 logic.js / config.js；這裡只管「玩家看到什麼」
// ============================================================
import { CONFIG } from './config.js';
import * as L from './logic.js';
import { ICONS } from './icons.js';
import { showAd } from './ads.js';
import { sfx, initAudio, toggleMute } from './audio.js';
import { track } from './track.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SPEED = +params.get('speed') || 1;          // ?speed=4 測試用加速
const FORCE_TUT = params.has('tutorial');          // ?tutorial 強制顯示新手引導

let S = null;            // 本局狀態（logic.js）
let replays = 0;         // 本次造訪按了幾次「再玩一次」
let modal = false;       // 有彈窗/廣告/小遊戲時，暫停主迴圈
let last = 0;
const els = {};          // 站點 DOM 快取
const cache = new Map(); // 避免每幀重寫相同內容
let tappedIds = new Set();

// ---------- 小工具 ----------
export function fmt(n) {
  n = Math.floor(n);
  if (n < 10000) return n.toLocaleString('en-US');
  if (n < 1e8) return (n / 1e4).toFixed(n < 1e5 ? 1 : 0) + '萬';
  return (n / 1e8).toFixed(1) + '億';
}
function setHTML(el, key, html) {
  if (cache.get(key) === html) return;
  cache.set(key, html); el.innerHTML = html;
}
function setText(el, key, txt) {
  if (cache.get(key) === txt) return;
  cache.set(key, txt); el.textContent = txt;
}
function showScreen(name) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + name));
}
function pause() { modal = true; if (S) S.paused = true; }
function resume() { modal = false; if (S) S.paused = false; last = performance.now(); }
function floatText(rowEl, text, cls, x = 45, y = 30) {
  const f = document.createElement('div');
  f.className = 'float ' + cls; f.textContent = text;
  f.style.left = x + '%'; f.style.top = y + '%';
  rowEl.appendChild(f);
  setTimeout(() => f.remove(), 900);
}
// localStorage 在部分隱私模式/內嵌頁會丟錯 → 包起來，失敗就當沒有存檔
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
};
const vibrate = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch { /* iOS 不支援 */ } };

// ---------- 建立站點 ----------
const SUB_UNIT = { garden: '茶葉', brew: '杯', deliver: '元' };

function buildStations() {
  const wrap = $('stations');
  wrap.innerHTML = ''; cache.clear();
  const zone = CONFIG.gauge.zone;

  const add = (st) => {
    const c = L.stationCfg(S, st);
    const row = document.createElement('div');
    row.className = 'st' + (st.kind === 'garden' && !st.unlocked ? ' locked' : ''); row.id = 'st-' + st.id;
    row.innerHTML = `
      <button class="pad">
        <div class="ico">${ICONS[st.id]}<span class="tag-mgr hidden">店長</span><span class="stock hidden"></span></div>
        <div class="info">
          <div class="name">${c.name}<span class="lv"></span><span class="tag-bn hidden">瓶頸</span></div>
          <div class="sub"></div>
        </div>
        <div class="gauge">
          <div class="zone" style="left:${(0.5 - zone / 2) * 100}%;width:${zone * 100}%"></div>
          <div class="prog"></div><div class="needle"></div>
          <div class="gauge-msg"></div><div class="mgr-timer"></div>
        </div>
      </button>
      <div class="side"><button class="up"></button><button class="hire"></button></div>
      ${st.kind === 'garden' && !st.unlocked ? `<div class="lock"><span class="lock-name">${c.name}</span><button class="btn unlock-btn"></button></div>` : ''}`;
    wrap.appendChild(row);

    const q = (sel) => row.querySelector(sel);
    const e = {
      row, pad: q('.pad'), stock: q('.stock'), lv: q('.lv'), sub: q('.sub'),
      bn: q('.tag-bn'), mgr: q('.tag-mgr'), zone: q('.zone'), needle: q('.needle'), prog: q('.prog'),
      msg: q('.gauge-msg'), mgrTimer: q('.mgr-timer'), up: q('.up'), hire: q('.hire'),
      lock: q('.lock'), unlockBtn: q('.unlock-btn'),
    };
    els[st.id] = e;

    // pointerdown：判定時機以「手指碰到」的瞬間為準，不等 click
    e.pad.addEventListener('pointerdown', (ev) => { ev.preventDefault(); onTap(st.id); });
    e.up.addEventListener('click', () => onUpgrade(st.id));
    e.hire.addEventListener('click', () => onHire(st.id));
    if (e.unlockBtn) e.unlockBtn.addEventListener('click', () => onUnlock(st.id));
  };

  S.gardens.forEach(add);
  wrap.insertAdjacentHTML('beforeend', '<div class="flow">▼ 茶葉送到吧台 <b id="flow1"></b></div>');
  add(S.brew);
  wrap.insertAdjacentHTML('beforeend', '<div class="flow">▼ 珍奶交給外送 <b id="flow2"></b></div>');
  add(S.deliver);
}

// ---------- 玩家操作 ----------
function onTap(id) {
  initAudio();
  if (modal || !S || S.over) return;
  const st = L.byId(S, id);
  const wasStarted = S.started;
  const r = L.tap(S, st);
  const e = els[id];
  if (!r.ok) {
    e.pad.classList.remove('shake'); void e.pad.offsetWidth; e.pad.classList.add('shake');
    if (r.reason === 'empty') floatText(e.row, st.kind === 'brew' ? '沒有茶葉' : '沒有珍奶', 'good');
    sfx.deny();
    return;
  }
  tappedIds.add(id);
  if (!wasStarted) track('round_start', { round: replays + 1 });
}

function onUpgrade(id) {
  initAudio();
  if (modal) return;
  const st = L.byId(S, id);
  if (!L.upgrade(S, st)) { sfx.deny(); return; }
  track('upgrade', { id, level: st.level, t: Math.round(S.elapsed) });
}
function onHire(id) {
  initAudio();
  if (modal) return;
  const st = L.byId(S, id);
  if (!L.hire(S, st)) { sfx.deny(); return; }
  track('hire', { id, t: Math.round(S.elapsed) });
}
function onUnlock(id) {
  initAudio();
  if (modal) return;
  const g = L.byId(S, id);
  if (!L.unlock(S, g)) { sfx.deny(); return; }
  els[id].lock.remove(); els[id].row.classList.remove('locked');
  track('unlock', { id, t: Math.round(S.elapsed) });
}

// ---------- 特效事件 ----------
let lastCashSfx = 0;
function drainFx() {
  while (S.fx.length) {
    const f = S.fx.shift();
    const e = els[f.id];
    switch (f.type) {
      case 'perfect': floatText(e.row, 'PERFECT ×2', 'perfect'); sfx.perfect(); vibrate(15); break;
      case 'good': floatText(e.row, '普通 ×1', 'good'); sfx.good(); break;
      case 'cash': {
        if (e) floatText(e.row, '+' + fmt(f.v), 'cash', 70, 10);
        const now = performance.now();
        if (now - lastCashSfx > 120) { sfx.cash(); lastCashSfx = now; }
        const c = $('cash').parentElement; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
        break;
      }
      case 'upgrade':
        if (f.milestone) { floatText(e.row, '里程碑！產量 ×2', 'big'); sfx.big(); vibrate(30); } else sfx.upgrade();
        break;
      case 'hire': floatText(e.row, '店長上工！', 'big'); sfx.big(); break;
      case 'unlock': floatText(e.row, '新茶園開張！', 'big'); sfx.big(); vibrate(30); break;
      default: break;
    }
  }
}

// ---------- 每幀畫面更新 ----------
function render() {
  const tp = L.throughput(S);
  for (const st of L.stations(S)) {
    const e = els[st.id];
    const c = L.stationCfg(S, st);
    const locked = st.kind === 'garden' && !st.unlocked;

    if (locked) {
      const firstLocked = S.gardens.find((g) => !g.unlocked) === st;
      e.row.classList.toggle('later', !firstLocked);
      const cost = c.unlockCost;
      setHTML(e.unlockBtn, st.id + 'ul', `解鎖 ${fmt(cost)}`);
      e.unlockBtn.classList.toggle('no', S.cash < cost);
      continue;
    }

    setText(e.lv, st.id + 'lv', 'Lv' + st.level);
    const amt = L.amountPerCycle(S, st);
    const perSec = amt / c.duration;
    const verb = st.kind === 'garden' ? '每輪採' : st.kind === 'brew' ? '每輪搖' : '每輪送';
    setText(e.sub, st.id + 'sub', `${verb} ${fmt(amt)} · 約 ${fmt(perSec)}/秒`);

    // 庫存徽章
    if (st.kind !== 'deliver') {
      e.stock.classList.toggle('hidden', st.buffer < 1);
      setText(e.stock, st.id + 'stk', fmt(st.buffer));
    }
    // 瓶頸 / 店長標籤
    e.bn.classList.toggle('hidden', !(S.started && tp.bottleneck === st.kind));
    e.mgr.classList.toggle('hidden', !st.manager);

    // 量表
    const can = L.canStart(S, st);
    if (st.busy) {
      e.prog.style.width = (st.t / c.duration * 100) + '%';
      e.prog.classList.toggle('perfect', st.perfect);
      e.needle.style.display = 'none'; e.zone.style.display = 'none';
      setText(e.msg, st.id + 'msg', '');
      e.mgrTimer.style.width = '0';
    } else {
      e.prog.style.width = '0';
      e.zone.style.display = can ? '' : 'none';
      e.needle.style.display = can ? '' : 'none';
      if (can) e.needle.style.left = (L.needlePos(st) * 100) + '%';
      setText(e.msg, st.id + 'msg', can ? '' : (st.kind === 'brew' ? '等茶葉…' : '等珍奶…'));
      e.mgrTimer.style.width = (st.manager && can ? Math.min(1, st.idle / CONFIG.manager.delay) * 100 : 0) + '%';
    }
    e.pad.classList.toggle('ready', can && !st.busy);
    e.pad.classList.toggle('disabled', !can && !st.busy);

    // 升級鈕
    const cost = L.upgradeCost(S, st);
    const ms = L.nextMilestone(CONFIG, st.level) === st.level + 1;
    const gain = Math.round((L.amountPerCycle(S, st, st.level + 1) / amt - 1) * 100);
    setHTML(e.up, st.id + 'up', `升級<b>${fmt(cost)}</b><small>${ms ? '產量 ×2！' : '+' + gain + '%'}</small>`);
    e.up.classList.toggle('no', S.cash < cost);
    e.up.classList.toggle('ms', ms);
    // 店長鈕
    e.hire.classList.toggle('done', st.manager);
    setHTML(e.hire, st.id + 'hire', `請店長<small>${fmt(c.managerCost)}</small>`);
    e.hire.classList.toggle('no', S.cash < c.managerCost);
  }
  setText($('flow1'), 'f1', L.gardenStock(S) >= 1 ? `（庫存 ${fmt(L.gardenStock(S))}）` : '');
  setText($('flow2'), 'f2', S.brew.buffer >= 1 ? `（待送 ${fmt(S.brew.buffer)}）` : '');

  // HUD
  const t = Math.ceil(S.timeLeft);
  setText($('timer'), 'timer', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`);
  $('timer').classList.toggle('warn', S.started && S.timeLeft <= 15);
  setText($('cash'), 'cash', fmt(S.cash));
  setText($('earned'), 'earned', fmt(S.earned));
  const top = CONFIG.round.stars[2];
  $('goal-fill').style.width = Math.min(100, S.earned / top * 100) + '%';
  document.querySelectorAll('.tick').forEach((tk, i) => tk.classList.toggle('got', S.earned >= CONFIG.round.stars[i]));

  // 獎勵影片按鈕 / 加倍橫幅
  const boostBtn = $('btn-boost');
  const showBoost = L.canBoost(S);
  if (showBoost && boostBtn.classList.contains('hidden')) track('ad_offer', { placement: 'boost', t: Math.round(S.elapsed) });
  boostBtn.classList.toggle('hidden', !showBoost);
  $('boost-banner').classList.toggle('hidden', S.boostLeft <= 0);
  setText($('boost-left'), 'bl', String(Math.ceil(S.boostLeft)));
}

// ---------- 新手引導 ----------
const TUT = [
  { el: () => els.garden0.pad, text: '指針進<b style="color:#8ED16F">綠區</b>時點茶園<br>採收量 ×2！',
    when: () => true, done: () => tappedIds.has('garden0') },
  { el: () => els.brew.pad, text: '點吧台，把茶葉搖成珍奶',
    when: () => L.gardenStock(S) > 0, done: () => tappedIds.has('brew') },
  { el: () => els.deliver.pad, text: '點外送，送出去才賺錢！',
    when: () => S.brew.buffer > 0, done: () => tappedIds.has('deliver') },
  { el: () => els[bnStationId()].up, text: '有錢了！升級標著<b>「瓶頸」</b>的那一站',
    when: () => S.cash >= L.upgradeCost(S, L.byId(S, bnStationId())), done: () => S.stats.upgrades > 0 },
  { el: () => els.garden0.hire, text: '請店長：你忙不過來時他會自動做<br>（但只有 ×1，你點中綠區才 ×2）',
    when: () => S.cash >= CONFIG.gardens[0].managerCost, done: () => S.stats.managers > 0, timeout: 7 },
];
let tut = null; // {i, shownFor}
function bnStationId() {
  const b = L.throughput(S).bottleneck;
  return b === 'garden' ? 'garden0' : b;
}
function tutorialActive() { return FORCE_TUT || !store.get('boba_tut_done'); }
function updateTutorial(dt) {
  const box = $('tut');
  if (!tut || modal) { box.classList.add('hidden'); return; }
  let step = TUT[tut.i];
  while (step && step.done()) { tut.i++; tut.shownFor = 0; step = TUT[tut.i]; }
  if (!step) { tut = null; store.set('boba_tut_done', '1'); box.classList.add('hidden'); return; }
  if (!step.when()) { box.classList.add('hidden'); return; }
  tut.shownFor += dt;
  if (step.timeout && tut.shownFor > step.timeout) { tut.i++; tut.shownFor = 0; return; }
  const target = step.el();
  const r = target.getBoundingClientRect(), a = $('app').getBoundingClientRect();
  const cx = r.left - a.left + r.width / 2, cy = r.top - a.top + r.height / 2;
  const hand = box.querySelector('.tut-hand'), bub = $('tut-text');
  hand.style.left = cx + 'px'; hand.style.top = cy + 'px';
  // 泡泡放在目標的上方或下方，不蓋住目標；水平方向夾在畫面內
  const above = cy > a.height * 0.5;
  box.classList.toggle('above', above);
  const bw = bub.offsetWidth || 220, bh = bub.offsetHeight || 40;
  const left = Math.max(8, Math.min(a.width - bw - 8, cx - bw / 2));
  bub.style.left = left + 'px';
  bub.style.top = (above ? r.top - a.top - bh - 10 : r.bottom - a.top + 10) + 'px';
  bub.style.setProperty('--ax', (cx - left) + 'px');
  setHTML($('tut-text'), 'tut' + tut.i, step.text);
  box.classList.remove('hidden');
}

// ---------- 爆單小遊戲（點珍珠）----------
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

  let hits = 0, t = -0.8, spawnT = 0, prev = performance.now(); // -0.8 = 先讓玩家讀標題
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
    // 結束
    cells.forEach((c) => (c.innerHTML = ''));
    const reward = L.completeRush(S, idx, hits, perHit);
    track('rush_end', { idx, hits, reward });
    const res = $('rush-result');
    res.textContent = hits ? `${hits} 顆珍珠！+${fmt(reward)}` : '沒點到…下次加油！';
    res.classList.remove('hidden');
    if (hits) sfx.big();
    setTimeout(() => { $('rush').classList.add('hidden'); S.fx.length = 0; resume(); }, 1300);
  };
  requestAnimationFrame(tick);
}

// ---------- 獎勵影片 1：收入加倍 ----------
$('btn-boost').addEventListener('click', async () => {
  if (!L.canBoost(S) || modal) return;
  pause();
  await showAd({ kind: 'rewarded', placement: 'boost', reward: `收入 ×${CONFIG.boost.mult}（${CONFIG.boost.seconds} 秒）` });
  L.applyBoost(S); S.stats.ads++;
  sfx.big();
  resume();
});

// ---------- 時間到：救援（獎勵影片 2）或結算 ----------
function onTimeUp() {
  const next = L.rescueOffer(S);
  if (next === null) { endRound(); return; }
  pause();
  const idx = CONFIG.round.stars.indexOf(next);
  $('rescue-stars').textContent = '★'.repeat(idx + 1);
  $('rescue-need').textContent = fmt(next - S.earned);
  $('btn-rescue-ad').innerHTML = `<span class="ad-tag">AD</span> 看廣告 +${CONFIG.rescue.seconds} 秒`;
  $('rescue').classList.remove('hidden');
  track('ad_offer', { placement: 'rescue', earned: Math.round(S.earned), need: Math.round(next - S.earned) });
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
  track('rescue_skip', {});
  endRound();
});

// ---------- 結算 ----------
function endRound() {
  S.over = true; modal = true;
  $('tut').classList.add('hidden');
  const stars = L.starsFor(S);
  const best = Math.max(+store.get('boba_best') || 0, Math.floor(S.earned));
  store.set('boba_best', best);
  const pr = S.stats.taps ? Math.round(S.stats.perfects / S.stats.taps * 100) : 0;
  const gardens = S.gardens.filter((g) => g.unlocked).length;

  $('res-earned').textContent = fmt(S.earned);
  $('res-perfect').textContent = pr + '%';
  $('res-gardens').textContent = gardens;
  $('res-best').textContent = fmt(best);
  [...$('res-stars').children].forEach((s, i) => s.classList.toggle('on', i < stars));

  let tip;
  if (pr < 40) tip = '提示：等指針進<b>綠區</b>再點，產量直接 ×2。';
  else if (gardens === 1) tip = `提示：存 ${fmt(CONFIG.gardens[1].unlockCost)} 元解鎖「${CONFIG.gardens[1].name}」，產量是紅茶園的 ${CONFIG.gardens[1].base / CONFIG.gardens[0].base} 倍！`;
  else if (S.stats.managers === 0) tip = '提示：請店長，你忙不過來時他會自動開工。';
  else if (stars < 3) tip = '提示：一直升級標著<b>「瓶頸」</b>的那一站，整條產線才會變快。';
  else tip = '三星達成！看看能不能打破最高紀錄？';
  $('res-tip').innerHTML = tip;

  showScreen('result');
  for (let i = 0; i < stars; i++) sfx.star(i);
  track('round_end', {
    round: replays + 1, earned: Math.round(S.earned), stars, perfectRate: pr, gardens,
    managers: S.stats.managers, upgrades: S.stats.upgrades, ads: S.stats.ads,
    rescued: S.rescueUsed, seconds: Math.round(S.elapsed),
  });
}

// ---------- 開局 / 再玩 ----------
function startRound() {
  S = L.createState(CONFIG);
  tappedIds = new Set();
  buildStations();
  const top = CONFIG.round.stars[2];
  document.querySelectorAll('.tick').forEach((tk, i) => (tk.style.left = (CONFIG.round.stars[i] / top * 100) + '%'));
  $('btn-boost').classList.add('hidden');
  tut = tutorialActive() ? { i: 0, shownFor: 0 } : null;
  showScreen('game');
  modal = false;
  last = performance.now();
  if (params.has('debug')) window.__game = { get S() { return S; }, L, CONFIG };
}

$('btn-start').addEventListener('click', () => { initAudio(); track('start_click', {}); startRound(); });
$('btn-again').addEventListener('click', async () => {
  replays++;
  // 插頁廣告：只在「再玩一次」時出現，第一局之前永遠不會出現
  if (replays % CONFIG.interstitial.everyNReplays === 0) {
    await showAd({ kind: 'interstitial', placement: 'replay' });
  }
  startRound();
});
$('btn-mute').addEventListener('click', (e) => e.currentTarget.classList.toggle('off', toggleMute()));

const best = +store.get('boba_best') || 0;
if (best) $('best-line').textContent = `最高紀錄：${fmt(best)} 元`;
track('open', { ua: navigator.userAgent.includes('iPhone') ? 'ios' : navigator.userAgent.includes('Android') ? 'android' : 'other' });

// ---------- 主迴圈 ----------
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
    render();
    updateTutorial(dt);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
