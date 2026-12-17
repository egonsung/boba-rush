// ============================================================
// logic.js — 純遊戲邏輯（不碰 DOM）。main.js 與 tools/sim.mjs 共用。
// Pure game model: state + step(dt) + player actions.
// ============================================================
import { CONFIG } from './config.js';

// 三角波 0→1→0，用來畫量表指針
const tri = (x) => { x -= Math.floor(x); return x < 0.5 ? x * 2 : 2 - x * 2; };

// ---------- 建立一局 ----------
export function createState(cfg = CONFIG) {
  const mk = (kind, idx, extra = {}) => ({
    kind, idx,
    id: kind === 'garden' ? `garden${idx}` : kind,
    level: 1,
    manager: false,
    busy: false,       // 是否正在跑一輪
    t: 0,              // 本輪已經過秒數
    amount: 0,         // 本輪搬運/生產量
    perfect: false,
    buffer: 0,         // 產出暫存（茶園=茶葉；吧台=已搖好的飲料）
    idle: 0,           // 可開工但閒置多久（店長接手用）
    needle: Math.random(), // 量表指針相位
    ...extra,
  });
  return {
    cfg,
    started: false, paused: false, timeUp: false, over: false,
    timeLeft: cfg.round.duration,
    elapsed: 0,
    cash: cfg.round.startCash,
    earned: 0,         // 本局總營收（計星用）
    boostLeft: 0, boostsUsed: 0,
    rescueUsed: false,
    rushDone: [],
    incomeLog: [],     // [elapsed, amount]，算每秒收入
    stats: { taps: 0, perfects: 0, upgrades: 0, managers: 0, rushHits: 0, ads: 0 },
    fx: [],            // 給畫面用的特效事件佇列
    gardens: cfg.gardens.map((g, i) => mk('garden', i, { unlocked: i === 0 })),
    brew: mk('brew', 0),
    deliver: mk('deliver', 0),
  };
}

export const stations = (s) => [...s.gardens, s.brew, s.deliver];
export const byId = (s, id) => stations(s).find((st) => st.id === id);
export const stationCfg = (s, st) => (st.kind === 'garden' ? s.cfg.gardens[st.idx] : s.cfg[st.kind]);

// ---------- 數值公式 ----------
export function milestoneMult(cfg, level) {
  let m = 1;
  for (const ms of cfg.milestones) if (level >= ms.level) m *= ms.mult;
  return m;
}
export function nextMilestone(cfg, level) {
  const ms = cfg.milestones.find((m) => m.level > level);
  return ms ? ms.level : null;
}
// 每輪產量/運量（×1）
export function amountPerCycle(s, st, level = st.level) {
  const c = stationCfg(s, st);
  return c.base * Math.pow(c.growth, level - 1) * milestoneMult(s.cfg, level);
}
export function upgradeCost(s, st) {
  const c = stationCfg(s, st);
  return Math.round(c.cost * Math.pow(c.costGrowth, st.level - 1));
}
export const gardenStock = (s) => s.gardens.reduce((a, g) => a + g.buffer, 0);

// ---------- 量表 ----------
export function gaugeSpeed(s, st) {
  const g = s.cfg.gauge;
  return Math.min(g.maxSpeed, g.baseSpeed + g.speedPerLevel * (st.level - 1));
}
export const needlePos = (st) => tri(st.needle);
export const inZone = (s, st) => Math.abs(needlePos(st) - 0.5) <= s.cfg.gauge.zone / 2;

// ---------- 開工條件 ----------
export function canStart(s, st) {
  if (st.busy) return false;
  if (st.kind === 'garden') return st.unlocked;
  if (st.kind === 'brew') return gardenStock(s) > 0.001;
  return s.brew.buffer > 0.001;
}

function startCycle(s, st, perfect) {
  const mult = perfect ? s.cfg.gauge.perfectMult : 1;
  const cap = amountPerCycle(s, st) * mult;
  if (st.kind === 'garden') {
    st.amount = cap;
  } else if (st.kind === 'brew') {
    // 從各茶園拿茶葉，最多拿 cap
    let need = cap, took = 0;
    for (const g of s.gardens) {
      const t = Math.min(g.buffer, need);
      g.buffer -= t; need -= t; took += t;
      if (need <= 0) break;
    }
    st.amount = took;
  } else {
    const t = Math.min(s.brew.buffer, cap);
    s.brew.buffer -= t;
    st.amount = t;
  }
  st.busy = true; st.t = 0; st.perfect = perfect; st.idle = 0;
}

function finishCycle(s, st) {
  if (st.kind === 'garden') st.buffer += st.amount;
  else if (st.kind === 'brew') st.buffer += st.amount;
  else {
    const v = st.amount * (s.boostLeft > 0 ? s.cfg.boost.mult : 1);
    addIncome(s, v, st.id);
  }
  st.amount = 0;
}

function addIncome(s, v, id) {
  s.cash += v; s.earned += v;
  s.incomeLog.push([s.elapsed, v]);
  s.fx.push({ type: 'cash', id, v });
}

// 最近 10 秒平均每秒收入
export function incomeRate(s, window = 10) {
  const from = s.elapsed - window;
  while (s.incomeLog.length && s.incomeLog[0][0] < from - 1) s.incomeLog.shift();
  const sum = s.incomeLog.filter((e) => e[0] >= from).reduce((a, e) => a + e[1], 0);
  return sum / Math.min(window, Math.max(1, s.elapsed));
}

// ---------- 每幀更新 ----------
export function step(s, dt) {
  if (s.paused || s.over) return;
  for (const st of stations(s)) st.needle += dt * gaugeSpeed(s, st);
  if (!s.started || s.timeUp) return;

  s.elapsed += dt;
  s.timeLeft = Math.max(0, s.timeLeft - dt);
  if (s.boostLeft > 0) s.boostLeft = Math.max(0, s.boostLeft - dt);

  for (const st of stations(s)) {
    if (st.kind === 'garden' && !st.unlocked) continue;
    if (st.busy) {
      st.t += dt;
      if (st.t >= stationCfg(s, st).duration) { st.busy = false; finishCycle(s, st); }
    } else if (canStart(s, st)) {
      st.idle += dt;
      if (st.manager && st.idle >= s.cfg.manager.delay) {
        startCycle(s, st, false);
        s.fx.push({ type: 'auto', id: st.id });
      }
    } else {
      st.idle = 0;
    }
  }
  if (s.timeLeft <= 0) s.timeUp = true;
}

// ---------- 玩家動作 ----------
// 回傳 {ok, perfect, reason}
export function tap(s, st, forcePerfect) {
  if (s.over || s.paused || s.timeUp) return { ok: false };
  if (!canStart(s, st)) return { ok: false, reason: st.busy ? 'busy' : (st.kind === 'garden' ? 'locked' : 'empty') };
  s.started = true;
  const perfect = forcePerfect ?? inZone(s, st);
  s.stats.taps++; if (perfect) s.stats.perfects++;
  startCycle(s, st, perfect);
  s.fx.push({ type: perfect ? 'perfect' : 'good', id: st.id });
  return { ok: true, perfect };
}

export function upgrade(s, st) {
  const c = upgradeCost(s, st);
  if (s.cash < c || (st.kind === 'garden' && !st.unlocked)) return false;
  s.cash -= c; st.level++; s.stats.upgrades++;
  const milestone = s.cfg.milestones.some((m) => m.level === st.level);
  s.fx.push({ type: 'upgrade', id: st.id, milestone });
  return true;
}

export function hire(s, st) {
  const c = stationCfg(s, st).managerCost;
  if (st.manager || s.cash < c || (st.kind === 'garden' && !st.unlocked)) return false;
  s.cash -= c; st.manager = true; s.stats.managers++;
  s.fx.push({ type: 'hire', id: st.id });
  return true;
}

export function unlock(s, g) {
  const c = stationCfg(s, g).unlockCost;
  if (g.unlocked || s.cash < c) return false;
  s.cash -= c; g.unlocked = true;
  s.fx.push({ type: 'unlock', id: g.id });
  return true;
}

// ---------- 瓶頸：哪一段最慢（×1 理論值，每秒）----------
export function throughput(s) {
  const garden = s.gardens.filter((g) => g.unlocked)
    .reduce((a, g) => a + amountPerCycle(s, g) / stationCfg(s, g).duration, 0);
  const brew = amountPerCycle(s, s.brew) / s.cfg.brew.duration;
  const deliver = amountPerCycle(s, s.deliver) / s.cfg.deliver.duration;
  const min = Math.min(garden, brew, deliver);
  const bottleneck = min === garden ? 'garden' : min === brew ? 'brew' : 'deliver';
  return { garden, brew, deliver, bottleneck };
}

// ---------- 星等 / 廣告 / 事件 ----------
export const starsFor = (s, earned = s.earned) => s.cfg.round.stars.filter((t) => earned >= t).length;

export function canBoost(s) {
  return s.started && !s.timeUp && s.elapsed >= s.cfg.boost.unlockAt
    && s.boostsUsed < s.cfg.boost.maxPerRound && s.boostLeft <= 0;
}
export function applyBoost(s) { s.boostLeft = s.cfg.boost.seconds; s.boostsUsed++; }

// 時間到時：若距離下一顆星夠近 → 回傳那顆星的門檻，否則 null
export function rescueOffer(s) {
  if (s.rescueUsed) return null;
  const next = s.cfg.round.stars.find((t) => s.earned < t);
  if (next === undefined) return null;
  return s.earned >= next * (1 - s.cfg.rescue.within) ? next : null;
}
export function applyRescue(s) {
  s.rescueUsed = true; s.timeLeft += s.cfg.rescue.seconds; s.timeUp = false;
}

export function dueRush(s) {
  if (!s.cfg.rush.enabled || s.timeUp) return null;
  const i = s.cfg.rush.at.findIndex((t, k) => s.elapsed >= t && !s.rushDone[k]);
  return i >= 0 ? i : null;
}
export function rushPerHit(s) {
  return Math.round(Math.max(incomeRate(s) * s.cfg.rush.secondsPerHit, s.cfg.rush.minPerHit));
}
export function completeRush(s, i, hits, perHit = rushPerHit(s)) {
  s.rushDone[i] = true;
  const r = hits * perHit;
  s.stats.rushHits += hits;
  if (r > 0) addIncome(s, r, 'rush');
  return r;
}
