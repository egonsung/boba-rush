# 珍奶快手 Boba Rush

3 分鐘一局的手搖飲放置經營遊戲。借鑑《Idle Miner Tycoon》的「三段生產鏈 + 瓶頸升級」進度系統，
改動是：**每一站都要玩家看準時機點下去（點中綠區產量 ×2），店長自動化只有 ×1**，外加每局兩次「網紅團購單」點珍珠小遊戲。

- 純 HTML5 + JavaScript（ES Modules），無框架、無建置步驟、無外部素材
- 直式手機優先（iOS Safari / Android Chrome）
- 圖示自繪 SVG、音效以 Web Audio 即時合成 → 沒有任何第三方素材授權問題

## 在本機跑起來

ES Modules 不能用 `file://` 直接開，需要一個本機伺服器（擇一）：

```bash
python3 -m http.server 8080
```

```bash
npx serve .
```

然後打開 http://localhost:8080 。手機同網路可用電腦 IP 開啟（例如 http://192.168.1.20:8080）。

### 測試用網址參數

| 參數 | 作用 |
|---|---|
| `?speed=4` | 遊戲速度 ×4（快速測完一局） |
| `?tutorial` | 強制顯示新手引導（預設只有第一次玩會出現） |
| `?debug=1` | 在 console 印出埋點事件，並開放 `window.__game` 供測試 |

### 數值模擬

```bash
node tools/sim.mjs 300
```

用 5 種玩家模型（第一次玩 / 休閒 / 熟練 / 高手 / 幾乎不點）各跑 300 局，輸出營收分佈、星等比例、解鎖時間點。改完 `config.js` 先跑這個再實機玩。

## 檔案地圖（要改什麼去哪裡）

| 想改的東西 | 檔案 | 位置 |
|---|---|---|
| 一局秒數、三星門檻 | `js/config.js` | `round` |
| 綠區寬度、指針速度（手感難度） | `js/config.js` | `gauge` |
| 茶園/吧台/外送 產量與升級價格（難度曲線） | `js/config.js` | `gardens` / `brew` / `deliver` |
| 店長接手延遲 | `js/config.js` | `manager.delay` |
| 獎勵影片：收入加倍的倍率、秒數、出現時機 | `js/config.js` | `boost` |
| 獎勵影片：時間到延長秒數、觸發條件 | `js/config.js` | `rescue` |
| 插頁廣告頻率 | `js/config.js` | `interstitial` |
| 爆單小遊戲時間點、獎勵 | `js/config.js` | `rush` |
| 遊戲規則（生產、搬運、計分） | `js/logic.js` | 純邏輯、不碰畫面 |
| 畫面、引導、廣告流程 | `js/main.js` | |
| 模擬廣告畫面 | `js/ads.js` | |
| 數據埋點 | `js/track.js` | 正式版換成 Firebase/GameAnalytics |
| 視覺 | `css/style.css`、`js/icons.js` | |

## 廣告點（模擬）

| 類型 | 時機 | 玩家拿到什麼 |
|---|---|---|
| 獎勵影片 | 開局 45 秒後，頂部出現按鈕（每局 1 次，玩家自己決定要不要看） | 收入 ×2，持續 30 秒 |
| 獎勵影片 | 時間到、且距離下一顆星 15% 以內（每局 1 次） | 延長 20 秒 |
| 插頁廣告 | 按「再玩一次」後、下一局開始前（第一局前永遠不出現） | 無 |

## 授權

程式碼與所有素材皆為本專案原創（AI 協作產出）。
