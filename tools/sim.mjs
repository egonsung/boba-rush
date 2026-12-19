// ============================================================
// tools/sim.mjs — 數值模擬：每種玩家模型連續玩 N 天（存檔延續），看每天營收與星等
// Usage: node tools/sim.mjs [runs] [days] ['{JSON config override}']   ONLY=good,great 只跑指定模型
// unlocks 欄：s2 = 開了第 3 個備料站（index 2），R1 = 翻修到第 1 級
// ============================================================
import { CONFIG } from '../js/config.js';
import * as L from '../js/logic.js';

const PROFILES = {
  // p: Perfect 機率；gap: 兩次操作間隔；react: 注意到閒置站點的反應時間；rush: 爆單點中數；nightAd: 看夜班廣告
  first:  { p: 0.30, gap: 0.9, react: 1.2, rush: 4,  mgrAfter: 30, boost: true, nightAd: false },
  casual: { p: 0.45, gap: 0.6, react: 0.7, rush: 6,  mgrAfter: 20, boost: true, nightAd: true },
  good:   { p: 0.65, gap: 0.4, react: 0.4, rush: 8,  mgrAfter: 15, boost: true, nightAd: true },
  great:  { p: 0.85, gap: 0.3, react: 0.25, rush: 10, mgrAfter: 10, boost: true, nightAd: true },
  idle:   { p: 0.30, gap: 2.5, react: 2.0, rush: 3,  mgrAfter: 0,  boost: true, nightAd: true },
};

function act(s, P, log) {
  const next = L.nextUnlock(s);
  if (next && L.canUnlock(s, next) && s.cash >= L.stationCfg(s, next).unlockCost) { L.unlock(s, next); log.push(`${s.elapsed | 0}s unlock ${next.idx}`); return true; }
  if (!s.delivery && s.cash >= s.cfg.delivery.cost && (s.day > 1 || s.elapsed > 40)) { L.buyDelivery(s); log.push(`${s.elapsed | 0}s deliv D`); return true; }
  const nt = L.nextTier(s);
  if (nt && s.cash >= nt.cost) { L.renovate(s); log.push(`${s.elapsed | 0}s reno ${s.tier}`); return true; }
  if (s.elapsed >= P.mgrAfter || s.day > 1) {
    for (const st of L.tasks(s)) {
      if (st.manager) continue;
      if (s.cash >= L.stationCfg(s, st).managerCost) { L.hire(s, st); log.push(`${s.elapsed | 0}s hire ${st.id}`); return true; }
    }
  }
  // 升級：工作瓶頸 vs 最划算的飲料，選每元收益高的
  const opts = [...L.tasks(s), ...s.drinks.filter((d) => d.unlocked)]
    .map((st) => ({ st, v: L.upgradeValue(s, st) })).sort((x, y) => y.v - x.v);
  const target = opts[0].st;
  const goal = L.nextGoal(s);
  const saving = goal.type !== 'branch' && s.cash > goal.cost * 0.6;
  if (!saving && s.cash >= L.upgradeCost(s, target)) { L.upgrade(s, target); return true; }

  for (const st of [s.serve, s.prep, s.order]) {
    if (L.canStart(s, st) && st.idle >= P.react && !(st.manager && st.idle >= s.cfg.manager.delay)) {
      L.tap(s, st, Math.random() < P.p);
      return true;
    }
  }
  return false;
}

function playDay(save, P) {
  const s = L.createDay(save);
  s.started = true;
  const dt = 1 / 30; let nextAct = 0; const log = [];
  while (!s.timeUp) {
    L.step(s, dt);
    const ri = L.dueRush(s);
    if (ri !== null) L.completeRush(s, ri, P.rush);
    if (P.boost && L.canBoost(s)) L.applyBoost(s);
    if (s.elapsed >= nextAct) nextAct = s.elapsed + (act(s, P, log) ? P.gap : 0.05);
    if (s.timeUp && L.rescueOffer(s) !== null) { L.applyRescue(s); log.push('rescue'); }
  }
  const earned = s.earned, targets = s.targets;
  const r = L.settleDay(s, save, P.nightAd);
  return { earned, targets, ...r, log,
    levels: [...L.tasks(s).map((x) => `${x.id}:${x.level}${x.manager ? 'M' : ''}`), ...s.drinks.filter((d) => d.unlocked).map((d) => `d${d.idx}:${d.level}`), s.delivery ? 'D' : ''].join(' ') };
}

const N = +process.argv[2] || 100;
const DAYS = +process.argv[3] || 7;
// 第 4 個參數：JSON 覆寫設定，例如 '{"night":{"seconds":30}}'（陣列整個取代）
const merge = (a, b) => { for (const k in b) (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) ? merge(a[k], b[k]) : (a[k] = b[k]); };
if (process.argv[4]) merge(CONFIG, JSON.parse(process.argv[4]));
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
const pct = (a, q) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))];
const calib = {};   // CALIB=1：依玩家模型的營收分佈建議每天的星等門檻
for (const [name, P] of Object.entries(PROFILES)) {
  if (ONLY && !ONLY.includes(name)) continue;
  const perDay = Array.from({ length: DAYS }, () => ({ e: [], st: [], n: [] }));
  let sample;
  for (let r = 0; r < N; r++) {
    const save = L.newSave();
    for (let d = 0; d < DAYS; d++) {
      const res = playDay(save, P);
      perDay[d].e.push(res.earned); ((calib[name] ||= [])[d] ||= []).push(res.earned); perDay[d].st.push(res.stars); perDay[d].n.push(res.night);
      if (r === 0) (sample ||= []).push(res);
    }
  }
  console.log(`\n[${name}]`);
  perDay.forEach((d, i) => {
    const t = L.dayTargets(CONFIG, i + 1);
    const dist = [0, 1, 2, 3].map((k) => (d.st.filter((x) => x === k).length / N * 100) | 0).join('/');
    console.log(`  day${i + 1} earned p50 ${String(Math.round(med(d.e))).padStart(9)}  night ${String(Math.round(med(d.n))).padStart(8)}  targets ${t.join('/')}  stars% 0/1/2/3 ${dist}`);
  });
  console.log('  unlocks by day:', sample.map((d, i) => `d${i + 1}:` + d.log.filter((x) => x.includes('unlock') || x.includes('reno') || x.includes('deliv')).map((x) => x.split(' ').slice(1).join('').replace('unlock', 's').replace('reno', 'R').replace('deliv', '')).join('+')).join(' '));
  console.log('  sample final:', sample[DAYS - 1].levels);
}

// 建議門檻：1★ = 第一次玩的 p25、2★ = 休閒的 p50、3★ = 熟練的 p70（取 2 位有效數字）
if (process.env.CALIB && calib.first && calib.casual && calib.good) {
  const r2 = (v) => { const k = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / k) * k; };
  console.log('\nsuggested day.targets.table:');
  for (let d = 0; d < DAYS; d++) {
    console.log(`  [${[pct(calib.first[d], 0.25), pct(calib.casual[d], 0.5), pct(calib.good[d], 0.7)].map(r2).join(', ')}],`);
  }
}
