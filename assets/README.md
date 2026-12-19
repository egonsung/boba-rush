# assets/

把生成好的素材用**固定檔名**放進來，遊戲會自動載入；缺的檔案會顯示佔位圖，所以可以一張一張補。
Prompt 與完整清單見 `docs/art-prompts.md`。

| 類別 | 檔名 | 怎麼來 |
|---|---|---|
| 店面圖層 | `shop_room.jpg`（空房間）、`shop_counter / bar / toppings / board / plant_a..c / stool / basket / scooter.webp` | 你拆好的素材 → `tools/shop_layers.py`（位置自動從原圖比對） |
| 翻修 | `shop_<件>_t2..4.webp`、`shop_room_t2..4.jpg` | prompt R2–R4 → `tools/shop_layers.py tier` / `room` |
| 店裡員工動作圖 | `char_cashier_idle / order.webp`、`char_barista_idle / ready / shake1 / shake2.webp`、`char_server_idle / serve.webp`（出杯，還沒做） | 你生成的姿勢 → `python3 tools/staff_frames.py 角色 姿勢=圖 ...`（去雜點、同一裁切框、腳對齊） |
| 客人（10 位 × 2 姿勢） | `char_cust1..10_wait / drink.webp` | 你生成的姿勢 → `python3 tools/staff_frames.py cust<n> wait=圖 drink=圖`，再到 `js/scene.js` 的 `CAST.customers` 加一行（寬高比 + 工具印出的身高） |
| 菜單卡（只有飲料） | `drink_1..6.webp` | 你生成的 6 杯 → `python3 tools/drink_art.py 1=圖 2=圖 ... 6=圖`（去雜點、杯子同寬、底部對齊、同一個畫布大小） |
| 圖示 | `icon_manager.png` | 透明背景 1:1 |
| 主視覺 | `key_title.jpg`（開始畫面，由圖層自動合成）、`key_branch.png`（分店預告）、`app_icon.png` | |

店面 = 空房間 + 一件件家具圖層，前後順序依物件底部的高度自動排（客人在櫃台後、店員在櫃台前）。
翻修時只換某幾件：有 `shop_counter_t3.webp` 就用，沒有就往下一級找，最後用基本的 `shop_counter.webp`。
新增一件家具：`python3 tools/shop_layers.py add 原圖.jpg 新素材.png 名稱`（需要 `pip install opencv-python-headless`），會自動找位置、縮放、重新合成開始畫面。
外送機車：買了外送才出現，送貨時會開出去再回來。

文字：大招牌不在素材裡（已經沒有了）；ORDER 黑板與 MENU 立牌上還有這兩個通用英文字，沒有品牌名，風險低。
放完圖跑一次 `python3 tools/assets.py shrink`，把太大的圖縮小（手機載入比較快）。

員工 = 店長：請了那個工作的店長，店員才出現在店裡（跳出來）。沒請之前櫃台是空的，玩家自己做。
員工姿勢（遊戲自動切換）：
- 阿珠姨（接單）：接單中 → 寫單（order）；沒事 → 待機（idle）。`char_cashier_serve.webp` 留著沒用（遞飲料改給出杯店員）
- 出杯店員：剛賣出 / 出杯中 → 遞飲料（serve）；沒事 → 待機。圖還沒做之前，請了出杯店長也不會出現任何人（不用佔位圖）
- 小葵：製作中 → 搖（shake1 / shake2 每 0.14 秒輪流）；有單可做 → 舉起雪克杯（ready）；沒事 → 叉腰（idle）
- 客人：排隊時用 wait；排最前面的客人被出杯時換成 drink，跳一下往左（入口）走出去，後面的往前補。10 位洗牌輪流，不會連續同一位。
  身高照原圖比例（1700px = 標準身高），所以柴犬、小朋友、阿嬤會比較矮。
