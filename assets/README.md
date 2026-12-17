# assets/

把生成好的素材用**固定檔名**放進來，遊戲會自動載入；缺的檔案會顯示佔位圖，所以可以一張一張補。
Prompt 與完整清單見 `docs/art-prompts.md`。

| 類別 | 檔名 | 怎麼來 |
|---|---|---|
| 背景（每個翻修等級 3 張） | `bg_store_t1..4.png`、`bg_prep_t1..4.png`、`bg_stations_t1..4.png` | `python3 tools/assets.py slice master_tierN.png N` |
| 員工 | `char_cashier.png`、`char_barista.png`、`char_st1..6.png` | 透明背景 1:1 |
| 客人 | `char_cust1..6.png` | 透明背景 1:1 |
| 備料站道具 | `prop_st1..6.png`、`prop_tray.png`、`prop_sealer.png`、`prop_cups.png` | 透明背景 1:1 |
| 圖示 | `icon_manager.png` | 透明背景 1:1 |
| 主視覺 | `key_title.png`（開始畫面）、`key_branch.png`（分店預告）、`app_icon.png` | |

缺某個翻修等級的背景時，遊戲會往下一級找（例如沒有 `bg_store_t3.png` 就用 `t2`）。
放完圖跑一次 `python3 tools/assets.py shrink`，把太大的圖縮小（手機載入比較快）。
