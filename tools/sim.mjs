// ============================================================
// tools/sim.mjs — 數值模擬：用幾種玩家模型跑很多局，看收入分佈與節奏
// Usage: node tools/sim.mjs [runs]
// ============================================================
import { CONFIG } from '../js/config.js';
import * as L from '../js/logic.js';

const PROFILES = {
  // p: Perfect 機率；gap: 兩次操作間隔；react: 站點閒置多久才注意到；rush: 爆單點中數
  first:  { p: 0.30, gap: 0.9, react: 1.2, rush: 4,  mgrAfter: 30, boost: true },
  casual: { p: 0.45, gap: 0.6, react: 0.7, rush: 6,  mgrAfter: 20, boost: true },
  good:   { p: 0.65, gap: 0.4, react: 0.4, rush: 8,  mgrAfter: 15, boost: true },
  great:  { p: 0.85, gap: 0.3, react: 0.25, rush: 10, mgrAfter: 10, boost: true },
  idle:   { p: 0.30, gap: 2.5, react: 2.0, rush: 3,  mgrAfter: 0,  boost: true },
};

function act(s, P, log) {
  // 1) 花錢：解鎖 > 店長 > 升級瓶頸
  const next = s.gardens.find((g) => !g.unlocked);
  if (next && s.cash >= L.stationCfg(s, next).unlockCost) { L.unlock(s, next); log.push([s.elapsed, 'unlock ' + next.idx]); return true; }
  if (s.elapsed >= P.mgrAfter) {
    for (const st of L.stations(s)) {
      if (st.manager || (st.kind === 'garden' && !st.unlocked)) continue;
      if (s.cash >= L.stationCfg(s, st).managerCost) { L.hire(s, st); log.push([s.elapsed, 'hire ' + st.id]); return true; }
    }
  }
  const tp = L.throughput(s);
  let target;
  if (tp.bottleneck === 'garden') {
    // 茶園：選 每元帶來最多產量 的那塊
    target = s.gardens.filter((g) => g.unlocked)
      .map((g) => ({ g, v: (L.amountPerCycle(s, g, g.level + 1) - L.amountPerCycle(s, g)) / L.upgradeCost(s, g) }))
      .sort((a, b) => b.v - a.v)[0].g;
  } else target = s[tp.bottleneck];
  // 存錢解鎖下一塊茶園：如果快存到了就不升級
  const saving = next && s.cash > L.stationCfg(s, next).unlockCost * 0.6;
  if (!saving && s.cash >= L.upgradeCost(s, target)) { L.upgrade(s, target); return true; }

  // 2) 點站點（下游優先）
  const order = [s.deliver, s.brew, ...s.gardens.slice().reverse()];
  for (const st of order) {
    if (L.canStart(s, st) && st.idle >= P.react && !(st.manager && st.idle >= s.cfg.manager.delay)) {
      L.tap(s, st, Math.random() < P.p);
      return true;
    }
  }
  return false;
}

function run(P, cfg = CONFIG) {
  const s = L.createState(cfg);
  s.started = true;
  const dt = 1 / 30; let nextAct = 0; const log = [];
  const marks = {};
  while (!s.timeUp) {
    L.step(s, dt);
    const ri = L.dueRush(s);
    if (ri !== null) L.completeRush(s, ri, P.rush);
    if (P.boost && L.canBoost(s)) L.applyBoost(s);
    if (s.elapsed >= nextAct) nextAct = s.elapsed + (act(s, P, log) ? P.gap : 0.05);
    for (const t of [30, 60, 90, 120, 150]) if (!marks[t] && s.elapsed >= t) marks[t] = Math.round(s.earned);
    if (s.timeUp && L.rescueOffer(s) !== null) { L.applyRescue(s); log.push([s.elapsed, 'rescue']); }
  }
  return { earned: s.earned, stars: L.starsFor(s), log, marks, stats: s.stats,
    levels: L.stations(s).map((st) => `${st.id}:${st.unlocked === false ? '-' : st.level}${st.manager ? 'M' : ''}`).join(' ') };
}

const N = +process.argv[2] || 200;
const pct = (a, q) => a.slice().sort((x, y) => x - y)[Math.floor(q * (a.length - 1))];
console.log('stars thresholds', CONFIG.round.stars.join(' / '));
for (const [name, P] of Object.entries(PROFILES)) {
  const rs = Array.from({ length: N }, () => run(P));
  const e = rs.map((r) => r.earned);
  const st = [0, 1, 2, 3].map((k) => rs.filter((r) => r.stars === k).length / N * 100 | 0);
  const ex = rs[0];
  console.log(`\n[${name}] p10 ${pct(e, .1) | 0}  p50 ${pct(e, .5) | 0}  p90 ${pct(e, .9) | 0}  stars% 0/1/2/3 = ${st.join('/')}`);
  console.log('  earned@30/60/90/120/150s:', Object.values(ex.marks).join(' / '));
  console.log('  events:', ex.log.map(([t, a]) => `${t | 0}s ${a}`).join(', '));
  console.log('  final:', ex.levels, ' upgrades', ex.stats.upgrades, ' taps', ex.stats.taps);
}
