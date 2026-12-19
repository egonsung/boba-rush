// ============================================================
// logic.js — 純遊戲邏輯（不碰 DOM）。main.js 與 tools/sim.mjs 共用。
// Pure game model: save data, one business day (state + step), player actions.
//
// v0.4 生產鏈（上方店面圖，單位「杯」）：
//   接單 order（客人點單 → 待做的單）→ 製作 prep（做成飲料）→ 出杯 serve（交給客人 → 錢）
//   外送 delivery：一次買斷，機車自動送出做好的飲料，每杯多收外送費
// 飲料菜單 drinks（下方 2×3）：升級卡，決定「每杯售價」= 已上架飲料價格加總
// 翻修 tier：菜單空位、售價倍率
// 存檔 save：跨天保留；狀態 state：一天之內
// ============================================================
import { CONFIG } from './config.js';

const tri = (x) => { x -= Math.floor(x); return x < 0.5 ? x * 2 : 2 - x * 2; }; // 三角波 0→1→0
export const TASK_IDS = ['order', 'prep', 'serve'];

// ============================================================
// 存檔
// ============================================================
export function newSave(cfg = CONFIG) {
  const task = () => ({ level: 1, manager: false, buffer: 0 });
  return {
    v: 3,
    day: 1,
    cash: 0,
    lifetime: 0,
    bestDay: 0,
    tutorialDone: false,
    lastSeen: null,
    tier: 0,
    delivery: false,
    tasks: { order: task(), prep: task(), serve: task() },
    drinks: cfg.drinks.map((_, i) => ({ level: 1, unlocked: i === 0 })),
  };
}

// 舊存檔轉換：v3 補欄位；v1/v2（備料站版）→ 等級搬過來（飲料 = 舊備料站、製作 = 吧台、出杯 = 店面）
export function migrateSave(raw, cfg = CONFIG) {
  const base = newSave(cfg);
  if (!raw || ![1, 2, 3].includes(raw.v)) return base;
  const s = { ...base, ...raw, v: 3 };
  if (raw.v < 3) {
    const lv = (x) => Math.max(1, Math.round((x?.level || 1) * 0.6));   // 舊版產量單位不同，等級打折
    s.tasks = {
      order: { ...base.tasks.order, level: lv(raw.prep), manager: !!raw.prep?.manager },
      prep: { ...base.tasks.prep, level: lv(raw.prep), manager: !!raw.prep?.manager },
      serve: { ...base.tasks.serve, level: lv(raw.store), manager: !!raw.store?.manager },
    };
    s.drinks = cfg.drinks.map((_, i) => ({ level: lv(raw.ingr?.[i]), unlocked: i === 0 || !!raw.ingr?.[i]?.unlocked }));
    s.tier = raw.tier ?? 0;
    delete s.ingr; delete s.prep; delete s.store;
  }
  s.tasks = Object.fromEntries(TASK_IDS.map((k) => [k, { ...base.tasks[k], ...(s.tasks?.[k] || {}) }]));
  s.drinks = cfg.drinks.map((_, i) => ({ ...base.drinks[i], ...(s.drinks?.[i] || {}) }));
  s.tier = Math.min(s.tier || 0, cfg.renovation.tiers.length - 1);
  return s;
}

export function writeSave(s, save) {
  save.cash = s.cash;
  save.tier = s.tier;
  save.delivery = s.delivery;
  for (const k of TASK_IDS) Object.assign(save.tasks[k], { level: s[k].level, manager: s[k].manager, buffer: s[k].buffer });
  s.drinks.forEach((d, i) => Object.assign(save.drinks[i], { level: d.level, unlocked: d.unlocked }));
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
  const task = (k) => ({
    kind: 'task', id: k,
    level: save.tasks[k].level, manager: save.tasks[k].manager, unlocked: true,
    buffer: save.tasks[k].buffer || 0,   // 接單 = 待做的單；製作 = 做好的飲料
    busy: false, t: 0, amount: 0, perfect: false,
    idle: 0, needle: Math.random(),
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
    delivery: save.delivery,
    deliv: { t: 0, busy: false, amount: 0 },   // 外送機車（自動）
    earned: 0,
    boostLeft: 0, boostsUsed: 0,
    rescueUsed: false,
    rushDone: [],
    incomeLog: [],
    stats: { taps: 0, perfects: 0, upgrades: 0, managers: 0, unlocks: 0, rushHits: 0, ads: 0, renovations: 0, delivered: 0 },
    fx: [],
    order: task('order'), prep: task('prep'), serve: task('serve'),
    drinks: cfg.drinks.map((_, i) => ({ kind: 'drink', id: `drink${i}`, idx: i, ...save.drinks[i] })),
  };
}

export const tasks = (s) => [s.order, s.prep, s.serve];
export const stations = tasks;   // 舊名稱（相容）
export const byId = (s, id) => (id.startsWith('drink') ? s.drinks[+id.slice(5)] : s[id]);
export const stationCfg = (s, st) => (st.kind === 'drink' ? s.cfg.drinks[st.idx] : s.cfg.tasks[st.id]);

// ---------- 翻修 ----------
export const tierCfg = (s, t = s.tier) => s.cfg.renovation.tiers[t];
export const nextTier = (s) => s.cfg.renovation.tiers[s.tier + 1] || null;
export const slots = (s) => tierCfg(s).slots;
export const sellMult = (s) => tierCfg(s).sellMult;
export function canUnlock(s, d) {
  if (d.unlocked || d.idx >= slots(s)) return false;
  return d.idx === 0 || s.drinks[d.idx - 1].unlocked;
}
export const nextUnlock = (s) => s.drinks.find((d) => !d.unlocked) || null;

// ============================================================
// 數值公式
// ============================================================
export function milestoneMult(cfg, level) {
  let m = 1;
  for (const ms of cfg.milestones) if (level >= ms.level) m *= ms.mult;
  return m;
}
export function nextMilestone(cfg, level) {
  return cfg.milestones.find((m) => m.level > level) || null;
}
// 工作：每輪幾杯；飲料：對每杯售價的貢獻（元）
export function amountPerCycle(s, st, level = st.level) {
  const c = stationCfg(s, st);
  const base = st.kind === 'drink' ? c.price : c.base;
  // 線性成長 × 里程碑；價格是指數成長 → 越後面越要靠「上架新飲料、翻修」大跳
  return base * (1 + c.growth * (level - 1)) * milestoneMult(s.cfg, level);
}
export const drinkValue = amountPerCycle;
export function upgradeCost(s, st) {
  const c = stationCfg(s, st);
  return Math.round(c.cost * Math.pow(c.costGrowth, st.level - 1));
}
export function upgradeCostN(s, st, n) {
  const c = stationCfg(s, st);
  let sum = 0;
  for (let k = 0; k < n; k++) sum += Math.round(c.cost * Math.pow(c.costGrowth, st.level - 1 + k));
  return sum;
}
// 每杯售價（不含翻修倍率）
export function menuPrice(s, override = null) {
  return s.drinks.reduce((a, d) => a + (d.unlocked ? amountPerCycle(s, d, override?.d === d ? override.level : d.level) : 0), 0);
}
// 每杯實收 = 菜單價 × 翻修倍率 × 加倍時段
export function cupPrice(s) {
  return menuPrice(s) * sellMult(s) * (s.boostLeft > 0 ? s.cfg.boost.mult : 1);
}

// ============================================================
// 量表
// ============================================================
export function gaugeSpeed(s, st) {
  const g = s.cfg.gauge;
  return Math.min(g.maxSpeed, g.baseSpeed + g.speedPerLevel * (st.level - 1));
}
export const needlePos = (st) => tri(st.needle);
export const inZone = (s, st) => Math.abs(needlePos(st) - 0.5) <= s.cfg.gauge.zone / 2;

// ============================================================
// 開工 / 完工
// ============================================================
export function canStart(s, st) {
  if (st.busy) return false;
  if (st.id === 'order') return true;                  // 客人一直來
  if (st.id === 'prep') return s.order.buffer >= 0.999; // 要有單才能做
  return s.prep.buffer >= 0.999;                        // 要有做好的飲料才能出杯
}

function startCycle(s, st, perfect) {
  const cap = amountPerCycle(s, st) * (perfect ? s.cfg.gauge.perfectMult : 1);
  if (st.id === 'order') st.amount = cap;
  else {
    const src = st.id === 'prep' ? s.order : s.prep;
    const t = Math.min(src.buffer, cap);
    src.buffer -= t;
    st.amount = t;
  }
  st.busy = true; st.t = 0; st.perfect = perfect; st.idle = 0;
}

function finishCycle(s, st) {
  if (st.id === 'serve') sell(s, st.amount, 'serve', 1);
  else st.buffer += st.amount;
  st.amount = 0;
}

function sell(s, cups, id, mult) {
  if (cups <= 0) return;
  const v = cups * cupPrice(s) * mult;
  s.cash += v; s.earned += v;
  s.incomeLog.push([s.elapsed, v]);
  s.fx.push({ type: 'cash', id, v, cups });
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

// 外送：每趟送「出杯產能 × share」杯，每杯 × priceMult
export const deliveryCap = (s) => amountPerCycle(s, s.serve) * s.cfg.delivery.share;
function stepDelivery(s, dt) {
  if (!s.delivery) return;
  const d = s.deliv, c = s.cfg.delivery;
  if (d.busy) {
    d.t += dt;
    if (d.t >= c.duration) { d.busy = false; sell(s, d.amount, 'delivery', c.priceMult); s.stats.delivered += d.amount; d.amount = 0; }
  } else if (s.prep.buffer >= 0.999) {
    const t = Math.min(s.prep.buffer, deliveryCap(s));
    s.prep.buffer -= t; d.amount = t; d.busy = true; d.t = 0;
  }
}

// ============================================================
// 每幀更新
// ============================================================
export function step(s, dt) {
  if (s.paused || s.over) return;
  for (const st of tasks(s)) st.needle += dt * gaugeSpeed(s, st);
  if (!s.started || s.timeUp) return;

  s.elapsed += dt;
  s.timeLeft = Math.max(0, s.timeLeft - dt);
  if (s.boostLeft > 0) s.boostLeft = Math.max(0, s.boostLeft - dt);

  for (const st of tasks(s)) {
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
  stepDelivery(s, dt);
  if (s.timeLeft <= 0) s.timeUp = true;
}

// ============================================================
// 玩家動作
// ============================================================
export function tap(s, st, forcePerfect) {
  if (s.over || s.paused || s.timeUp) return { ok: false };
  if (!canStart(s, st)) return { ok: false, reason: st.busy ? 'busy' : 'empty' };
  s.started = true;
  const perfect = forcePerfect ?? inZone(s, st);
  s.stats.taps++; if (perfect) s.stats.perfects++;
  startCycle(s, st, perfect);
  s.fx.push({ type: perfect ? 'perfect' : 'good', id: st.id });
  return { ok: true, perfect };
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
  if (st.kind !== 'task') return false;
  const c = stationCfg(s, st).managerCost;
  if (st.manager || s.cash < c) return false;
  s.cash -= c; st.manager = true; s.stats.managers++;
  s.fx.push({ type: 'hire', id: st.id });
  return true;
}

export function unlock(s, d) {
  const c = stationCfg(s, d).unlockCost;
  if (!canUnlock(s, d) || s.cash < c) return false;
  s.cash -= c; d.unlocked = true; s.stats.unlocks++;
  s.fx.push({ type: 'unlock', id: d.id });
  return true;
}

export function buyDelivery(s) {
  if (s.delivery || s.cash < s.cfg.delivery.cost) return false;
  s.cash -= s.cfg.delivery.cost; s.delivery = true;
  s.fx.push({ type: 'delivery', id: 'delivery' });
  return true;
}

export function renovate(s) {
  const t = nextTier(s);
  if (!t || s.cash < t.cost) return false;
  s.cash -= t.cost; s.tier++; s.stats.renovations++;
  s.fx.push({ type: 'renovate', id: 'shop', tier: s.tier });
  return true;
}

// 下一個大目標（結算畫面、提示用）
export function nextGoal(s) {
  const goals = [];
  if (!s.delivery) goals.push({ type: 'delivery', name: s.cfg.delivery.name, cost: s.cfg.delivery.cost });
  const d = nextUnlock(s);
  if (d && d.idx < slots(s)) goals.push({ type: 'unlock', name: stationCfg(s, d).name, cost: stationCfg(s, d).unlockCost });
  const t = nextTier(s);
  if (t) goals.push({ type: 'renovate', name: t.name, cost: t.cost });
  if (!goals.length) return { type: 'branch', name: s.cfg.renovation.branchTeaser, cost: 0 };
  return goals.sort((x, y) => x.cost - y.cost)[0];
}

// ============================================================
// 產能（×1 理論值，杯/秒）與瓶頸
// ============================================================
export function throughput(s, managedOnly = false) {
  const rate = (st) => (managedOnly && !st.manager ? 0 : amountPerCycle(s, st) / stationCfg(s, st).duration);
  const order = rate(s.order), prep = rate(s.prep);
  const deliv = s.delivery ? deliveryCap(s) / s.cfg.delivery.duration : 0;   // 機車不用店長
  const serve = rate(s.serve);
  const sellRate = serve + deliv;
  const min = Math.min(order, prep, sellRate);
  const bottleneck = min === order ? 'order' : min === prep ? 'prep' : 'serve';
  return { order, prep, serve, deliv, sellRate, min, bottleneck };
}

// 升級建議：每花 1 元，每秒收入多多少（給模擬器與「最划算」標籤用）
export function upgradeValue(s, st) {
  if (!st.unlocked) return 0;
  const tp = throughput(s);
  const cost = upgradeCost(s, st);
  if (st.kind === 'drink') return ((amountPerCycle(s, st, st.level + 1) - amountPerCycle(s, st)) * tp.min) / cost;
  // 工作：在瓶頸（或差 10% 內）才算，價值 = 自己多出的產能 × 每杯價（同時有兩站一樣慢時也不會卡住）
  const own = st.id === 'serve' ? tp.sellRate : tp[st.id];
  if (own > tp.min * 1.1) return 0;
  const dur = stationCfg(s, st).duration;
  const gain = (amountPerCycle(s, st, st.level + 1) - amountPerCycle(s, st)) / dur;
  return (gain * menuPrice(s)) / cost;
}
export function bestDrink(s) {
  return s.drinks.filter((d) => d.unlocked).sort((a, b) => upgradeValue(s, b) - upgradeValue(s, a))[0];
}

// ============================================================
// 星等 / 結算 / 夜班
// ============================================================
export const starsFor = (s, earned = s.earned) => s.targets.filter((t) => earned >= t).length;
export function starBonus(s) {
  const n = starsFor(s);
  return n ? Math.round(s.earned * s.cfg.day.starBonus[n - 1]) : 0;
}

// 夜班：三個工作都有店長才會賺；收益 = 最慢一段 × 每杯售價 × 夜班秒數
export function nightRate(s) { return throughput(s, true).min * menuPrice(s) * sellMult(s); }
export function nightIncome(s) { return Math.round(nightRate(s) * s.cfg.night.seconds); }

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
