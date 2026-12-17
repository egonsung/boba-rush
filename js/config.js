// ============================================================
// config.js — 所有可調數值都在這裡（難度、價格、廣告獎勵、計時）
// All tunable numbers live here. Change a value, reload, done.
// ============================================================

export const CONFIG = {
  // ---- 營業日 Day（一局）------------------------------------
  day: {
    duration: 120,          // 一天幾秒（第一次點擊才開始倒數）
    // 每天的 1/2/3 星門檻（以「當天營收」計）。來源：tools/sim.mjs 7 天模擬
    // 1★≈第一次玩的人、2★≈介於休閒與熟練、3★≈高手。表格之後每天 ×growth
    targets: {
      table: [
        [1200, 2500, 5000],          // 第 1 天
        [10000, 22000, 45000],       // 第 2 天
        [28000, 70000, 160000],      // 第 3 天
        [60000, 180000, 400000],     // 第 4 天
        [120000, 320000, 800000],    // 第 5 天
        [180000, 550000, 1200000],   // 第 6 天
        [260000, 800000, 1500000],   // 第 7 天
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
    speedPerFloor: 0.08,    // 越深的食材樓層指針越快（高級食材要更準）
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

  // ---- 生產鏈：食材（下）→ 吧台（中）→ 店面（上）-----------
  // base: Lv1 每輪產量/運量（以「元」計價）
  // growth: 每級產量倍率；cost/costGrowth: 升級價格曲線
  // 越往下的食材樓層越值錢（對應原作「越深越值錢」）
  ingredients: [
    { name: '紅茶',    base: 10,    growth: 1.13, cost: 8,      costGrowth: 1.33, duration: 2.0, unlockCost: 0,        managerCost: 80 },
    { name: '珍珠',    base: 50,    growth: 1.13, cost: 60,     costGrowth: 1.33, duration: 2.3, unlockCost: 300,      managerCost: 500 },
    { name: '鮮奶',    base: 250,   growth: 1.13, cost: 500,    costGrowth: 1.33, duration: 2.6, unlockCost: 6000,     managerCost: 5000 },
    { name: '黑糖',    base: 1250,  growth: 1.13, cost: 4000,   costGrowth: 1.33, duration: 2.9, unlockCost: 90000,    managerCost: 60000 },
    { name: '芋圓',    base: 6250,  growth: 1.13, cost: 30000,  costGrowth: 1.33, duration: 3.2, unlockCost: 1200000,  managerCost: 800000 },
    { name: '高山烏龍',  base: 31000, growth: 1.13, cost: 250000, costGrowth: 1.33, duration: 3.5, unlockCost: 15000000, managerCost: 10000000 },
  ],
  prep:  { name: '吧台', base: 24, growth: 1.15, cost: 12, costGrowth: 1.32, duration: 2.4, managerCost: 120 },
  store: { name: '店面', base: 24, growth: 1.15, cost: 12, costGrowth: 1.32, duration: 2.8, managerCost: 120 },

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
