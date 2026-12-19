// ============================================================
// config.js — 所有可調數值都在這裡（難度、價格、廣告獎勵、計時）
// All tunable numbers live here. Change a value, reload, done.
// ============================================================

export const CONFIG = {
  // ---- 營業日 Day（一局）------------------------------------
  day: {
    duration: 90,           // 一天幾秒（第一次點擊才開始倒數）。v0.5：120 → 90，一局錄影才能在 2 分鐘內
    // 每天的 1/2/3 星門檻（以「當天營收」計）。來源：tools/sim.mjs 7 天模擬
    // 1★ = 第一次玩的 p25、2★ = 休閒 p50、3★ = 熟練 p70。表格之後每天 ×growth
    targets: {
      table: [                       // v0.5（一天 90 秒）：CALIB=1 node tools/sim.mjs 200 8 建議值
        [920, 1500, 2500],             // 第 1 天
        [1900, 18000, 33000],          // 第 2 天
        [11000, 72000, 180000],        // 第 3 天
        [41000, 260000, 430000],       // 第 4 天
        [77000, 460000, 910000],       // 第 5 天
        [180000, 830000, 1900000],     // 第 6 天
        [260000, 1600000, 2700000],    // 第 7 天
        [360000, 2400000, 3900000],    // 第 8 天
      ],
      growth: 1.4,
    },
    starBonus: [0.1, 0.2, 0.3], // 拿到 1/2/3 星 → 額外獎金 = 當天營收 × 這個比例
    rushAt: [45],           // 第幾秒觸發爆單（每天，一天的正中間）
  },

  // ---- 夜班 Night shift（放置收益）---------------------------
  night: {
    seconds: 25,            // 打烊後店長顧店幾秒（三個工作都有店長才會賺）
    offlineCapHours: 8,     // 離開遊戲後的離線收益上限
    offlineMinSeconds: 60,  // 離開超過幾秒才算離線收益
  },

  // ---- 時機量表 Timing gauge（改動：手感勝過放置）-----------
  gauge: {
    zone: 0.26,             // 綠區寬度（0~1）。越小越難
    baseSpeed: 0.55,        // 指針速度（來回次數/秒）Lv1
    speedPerLevel: 0.02,    // 每升一級加快
    maxSpeed: 1.3,
    perfectMult: 2,         // 點中綠區 = 這一輪 ×2
  },

  // ---- 店長 Manager（自動化，但只有 ×1）---------------------
  manager: {
    delay: 1.2,             // 站點空閒多久後店長接手（玩家有這段時間搶 Perfect）
  },

  // ---- 升級里程碑：到這些等級時產量再 ×mult -----------------
  milestones: [
    { level: 10, mult: 1.5 },
    { level: 25, mult: 1.5 },
    { level: 50, mult: 2 },
  ],

  // ---- 三個工作（上方店面圖）：接單 → 製作 → 出杯（v0.4）--------
  // 單位是「杯」：base = Lv1 每輪幾杯；growth = 每級多 base 的幾成（線性）；cost/costGrowth = 升級價格（指數）
  // 點中綠區這一輪 ×2；店長只會 ×1
  tasks: {
    order: { name: '接單', base: 2, growth: 0.15, cost: 20, costGrowth: 1.45, duration: 2.0, managerCost: 60 },
    prep:  { name: '製作', base: 2, growth: 0.15, cost: 24, costGrowth: 1.45, duration: 2.4, managerCost: 90 },
    serve: { name: '出杯', base: 2, growth: 0.15, cost: 28, costGrowth: 1.45, duration: 2.6, managerCost: 120 },
  },

  // ---- 外送：一次買斷的升級。機車自動把做好的飲料送出去（不用點），每杯多收外送費 ----
  delivery: { name: '外送', cost: 5000, share: 0.6, priceMult: 1.5, duration: 3.0 },
  //            share：每趟能送「出杯」產能的幾成；priceMult：外送每杯價格倍率

  // ---- 飲料菜單（下方 2×3 格）：升級卡，不生產 ------------------
  // 每杯售價 = 所有已上架飲料的價格加總（菜單越豐富、客單價越高）
  // price: Lv1 對每杯售價的貢獻；growth: 每級多幾成（線性）；unlockCost: 上架價格（要有翻修給的空位）
  // 飲料：由簡單到複雜、由便宜到貴（每一款賺前一款的 3 倍）
  drinks: [
    { name: '古早味紅茶', price: 10,   growth: 0.12, cost: 30,      costGrowth: 1.45, unlockCost: 0 },
    { name: '珍珠奶茶', price: 30,   growth: 0.12, cost: 300,     costGrowth: 1.45, unlockCost: 600 },
    { name: '紅茶拿鐵', price: 90,   growth: 0.12, cost: 3000,    costGrowth: 1.45, unlockCost: 30000 },
    { name: '黑糖珍珠鮮奶', price: 270,  growth: 0.12, cost: 30000,   costGrowth: 1.45, unlockCost: 400000 },
    { name: '芋泥波波鮮奶', price: 810,  growth: 0.12, cost: 300000,  costGrowth: 1.45, unlockCost: 5000000 },
    { name: '凍頂烏龍奶蓋', price: 2430, growth: 0.12, cost: 3000000, costGrowth: 1.45, unlockCost: 60000000 },
  ],

  // ---- 翻修 Renovation（中期目標：店面變大、售價變高、菜單多幾格）----
  // slots: 菜單能上架幾款飲料；sellMult: 售價倍率；cost: 翻修價格
  renovation: {
    tiers: [
      { name: '路邊攤', slots: 2, sellMult: 1,   cost: 0 },
      { name: '小店面', slots: 4, sellMult: 1.25, cost: 15000 },
      { name: '有座位', slots: 6, sellMult: 1.5,  cost: 2000000 },
      { name: '旗艦店', slots: 6, sellMult: 2,    cost: 30000000 },
    ],
    branchTeaser: '第二家分店：台中',   // 旗艦店之後：分店系統只做預告（設計文件裡的長期規劃）
  },

  // ---- 獎勵影片 1：收入加倍（白天）--------------------------
  boost: { mult: 2, seconds: 25, unlockAt: 22, maxPerDay: 1 },

  // ---- 獎勵影片 2：時間到差一點 → 延長 ----------------------
  rescue: { seconds: 15, within: 0.15, maxPerDay: 1 },

  // ---- 獎勵影片 3：夜班收益 ×2（原作最主要的廣告點）---------
  nightAd: { mult: 2 },

  // ---- 插頁廣告 ----------------------------------------------
  interstitial: { fromDay: 2, everyNDays: 1 }, // 第 2 天起，按「開店」後出現

  // ---- 爆單小遊戲 Rush order ---------------------------------
  rush: {
    enabled: true,
    duration: 5,            // 小遊戲秒數
    spawnEvery: 0.42,       // 珍珠冒出間隔
    lifetime: 0.95,         // 每顆珍珠停留秒數
    secondsPerHit: 1.5,     // 每點中一顆 = 目前「每秒收入」× 這個秒數
    minPerHit: 25,          // 每顆保底獎勵
  },

  // ---- 模擬廣告 ----------------------------------------------
  ad: { countdown: 5 },
};
