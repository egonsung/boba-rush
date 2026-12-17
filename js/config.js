// ============================================================
// config.js — 所有可調數值都在這裡（難度、價格、廣告獎勵、計時）
// All tunable numbers live here. Change a value, reload, done.
// ============================================================

export const CONFIG = {
  // ---- 營業日 Day（一局）------------------------------------
  day: {
    duration: 120,          // 一天幾秒（第一次點擊才開始倒數）
    // 每天的 1/2/3 星門檻（以「當天營收」計）。來源：tools/sim.mjs 7 天模擬
    // 1★ = 第一次玩的 p25、2★ = 休閒 p50、3★ = 熟練 p70。表格之後每天 ×growth
    targets: {
      table: [                       // v0.3：由 CALIB=1 node tools/sim.mjs 建議值微調
        [1200, 2200, 4500],          // 第 1 天
        [10000, 26000, 42000],       // 第 2 天
        [28000, 85000, 200000],      // 第 3 天
        [63000, 280000, 600000],     // 第 4 天
        [160000, 540000, 1250000],   // 第 5 天
        [260000, 950000, 2050000],   // 第 6 天
        [380000, 1350000, 2800000],  // 第 7 天
        [550000, 1700000, 3600000],  // 第 8 天
      ],
      growth: 1.4,
    },
    starBonus: [0.1, 0.2, 0.3], // 拿到 1/2/3 星 → 額外獎金 = 當天營收 × 這個比例
    rushAt: [60],           // 第幾秒觸發爆單（每天）
  },

  // ---- 夜班 Night shift（放置收益）---------------------------
  night: {
    seconds: 25,            // 打烊後店長顧店幾秒（只有「有店長」的站會動）
    offlineCapHours: 8,     // 離開遊戲後的離線收益上限
    offlineMinSeconds: 60,  // 離開超過幾秒才算離線收益
  },

  // ---- 時機量表 Timing gauge（改動：手感勝過放置）-----------
  gauge: {
    zone: 0.26,             // 綠區寬度（0~1）。越小越難
    baseSpeed: 0.55,        // 指針速度（來回次數/秒）Lv1
    speedPerLevel: 0.02,    // 每升一級加快
    speedPerStation: 0.08,  // 越高級的備料站指針越快（高級飲料要更準）
    maxSpeed: 1.3,
    perfectMult: 2,         // 點中綠區 = 這一輪 ×2
  },

  // ---- 店長 Manager（自動化，但只有 ×1）---------------------
  manager: {
    delay: 1.2,             // 站點空閒多久後店長接手（玩家有這段時間搶 Perfect）
  },

  // ---- 升級里程碑：到這些等級時產量再 ×mult -----------------
  milestones: [
    { level: 10, mult: 2 },
    { level: 25, mult: 2 },
    { level: 50, mult: 3 },
  ],

  // ---- 生產鏈：備料站（下）→ 吧台（中）→ 店面（上）---------
  // 每個備料站 = 菜單上的一款飲料，越後面越貴（對應原作「越深越值錢」）
  // base: Lv1 每輪產量（以「元」計價）；growth: 每級產量倍率；cost/costGrowth: 升級價格曲線
  // unlockCost: 開站價格（還要有翻修給的空位）
  ingredients: [
    { name: '紅茶', station: '紅茶桶', base: 10,    growth: 1.13, cost: 8,      costGrowth: 1.33, duration: 2.0, unlockCost: 0,        managerCost: 80 },
    { name: '珍奶', station: '珍珠鍋', base: 50,    growth: 1.13, cost: 60,     costGrowth: 1.33, duration: 2.3, unlockCost: 300,      managerCost: 500 },
    { name: '鮮奶茶', station: '鮮奶櫃', base: 250,   growth: 1.13, cost: 500,    costGrowth: 1.33, duration: 2.6, unlockCost: 6000,     managerCost: 5000 },
    { name: '黑糖', station: '黑糖鍋', base: 1250,  growth: 1.13, cost: 4000,   costGrowth: 1.33, duration: 2.9, unlockCost: 90000,    managerCost: 60000 },
    { name: '芋圓', station: '芋圓蒸籠', base: 6250,  growth: 1.13, cost: 30000,  costGrowth: 1.33, duration: 3.2, unlockCost: 1200000,  managerCost: 800000 },
    { name: '烏龍', station: '高山烏龍壺', base: 31000, growth: 1.13, cost: 250000, costGrowth: 1.33, duration: 3.5, unlockCost: 15000000, managerCost: 10000000 },
  ],
  prep:  { name: '吧台', base: 24, growth: 1.15, cost: 12, costGrowth: 1.32, duration: 2.4, managerCost: 120 },
  store: { name: '店面', base: 24, growth: 1.15, cost: 12, costGrowth: 1.32, duration: 2.8, managerCost: 120 },

  // ---- 翻修 Renovation（中期目標：店面變大、售價變高、多開備料位）----
  // slots: 可以開幾個備料站；sellMult: 賣出價格倍率；cost: 翻修價格
  renovation: {
    tiers: [
      { name: '路邊攤', slots: 2, sellMult: 1,   cost: 0 },
      { name: '小店面', slots: 4, sellMult: 1.25, cost: 10000 },
      { name: '有座位', slots: 6, sellMult: 1.5,  cost: 800000 },
      { name: '旗艦店', slots: 6, sellMult: 2,    cost: 8000000 },
    ],
    branchTeaser: '第二家分店：台中',   // 旗艦店之後：分店系統只做預告（設計文件裡的長期規劃）
  },

  // ---- 獎勵影片 1：收入加倍（白天）--------------------------
  boost: { mult: 2, seconds: 30, unlockAt: 30, maxPerDay: 1 },

  // ---- 獎勵影片 2：時間到差一點 → 延長 ----------------------
  rescue: { seconds: 20, within: 0.15, maxPerDay: 1 },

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
