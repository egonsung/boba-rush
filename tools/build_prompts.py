#!/usr/bin/env python3
"""
tools/build_prompts.py — 產生 docs/art-prompts.md（給 Nano Banana 3 用）
風格、色票、避免事項只寫一次，每條 prompt 自動完整展開，可直接複製貼上。
改風格：改下面的常數 → python3 tools/build_prompts.py
"""
from pathlib import Path

# ---- 風格鎖（我定的風格；色票與 NEGATIVE 沿用，拿掉 "no noise texture"）----
STYLE = ("Style: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, "
         "storybook feel, cozy and gentle, Taiwanese tea-mountain and bubble-tea-shop theme.")
PALETTE = ("Palette: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, "
           "tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB.")
# Nano Banana 3 follows a short "avoid" sentence better than a long keyword list, so the same list is written as one sentence.
AVOID = ("Avoid: any text, letters, numbers, logos, brand names, watermarks or signatures; UI elements; photorealism; "
         "3D render look; glossy plastic; heavy gradients; mining imagery such as helmets, pickaxes, mine carts, ore or caves.")

REF_STYLE = "Use the attached style sheet (image 1) as the style reference: match its line wobble, pencil grain, colours and character proportions."
REF_POSE = "Use the attached character (image 1): keep exactly the same face, hair, outfit, colours, proportions and size. Change only the pose."
REF_SHOP = "Use the attached shop image (image 1) as the base."
SPRITE = ("Output a transparent PNG with only the character (or object), no background, no floor, no shadow except a very soft contact shadow; "
          "full body visible with a little empty margin on every side; centred in a square 1:1 frame.")

# ---- 角色名單（跟遊戲 js/scene.js 的 CAST 一樣）----
# file, 中文名, 職位, 描述, 動作與朝向
STAFF = [   # file, name, job, who, status
    ("char_cashier_*.webp", "阿珠姨", "接單 manager / owner",
     "a cheerful Taiwanese auntie in her 50s, short permed hair, round glasses, floral blouse under a pink apron", "done (yours)"),
    ("char_barista_*.webp", "小葵", "製作 manager / barista",
     "a university-student part-timer, high ponytail, green visor cap, green apron over a white T-shirt", "done (yours)"),
    ("char_server_*.webp", "（出杯店員）", "出杯 manager / hands drinks to customers",
     "your design (S3 below is only a suggestion)", "to make"),
]
# 出杯店員：建議而已，名字和長相由你決定
SERVER = ("a friendly young man in his 20s, short messy hair, cream T-shirt under a tea-brown apron, a pencil behind one ear, easy-going smile")
# 菜單卡：只畫飲料（由簡單到複雜、由便宜到貴）
DRINKS = [
    ("drink_1.png", "古早味紅茶", "a plain iced black tea, clear amber-red tea with ice cubes, no toppings"),
    ("drink_2.png", "珍珠奶茶", "a classic pearl milk tea: beige milk tea with a layer of glossy black tapioca pearls at the bottom"),
    ("drink_3.png", "紅茶拿鐵", "a black tea latte: a white fresh-milk layer on top slowly swirling into amber black tea below"),
    ("drink_4.png", "黑糖珍珠鮮奶", "brown-sugar pearl fresh milk: white milk with thick dark brown-sugar syrup streaks running down the inside of the cup, warm brown pearls at the bottom"),
    ("drink_5.png", "芋泥波波鮮奶", "taro paste mini-pearl milk: a thick lilac taro paste layer smeared up the inside of the cup, white milk, small black mini pearls"),
    ("drink_6.png", "凍頂烏龍奶蓋", "a Dongding oolong with cheese foam: golden oolong tea topped with a thick creamy white milk-foam cap, a sprinkle of tea leaves on top, the fanciest drink"),
]
CUP = ("All six drinks use the same cup: a clear plastic cup with a domed lid and a pink straw, same size and angle, "
       "so they look like one menu.")
# 翻修 = 換「某幾件」圖層（v0.4.1 起店面是圖層，不再整張重畫）。檔名 shop_<件>_t<等級>，遊戲自動找，缺的往下一級。
TIERS = [
    (2, "小店面 small shop", [
        ("room", "shop_room_t2.jpg", "the empty room",
         "fresh warm-white plaster walls with a thin wooden skirting, a glass display window on the left wall, a pink-and-cream fabric awning "
         "along the roof edge, warmer light on the floor"),
        ("counter", "shop_counter_t2.webp", "the order counter",
         "a polished honey-wood counter front with a pink trim line along the top edge, the same two registers and the same two stools"),
    ]),
    (3, "有座位 shop with seating", [
        ("room", "shop_room_t3.jpg", "the empty room",
         "string lights along the roof beam, a tiled pastel backsplash on the side walls, a framed picture of a tea mountain (no text) on the left wall"),
        ("bar", "shop_bar_t3.webp", "the drink bar",
         "a tiled pastel-green bar front with brass handles, the same blenders, urns, sink and shelf in the same places"),
    ]),
    (4, "旗艦店 flagship store", [
        ("room", "shop_room_t4.jpg", "the empty room",
         "rich honey-wood wall panelling, golden evening light, a velvet queue rope at the entrance, a big glowing teacup-shaped lantern hanging "
         "at the entrance (no text)"),
        ("counter", "shop_counter_t4.webp", "the order counter",
         "a premium dark-wood counter with brass details, the same two registers and stools, a small vase of flowers on top"),
    ]),
]


def p(*parts):
    return " ".join(x.strip() for x in parts if x) + f" {STYLE} {PALETTE} {AVOID}"


def block(title, files, prompt, note="", aspect=""):
    out = f"#### {title}\n**Save as:** {files}" + (f"　**Aspect:** {aspect}" if aspect else "") + "\n"
    if note:
        out += "\n" + note.strip() + "\n"
    out += "\n```\n" + prompt + "\n```\n\n"
    return out


# v0.4：上半部直接用你的 3/4 俯視店面圖（裁切後 900×840）。遊戲把「接單 / 製作 / 出杯 / 外送 / 翻修」按鈕
# 放在圖上固定的位置（js/scene.js 的 SPOTS），所以每一張翻修圖都必須是「同一張圖的編輯」，構圖不能動。
REF_SHOP = "Use the attached shop image (image 1) as the base."
KEEP_LAYOUT = ("Keep exactly the same camera angle, framing and layout: the tiled roof edge at the top, the entrance and floor in the upper part, "
               "the long order counter across the middle with two registers (left and right), the stools on the right, the drink bar along the bottom "
               "with blenders on the left, tea urns on the right and the sink in the bottom-right corner, the pink scooter at the top right. "
               "Every object stays in the same place and at the same size. No people, no animals, no text. Change nothing else.")
SHOP_SPRITE = ("Output a transparent PNG with only the character, no background, no floor, only a very soft contact shadow; full body visible with a "
               "little empty margin on every side; centred in a square 1:1 frame. Seen from slightly above, matching the high three-quarter camera "
               "of the shop image, so the character can stand inside that scene.")


def build():
    md = []
    md.append("""# Art Prompts — 手搖達人（Nano Banana 3）

> Generated by `tools/build_prompts.py`. To change the style, edit STYLE / PALETTE / AVOID in the script and run `python3 tools/build_prompts.py`.
> Every prompt is complete and copy-paste ready: the style lock is already inside each one.

## 0. How to use

### What the game screen is now (v0.4)
```
┌──────────────────────────────┐
│ HUD (game UI, not art)        │
├──────────────────────────────┤
│ FULL SCREEN  YOUR SHOP (layers)│  empty room + your parts (tools/shop_layers.py); on short
│   [接單] chip  ← entrance      │  screens the camera trims the roof first, then the bottom.
│        customers queue         │  The game puts buttons on fixed spots:
│   counter · [出杯]             │   接單 top-left · 出杯 right · 製作 bottom-middle
│   bar · [製作]                 │   外送 on the scooter · 翻修 top-right
│   staff appear only once hired │   (阿珠姨 = 接單, 小葵 = 製作, S3 = 出杯)
├── 飲料菜單 ▼ (strip) ─────────┤  ← bottom of the screen
│ SCROLL DOWN  drinks menu       │  2 × 3 upgrade cards (game UI); each card shows a
│  [古早味紅茶][珍珠奶茶][紅茶拿鐵] │  each card shows just the drink cup
│  [黑糖珍珠鮮奶][芋泥波波][凍頂烏龍]│
└──────────────────────────────┘
```

### Workflow: consistency comes from reference images
1. **Shop**: done. It's built from your separated parts as layers (`tools/shop_layers.py`), so there's no text sign.
2. **R2–R4 renovations**: *edits of single parts* (the room, the counter, the bar). Each keeps its size and position, so the buttons stay on their spots.
3. **Style reference**: attach one of your finished characters (e.g. 阿珠姨) as image 1. It replaces the old cast sheet, which is no longer needed.
4. **Characters and drinks**: one prompt per image. Staff are drawn slightly from above, so they fit inside the shop image.
5. One change per edit. If something drifts, say what to keep: "Keep everything else identical."

### Getting images into the game (done by the tool, not by hand)
```bash
python3 tools/shop_layers.py add original.jpg new_part.png name   # finds where a new part sits in your original, scales it, adds it as a layer
python3 tools/assets.py shrink                                     # characters/props → 512px, compressed
```
Needs Python + Pillow (`pip install pillow`). Or send me the images and I'll run it.

### Transparency (worth verifying)
Guides say Nano Banana 3 can output a transparent PNG directly. **Test it on one character first.** If you get a white or checkerboard background:
change the prompt to "plain solid white background", then use a background remover (remove.bg, Canva, Photoshop).

### Aspect ratios
| Asset | Ask for | Used in game as |
|---|---|---|
| Renovation parts R2–R4 | same size as the part being edited | swapped in place of that layer |
| Characters, props, icons | 1:1 | 512×512 or smaller |
| Branch teaser (K2) | 16:9 | banner in the renovation pop-up |

### Text
No text in any image. The game draws all text, and signs stay blank or show a teacup doodle.
This also avoids looking like any real tea brand (a red line in the brief).
The big sign is gone (it's not one of the parts). The ORDER board and the MENU stand still show those generic words: low risk, no brand name.

## Cast（員工）

| File | Name | Job | Who |
|---|---|---|---|
""")
    for f, name, job, desc, status in STAFF:
        md.append(f"| `{f}` | {name} | {job} | {desc} · **{status}** |\n")
    md.append("""
Staff appear in the shop **only after you hire that task's manager**. Customers: done (10 × 2 poses, yours).
**Later (not in this build):** flyer mascots (living tapioca-pearl / tea-leaf sprites) for a 「發傳單」 event.

---

## P0 — needed first (the game looks finished with just these)

""")
    md.append("### Shop (done: your separated parts)\n\nThe shop is now built from your parts (empty room + counter, bar, toppings, plants, board, stool, basket, scooter) by `tools/shop_layers.py`. "
              "That removed the text sign, so **SH1 is no longer needed.** The start screen (`key_title.jpg`) is baked from the same layers.\n\n")
    md.append("### S3 出杯 staff (transparent, 2 poses)\n\nStands at the right register and appears when the 出杯 manager is hired. "
              "Make **idle** first, then **serve** as an edit of idle so the character stays identical. Then:\n"
              "`python3 tools/staff_frames.py server idle=a.png serve=b.png` and tell me the aspect it prints.\n\n")
    md.append(block("S3a 出杯 staff — idle", "`char_server_idle`", p(
        REF_STYLE.replace("style sheet (image 1)", "character 阿珠姨 (image 1)"),
        f"A new shop staff member for the same game, the one who hands drinks to customers: {SERVER}. "
        "Pose: standing relaxed, front three-quarter view, hands loosely together, friendly smile.", SHOP_SPRITE),
        aspect="9:16 (like your other staff images)", note="Suggestion only: change the description to your own design."))
    md.append(block("S3b 出杯 staff — serve", "`char_server_serve`", p(
        REF_POSE, "Pose: leaning slightly forward, holding a bubble tea cup out towards the viewer with both hands, big smile.", SHOP_SPRITE),
        aspect="same as S3a", note="Attach S3a as image 1."))

    md.append("### Drink cards: done (yours)\n\n6 drinks, cut by `python3 tools/drink_art.py 1=a.webp ... 6=f.webp` → `drink_<n>.webp` "
              "(same cup width, bottoms aligned). The prompts below are kept in case you want to redo one.\n\n" + CUP + " From simple and cheap (1) to fancy and expensive (6).\n\n")
    for i, (f, name, desc) in enumerate(DRINKS):
        md.append(block(f"D{i + 1} {name}", f"`{f}`", p(
            REF_STYLE.replace("style sheet (image 1)", "character 阿珠姨 (image 1)").replace(" and character proportions", ""),
            f"A single drink for a bubble tea shop menu: {desc}. {CUP} Front view, slightly from above, cute and appetising.",
            SPRITE.replace("character (or object)", "drink").replace("full body visible", "whole cup visible")),
            aspect="1:1", note="Attach D1 as image 2 for D2–D6 so every cup matches." if i else "Make this one first; it sets the cup for the rest."))

    md.append("## P1 — renovations (the mid-term goal you can see)\n\n")
    md.append("Each tier swaps **one or two parts**, not the whole shop. Attach the part being changed (the room or the cutout) as image 1. "
              "The edit must keep the **same size, outline and position**, because the game places it with the same coordinates. "
              "Save it with the file name shown; the game finds it automatically, and missing tiers fall back to the one below.\n\n")
    for n, label, parts in TIERS:
        for part, f, what, desc in parts:
            opaque = part == "room"
            keep = ("Keep exactly the same camera angle, wall lines, floor area and doorway; the room stays EMPTY (no furniture, no people, no text)."
                    if opaque else
                    "Keep exactly the same outline, size, angle and position of every object, and keep the transparent background. No people, no text.")
            md.append(block(f"R{n} {label} — {what}", f"`{f}`",
                p(REF_SHOP.replace("shop image", what), f"Renovate it for the next shop level: {desc}.", keep, "Change nothing else."),
                aspect="same size as the original part",
                note=(f"Attach your **full 9:16 empty room** (or the tier below it) as image 1. Then: `python3 tools/shop_layers.py room {f.replace('.jpg', '')}.jpg {n}`"
                      if opaque else
                      f"Attach the original **{part}** cutout (or the tier below it) as image 1. Then: `python3 tools/shop_layers.py tier your_file.png {part} {n}`")))

    md.append("### Customers (done: yours)\n\n10 customers × 2 poses (waiting / holding the drink), cut by "
              "`python3 tools/staff_frames.py cust<n> wait=a.webp drink=b.webp` → `char_cust<n>_wait.webp` / `_drink.webp`. "
              "Add more the same way, then add a line to `CAST.customers` in `js/scene.js` (aspect + the height the tool prints).\n\n")

    md.append("### Icons\n\n")
    md.append(block("I1 Manager badge", "`icon_manager.png`", p(
        REF_STYLE, "A round honey-gold badge with a tiny teacup and a small star in the middle, like a shop-manager pin, thick wobbly outline.",
        SPRITE.replace("character (or object)", "badge")), aspect="1:1"))

    md.append("## P2 — key art (teaser, app icon)\n\n")
    md.append("K1 Start screen = `key_title.jpg`, baked automatically from the shop layers (full 9:16, no text sign). No separate prompt.\n\n")
    md.append(block("K2 Branch teaser — 第二家分店：台中", "`key_branch.png`", p(
        REF_STYLE,
        "A wide banner illustration: a brand-new bubble tea shop on a sunny Taichung street, still wrapped with a big pink ribbon and bow for its grand opening, "
        "confetti, the auntie 阿珠姨 and 小葵 (attached as images 1 and 2) peeking excitedly from the side. Celebratory but calm, no text."), aspect="16:9"))
    md.append(block("K3 App icon", "`app_icon.png`", p(
        REF_STYLE,
        "An app icon: the pearl milk tea cup from D2 (attached), big and centred with a happy little face on the cup, "
        "on a soft milk-tea beige rounded-square background, bold readable silhouette at small size."), aspect="1:1"))

    md.append("""## Later (design doc only, not built)
- **Flyer mascots** (living tapioca pearl / tea-leaf sprites) for a 「發傳單」 boost event. This reskins the ×2 rewarded ad.
- **Branch art sets:** each city gets its own storefront and signature drink (Taichung: pearl milk tea's hometown).

## Checklist
| Priority | Files | Count |
|---|---|---|
| Done | room + 9 shop parts + scooter (yours) → shop layers, start screen | 11 images |
| Done | 阿珠姨 3 poses + 小葵 4 poses (yours) → `tools/staff_frames.py` | 7 images |
| Done | drink_1–6 (yours) → `tools/drink_art.py` | 6 images |
| P0 | S3 出杯 staff (2 poses) | 2 images |
| Done | 10 customers × 2 poses (yours) → `tools/staff_frames.py` | 20 images |
| P1 | R2–R4 parts (6 edits), icon_manager | 7 images |
| P2 | key_branch, app_icon | 2 images |
""")
    Path(__file__).resolve().parent.parent.joinpath("docs/art-prompts.md").write_text("".join(md), encoding="utf-8")
    print("wrote docs/art-prompts.md")


if __name__ == "__main__":
    build()
