// ============================================================
// logic.js — 純遊戲邏輯（不碰 DOM）。main.js 與 tools/sim.mjs 共用。
// Pure game model: save data, one business day (state + step), player actions.
//
// 生產鏈：備料站 ingr（下，2×3 格，每站一款飲料）→ 吧台 prep（中）→ 店面 store（上，賣出換錢）
// 翻修 tier：決定能開幾個備料站、賣出價格倍率
// 存檔 save：跨天保留的東西（天數、現金、等級、店長、解鎖、翻修、庫存）
// 狀態 state：一天之內的東西（計時、當天營收、特效佇列）
// ============================================================
import { CONFIG } from './config.js';

const tri = (x) => { x -= Math.floor(x); return x < 0.5 ? x * 2 : 2 - x * 2; }; // 三角波 0→1→0

// ============================================================
// 存檔
// ============================================================
export function newSave(cfg = CONFIG) {
  return {
    v: 2,
    day: 1,
    tier: 0,              // 翻修等級（0 = 路邊攤）
    cash: 0,
    lifetime: 0,          // 累計營收
    bestDay: 0,           // 單日最高營收
    tutorialDone: false,
    lastSeen: null,       // 離開時間（算離線收益）
    ingr: cfg.ingredients.map((_, i) => ({ level: 1, manager: false, unlocked: i === 0, buffer: 0 })),
    prep: { level: 1, manager: false, buffer: 0 },
    store: { level: 1, manager: false },
  };
}

// 舊存檔或設定變動時補齊欄位。v1（v0.2 樓層版）→ v2：依已開的站數補上翻修等級
export function migrateSave(raw, cfg = CONFIG) {
  const base = newSave(cfg);
  if (!raw || (raw.v !== 1 && raw.v !== 2)) return base;
  const s = { ...base, ...raw, v: 2 };
  s.ingr = cfg.ingredients.map((_, i) => ({ ...base.ingr[i], ...(raw.ingr?.[i] || {}) }));
  s.prep = { ...base.prep, ...raw.prep };
  s.store = { ...base.store, ...raw.store };
  const opened = s.ingr.filter((g) => g.unlocked).length;
  const tiers = cfg.renovation.tiers;
  if (raw.tier === undefined) s.tier = Math.max(0, tiers.findIndex((t) => t.slots >= opened));
  s.tier = Math.min(s.tier, tiers.length - 1);
  return s;
}

// 把一天結束後的狀態寫回存檔
export function writeSave(s, save) {
  save.cash = s.cash;
  save.tier = s.tier;
  s.ingr.forEach((st, i) => Object.assign(save.ingr[i], { level: st.level, manager: st.manager, unlocked: st.unlocked, buffer: st.buffer }));
  Object.assign(save.prep, { level: s.prep.level, manager: s.prep.manager, buffer: s.prep.buffer });
  Object.assign(save.store, { level: s.store.level, manager: s.store.manager });
  return save;
}

// ============================================================
// 一天
// ============================================================
export function dayTargets(cfg, day) {
  const { table, growth } = cfg.day.targets;
  if (day <= table.length) return table[day - 1].slice();
  const k = Math.pow(growth, day - table.length);
  return table[table.length - 1].map((b) => Math.round(b * k / 100) * 100);
}

export function createDay(save, cfg = CONFIG) {
  const mk = (kind, idx, from) => ({
    kind, idx,
    id: kind === 'ingr' ? `ingr${idx}` : kind,
    level: from.level, manager: from.manager,
    unlocked: kind === 'ingr' ? from.unlocked : true,
    buffer: from.buffer || 0,   // 產出暫存（食材＝備好的料；吧台＝做好的飲料）
    busy: false, t: 0, amount: 0, perfect: false,
    idle: 0,                    // 可開工但閒置多久（店長接手用）
    needle: Math.random(),      // 量表指針相位
  });
  return {
    cfg,
    day: save.day,
    targets: dayTargets(cfg, save.day),
    started: false, paused: false, timeUp: false, over: false,
    timeLeft: cfg.day.duration,
    elapsed: 0,
    cash: save.cash,
    tier: save.tier,
    earned: 0,                  // 今天營收（計星用）
    boostLeft: 0, boostsUsed: 0,
    rescueUsed: false,
    rushDone: [],
    incomeLog: [],
    stats: { taps: 0, perfects: 0, upgrades: 0, managers: 0, unlocks: 0, rushHits: 0, ads: 0 },
    fx: [],
    ingr: cfg.ingredients.map((_, i) => mk('ingr', i, save.ingr[i])),
    prep: mk('prep', 0, save.prep),
    store: mk('store', 0, save.store),
  };
}

export const stations = (s) => [...s.ingr, s.prep, s.store];
export const byId = (s, id) => stations(s).find((st) => st.id === id);
export const stationCfg = (s, st) => (st.kind === 'ingr' ? s.cfg.ingredients[st.idx] : s.cfg[st.kind]);

// ---------- 翻修 ----------
export const tierCfg = (s, t = s.tier) => s.cfg.renovation.tiers[t];
export const nextTier = (s) => s.cfg.renovation.tiers[s.tier + 1] || null;
export const slots = (s) => tierCfg(s).slots;
export const sellMult = (s) => tierCfg(s).sellMult;
// 這一站能不能開：要有空位、而且前一站已經開了（依序開）
export function canUnlock(s, g) {
  if (g.unlocked || g.idx >= slots(s)) return false;
  return g.idx === 0 || s.ingr[g.idx - 1].unlocked;
}
export const nextUnlock = (s) => s.ingr.find((g) => !g.unlocked) || null;

// ============================================================
// 數值公式
// ============================================================
export function milestoneMult(cfg, level) {
  let m = 1;
  for (const ms of cfg.milestones) if (level >= ms.level) m *= ms.mult;
  return m;
}
export function nextMilestone(cfg, level) {
  const ms = cfg.milestones.find((m) => m.level > level);
  return ms || null;
}
export function amountPerCycle(s, st, level = st.level) {
  const c = stationCfg(s, st);
  return c.base * Math.pow(c.growth, level - 1) * milestoneMult(s.cfg, level);
}
export function upgradeCost(s, st) {
  const c = stationCfg(s, st);
  return Math.round(c.cost * Math.pow(c.costGrowth, st.level - 1));
}
export const ingrStock = (s) => s.ingr.reduce((a, g) => a + g.buffer, 0);

// ============================================================
// 量表
// ============================================================
export function gaugeSpeed(s, st) {
  const g = s.cfg.gauge;
  const tierUp = st.kind === 'ingr' ? st.idx * g.speedPerStation : 0;
  return Math.min(g.maxSpeed, g.baseSpeed + tierUp + g.speedPerLevel * (st.level - 1));
}
export const needlePos = (st) => tri(st.needle);
export const inZone = (s, st) => Math.abs(needlePos(st) - 0.5) <= s.cfg.gauge.zone / 2;

// ============================================================
// 開工 / 完工
// ============================================================
export function canStart(s, st) {
  if (st.busy || !st.unlocked) return false;
  if (st.kind === 'ingr') return true;
  if (st.kind === 'prep') return ingrStock(s) > 0.001;
  return s.prep.buffer > 0.001;
}

function startCycle(s, st, perfect) {
  const cap = amountPerCycle(s, st) * (perfect ? s.cfg.gauge.perfectMult : 1);
  if (st.kind === 'ingr') {
    st.amount = cap;
  } else if (st.kind === 'prep') {
    // 吧台先拿最高級的備料（最值錢的先做）
    let need = cap, took = 0;
    for (let i = s.ingr.length - 1; i >= 0 && need > 0; i--) {
      const g = s.ingr[i];
      const t = Math.min(g.buffer, need);
      g.buffer -= t; need -= t; took += t;
    }
    st.amount = took;
  } else {
    const t = Math.min(s.prep.buffer, cap);
    s.prep.buffer -= t;
    st.amount = t;
  }
  st.busy = true; st.t = 0; st.perfect = perfect; st.idle = 0;
}

function finishCycle(s, st) {
  if (st.kind === 'store') addIncome(s, st.amount * sellMult(s) * (s.boostLeft > 0 ? s.cfg.boost.mult : 1), st.id);
  else st.buffer += st.amount;
  st.amount = 0;
}

function addIncome(s, v, id) {
  s.cash += v; s.earned += v;
  s.incomeLog.push([s.elapsed, v]);
  s.fx.push({ type: 'cash', id, v });
}

export function incomeRate(s, window = 10) {
  const from = s.elapsed - window;
  while (s.incomeLog.length && s.incomeLog[0][0] < from - 1) s.incomeLog.shift();
  const sum = s.incomeLog.filter((e) => e[0] >= from).reduce((a, e) => a + e[1], 0);
  return sum / Math.min(window, Math.max(1, s.elapsed));
}

// ============================================================
// 每幀更新
// ============================================================
export function step(s, dt) {
  if (s.paused || s.over) return;
  for (const st of stations(s)) st.needle += dt * gaugeSpeed(s, st);
  if (!s.started || s.timeUp) return;

  s.elapsed += dt;
  s.timeLeft = Math.max(0, s.timeLeft - dt);
  if (s.boostLeft > 0) s.boostLeft = Math.max(0, s.boostLeft - dt);

  for (const st of stations(s)) {
    if (!st.unlocked) continue;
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

// ============================================================
// 玩家動作
// ============================================================
export function tap(s, st, forcePerfect) {
  if (s.over || s.paused || s.timeUp) return { ok: false };
  if (!canStart(s, st)) return { ok: false, reason: st.busy ? 'busy' : (st.unlocked ? 'empty' : 'locked') };
  s.started = true;
  const perfect = forcePerfect ?? inZone(s, st);
  s.stats.taps++; if (perfect) s.stats.perfects++;
  startCycle(s, st, perfect);
  s.fx.push({ type: perfect ? 'perfect' : 'good', id: st.id });
  return { ok: true, perfect };
}

// 連升 n 級的總價（升級面板的 ×10 按鈕）
export function upgradeCostN(s, st, n) {
  const c = stationCfg(s, st);
  let sum = 0;
  for (let k = 0; k < n; k++) sum += Math.round(c.cost * Math.pow(c.costGrowth, st.level - 1 + k));
  return sum;
}

export function upgrade(s, st, n = 1) {
  if (!st.unlocked || s.cash < upgradeCostN(s, st, n)) return false;
  let milestone = false;
  for (let k = 0; k < n; k++) {
    s.cash -= upgradeCost(s, st); st.level++; s.stats.upgrades++;
    if (s.cfg.milestones.some((m) => m.level === st.level)) milestone = true;
  }
  s.fx.push({ type: 'upgrade', id: st.id, milestone, n });
  return true;
}

export function hire(s, st) {
  const c = stationCfg(s, st).managerCost;
  if (st.manager || s.cash < c || !st.unlocked) return false;
  s.cash -= c; st.manager = true; s.stats.managers++;
  s.fx.push({ type: 'hire', id: st.id });
  return true;
}

export function unlock(s, g) {
  const c = stationCfg(s, g).unlockCost;
  if (!canUnlock(s, g) || s.cash < c) return false;
  s.cash -= c; g.unlocked = true; s.stats.unlocks++;
  s.fx.push({ type: 'unlock', id: g.id });
  return true;
}

export function renovate(s) {
  const t = nextTier(s);
  if (!t || s.cash < t.cost) return false;
  s.cash -= t.cost; s.tier++; s.stats.renovations = (s.stats.renovations || 0) + 1;
  s.fx.push({ type: 'renovate', id: 'store', tier: s.tier });
  return true;
}

// 下一個大目標（結算畫面、提示用）：開新飲料 or 翻修 or 分店預告
export function nextGoal(s) {
  const g = nextUnlock(s);
  if (g && g.idx < slots(s)) return { type: 'unlock', name: stationCfg(s, g).name, cost: stationCfg(s, g).unlockCost };
  const t = nextTier(s);
  if (t) return { type: 'renovate', name: t.name, cost: t.cost };
  return { type: 'branch', name: s.cfg.renovation.branchTeaser, cost: 0 };
}

// 備料區「瓶頸」標在升級最划算的那一站（每花 1 元多出最多產量）
export function bestIngr(s) {
  return s.ingr.filter((g) => g.unlocked)
    .map((g) => ({ g, v: (amountPerCycle(s, g, g.level + 1) - amountPerCycle(s, g)) / upgradeCost(s, g) }))
    .sort((a, b) => b.v - a.v)[0].g;
}

// ============================================================
// 瓶頸（×1 理論產能，每秒）
// ============================================================
export function throughput(s, managedOnly = false) {
  const ok = (st) => st.unlocked && (!managedOnly || st.manager);
  const ingr = s.ingr.filter(ok).reduce((a, g) => a + amountPerCycle(s, g) / stationCfg(s, g).duration, 0);
  const prep = ok(s.prep) ? amountPerCycle(s, s.prep) / s.cfg.prep.duration : 0;
  const store = ok(s.store) ? amountPerCycle(s, s.store) / s.cfg.store.duration : 0;
  const min = Math.min(ingr, prep, store);
  const bottleneck = min === ingr ? 'ingr' : min === prep ? 'prep' : 'store';
  return { ingr, prep, store, min, bottleneck };
}

// ============================================================
// 星等 / 結算 / 夜班
// ============================================================
export const starsFor = (s, earned = s.earned) => s.targets.filter((t) => earned >= t).length;

export function starBonus(s) {
  const n = starsFor(s);
  return n ? Math.round(s.earned * s.cfg.day.starBonus[n - 1]) : 0;
}

// 夜班：只有「整條鏈都有店長」才會賺；收益 = 最慢一段的產能 × 夜班秒數
export function nightRate(s) { return throughput(s, true).min * sellMult(s); }
export function nightIncome(s) { return Math.round(nightRate(s) * s.cfg.night.seconds); }

// 離線收益（重新打開遊戲時）
export function offlineIncome(save, now, cfg = CONFIG) {
  if (!save.lastSeen) return { seconds: 0, amount: 0 };
  const secs = Math.min((now - save.lastSeen) / 1000, cfg.night.offlineCapHours * 3600);
  if (secs < cfg.night.offlineMinSeconds) return { seconds: 0, amount: 0 };
  const s = createDay(save, cfg);
  return { seconds: secs, amount: Math.round(nightRate(s) * secs) };
}

// ============================================================
// 廣告 / 事件
// ============================================================
export function canBoost(s) {
  return s.started && !s.timeUp && s.elapsed >= s.cfg.boost.unlockAt
    && s.boostsUsed < s.cfg.boost.maxPerDay && s.boostLeft <= 0;
}
export function applyBoost(s) { s.boostLeft = s.cfg.boost.seconds; s.boostsUsed++; }

export function rescueOffer(s) {
  if (s.rescueUsed) return null;
  const next = s.targets.find((t) => s.earned < t);
  if (next === undefined) return null;
  return s.earned >= next * (1 - s.cfg.rescue.within) ? next : null;
}
export function applyRescue(s) { s.rescueUsed = true; s.timeLeft += s.cfg.rescue.seconds; s.timeUp = false; }

export function dueRush(s) {
  if (!s.cfg.rush.enabled || s.timeUp) return null;
  const i = s.cfg.day.rushAt.findIndex((t, k) => s.elapsed >= t && !s.rushDone[k]);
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

// 結算：營收、星等獎金、夜班收益 → 回傳數字，並推進存檔到下一天
export function settleDay(s, save, nightAdWatched = false) {
  const stars = starsFor(s);
  const bonus = starBonus(s);
  const night = nightIncome(s) * (nightAdWatched ? s.cfg.nightAd.mult : 1);
  s.cash += bonus + night;
  writeSave(s, save);
  save.lifetime += s.earned + bonus + night;
  save.bestDay = Math.max(save.bestDay, Math.floor(s.earned));
  save.day += 1;
  return { stars, bonus, night };
}
