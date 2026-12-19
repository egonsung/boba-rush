# assets/

把生成好的素材用**固定檔名**放進來，遊戲會自動載入；缺的檔案會顯示佔位圖，所以可以一張一張補。
Prompt 與完整清單見 `docs/art-prompts.md`。

| 類別 | 檔名 | 怎麼來 |
|---|---|---|
| 店面 | `bg_shop_t1..4.png`（900×840，每個翻修等級一張） | prompt SH1、R2–R4（9:16）→ `python3 tools/assets.py shop 圖.png 等級` 裁切 |
| 員工 | `char_cashier.png`、`char_barista.png`（站在店面圖裡）、`char_st1..6.png`（菜單卡） | 透明背景 1:1 |
| 客人 | `char_cust1..6.png` | 透明背景 1:1 |
| 飲料卡道具 | `prop_st1..6.png` | 透明背景 1:1 |
| 圖示 | `icon_manager.png` | 透明背景 1:1 |
| 主視覺 | `key_title.png`（開始畫面 = SH1 整張）、`key_branch.png`（分店預告）、`app_icon.png` | |

缺某個翻修等級的店面圖時，遊戲會往下一級找（例如沒有 `bg_shop_t3.png` 就用 `t2`）。
遊戲把按鈕放在店面圖上的固定位置（`js/scene.js` 的 `SPOTS`），所以翻修圖一定要是前一張的「編輯」，構圖不能動。

**注意：** 現在的 `bg_shop_t1.png` 是第一張生圖直接裁切的，招牌、ORDER 黑板、MENU 上**有文字**。內部測試可以用，公開前要換成 SH1（去字版）。
放完圖跑一次 `python3 tools/assets.py shrink`，把太大的圖縮小（手機載入比較快）。
