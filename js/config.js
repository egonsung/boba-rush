// ============================================================
// config.js — 所有可調數值都在這裡（難度、價格、廣告獎勵、計時）
// All tunable numbers live here. Change a value, reload, done.
// ============================================================

export const CONFIG = {
  // ---- 一局 Round -------------------------------------------
  round: {
    duration: 180,          // 一局秒數（第一次點擊才開始倒數）
    startCash: 0,
    // 星等門檻：以「本局總營收」計算，不是手上現金（升級花錢不扣分）
    stars: [2500, 9000, 20000],
  },

  // ---- 時機量表 Timing gauge（改動 A：手感勝過放置）---------
  gauge: {
    zone: 0.26,             // 綠區寬度（0~1）。越小越難
    baseSpeed: 0.55,        // 指針速度（來回次數/秒）Lv1
    speedPerLevel: 0.035,   // 每升一級加快 → 越升級越難點中
    maxSpeed: 1.25,
    perfectMult: 2,         // 點中綠區 = 這一輪產量 ×2
  },

  // ---- 店長 Manager（自動化，但只有 ×1）---------------------
  manager: {
    delay: 1.2,             // 站點空閒多久後店長接手（玩家有這段時間搶 Perfect）
  },

  // ---- 升級里程碑：到這些等級時產量再 ×mult -----------------
  milestones: [
    { level: 10, mult: 2 },
    { level: 25, mult: 2 },
  ],

  // ---- 生產鏈 Production chain：茶園 → 吧台 → 外送 ----------
  // base: Lv1 每輪產量/運量（以「元」計價）
  // growth: 每級產量倍率；cost/costGrowth: 升級價格曲線
  gardens: [
    { name: '紅茶園',   base: 10,  growth: 1.14, cost: 8,    costGrowth: 1.30, duration: 2.0, unlockCost: 0,    managerCost: 80 },
    { name: '烏龍茶園', base: 60,  growth: 1.14, cost: 60,   costGrowth: 1.30, duration: 2.4, unlockCost: 200,  managerCost: 300 },
    { name: '高山茶園', base: 400, growth: 1.14, cost: 450,  costGrowth: 1.30, duration: 2.8, unlockCost: 2500, managerCost: 1800 },
  ],
  brew:    { name: '手搖吧台', base: 24, growth: 1.14, cost: 12, costGrowth: 1.30, duration: 2.4, managerCost: 120 },
  deliver: { name: '外送機車', base: 24, growth: 1.14, cost: 12, costGrowth: 1.30, duration: 2.8, managerCost: 120 },

  // ---- 獎勵影片 1：收入加倍 Rewarded boost ------------------
  boost: {
    mult: 2,                // 收入倍率
    seconds: 30,            // 持續秒數
    unlockAt: 45,           // 開局幾秒後才出現按鈕（先讓玩家懂「收入」是什麼）
    maxPerRound: 1,
  },

  // ---- 獎勵影片 2：時間到差一點 → 延長 Rescue ---------------
  rescue: {
    seconds: 20,
    within: 0.15,           // 距離下一顆星 15% 以內才出現
    maxPerRound: 1,
  },

  // ---- 插頁廣告 Interstitial --------------------------------
  interstitial: {
    everyNReplays: 1,       // 每按幾次「再玩一次」出現一次（第一局前永遠不出現）
  },

  // ---- 爆單事件（改動 B 簡化版）Rush order ------------------
  rush: {
    enabled: true,
    at: [70, 135],          // 開局第幾秒觸發（觸發時暫停計時）
    duration: 5,            // 小遊戲秒數
    spawnEvery: 0.42,       // 珍珠冒出間隔
    lifetime: 0.95,         // 每顆珍珠停留秒數
    secondsPerHit: 1.5,     // 每點中一顆 = 目前「每秒收入」× 這個秒數
    minPerHit: 25,          // 每顆保底獎勵
  },

  // ---- 模擬廣告 ----------------------------------------------
  ad: {
    countdown: 5,           // 幾秒後可關閉
  },
};
