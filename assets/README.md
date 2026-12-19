# assets/

把生成好的素材用**固定檔名**放進來，遊戲會自動載入；缺的檔案會顯示佔位圖，所以可以一張一張補。
Prompt 與完整清單見 `docs/art-prompts.md`。

| 類別 | 檔名 | 怎麼來 |
|---|---|---|
| 店面圖層 | `shop_room.jpg`（空房間）、`shop_counter / bar / toppings / board / plant_a..c / stool / basket / scooter.webp` | 你拆好的素材 → `tools/shop_layers.py`（位置自動從原圖比對） |
| 翻修 | `shop_<件>_t2..4.webp`、`shop_room_t2..4.jpg` | prompt R2–R4 → `tools/shop_layers.py tier` / `room` |
| 員工 | `char_cashier.png`、`char_barista.png`（站在店面圖裡）、`char_st1..6.png`（菜單卡） | 透明背景 1:1 |
| 客人 | `char_cust1..6.png` | 透明背景 1:1 |
| 飲料卡道具 | `prop_st1..6.png` | 透明背景 1:1 |
| 圖示 | `icon_manager.png` | 透明背景 1:1 |
| 主視覺 | `key_title.jpg`（開始畫面，由圖層自動合成）、`key_branch.png`（分店預告）、`app_icon.png` | |

店面 = 空房間 + 一件件家具圖層，前後順序依物件底部的高度自動排（客人在櫃台後、店員在櫃台前）。
翻修時只換某幾件：有 `shop_counter_t3.webp` 就用，沒有就往下一級找，最後用基本的 `shop_counter.webp`。
新增一件家具：`python3 tools/shop_layers.py add 原圖.jpg 新素材.png 名稱`（需要 `pip install opencv-python-headless`），會自動找位置、縮放、重新合成開始畫面。
外送機車：買了外送才出現，送貨時會開出去再回來。

文字：大招牌不在素材裡（已經沒有了）；ORDER 黑板與 MENU 立牌上還有這兩個通用英文字，沒有品牌名，風險低。
放完圖跑一次 `python3 tools/assets.py shrink`，把太大的圖縮小（手機載入比較快）。
