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
REF_CAST = "Use the attached cast sheet (image 1) as the reference for this character: same face, outfit, colours and proportions."
REF_SHOP = "Use the attached shop image (image 1) as the base."
SPRITE = ("Output a transparent PNG with only the character (or object), no background, no floor, no shadow except a very soft contact shadow; "
          "full body visible with a little empty margin on every side; centred in a square 1:1 frame.")

# ---- 角色名單（跟遊戲 js/scene.js 的 CAST 一樣）----
# file, 中文名, 職位, 描述, 動作與朝向
STAFF = [
    ("char_cashier.png", "阿珠姨", "店面・收銀 / owner",
     "a cheerful Taiwanese auntie in her 50s, short permed hair, round glasses on a beaded chain, floral blouse under a pink apron",
     "standing, front three-quarter view seen slightly from above (high camera, like the shop image), holding a bubble tea cup out with both hands, big warm smile"),
    ("char_barista.png", "小葵", "吧台・搖飲料 / barista",
     "a university-student part-timer, high ponytail, green visor cap, green apron over a white T-shirt, energetic",
     "standing, front three-quarter view seen slightly from above (high camera, like the shop image), shaking a silver cocktail shaker above her shoulder with both hands, eyes squeezed happily"),
    ("char_st1.png", "黑皮", "紅茶桶 / black tea",
     "a chubby cute Formosan black bear with a cream V-shaped chest mark, cream apron, small towel around the neck",
     "turned three-quarters to the LEFT, pouring tea from a ladle, focused and proud"),
    ("char_st2.png", "阿德伯", "珍珠鍋 / tapioca pearls",
     "a friendly Taiwanese uncle in his 60s, white towel over one shoulder, white tank top and dark apron, rolled sleeves, a small cartoon koi tattoo on the forearm",
     "turned three-quarters to the LEFT, stirring with a big wooden paddle, relaxed grin"),
    ("char_st3.png", "小石", "鮮奶櫃 / fresh milk",
     "a Formosan leopard cat (石虎) standing upright, round ears with white spots behind them, two white stripes on the forehead, light-blue apron",
     "turned three-quarters to the LEFT, carrying a glass milk bottle in both paws, curious expression"),
    ("char_st4.png", "阿甲", "黑糖鍋 / brown sugar",
     "a round chubby pangolin standing upright, warm brown overlapping scales, small chef's neckerchief and an apron",
     "turned three-quarters to the LEFT, stirring a wok with a long spatula, cheeks a little rosy from the heat"),
    ("char_st5.png", "藍藍", "芋圓蒸籠 / taro balls",
     "a Taiwan blue magpie standing upright, deep blue body, black head, red beak and legs, long blue tail with white tips, tiny apron",
     "turned three-quarters to the LEFT, lifting the lid of a bamboo steamer with one wing, steam puffing"),
    ("char_st6.png", "猴老師", "高山烏龍壺 / oolong tea master",
     "a calm elderly Formosan rock macaque tea master, grey-brown fur, pinkish face, beige linen tea-master jacket",
     "turned three-quarters to the LEFT, pouring tea from a small clay teapot, eyes half-closed, serene"),
]
CUSTOMERS = [
    ("char_cust1.png", "上班族 office worker", "a young office worker with a lanyard and loose tie, holding a phone"),
    ("char_cust2.png", "阿嬤 grandma", "a smiling grandma with a bun, cardigan and a red-and-white striped market bag"),
    ("char_cust3.png", "高中生 high-schooler", "a high-school student in a plain generic uniform (no school emblem), backpack, headphones around the neck"),
    ("char_cust4.png", "黑熊遊客 bear tourist", "a Formosan black bear tourist with a sun hat and a small camera"),
    ("char_cust5.png", "阿伯 grandpa", "a grandpa with a flat cap and a walking cane, thumbs up"),
    ("char_cust6.png", "石虎 leopard-cat kid", "a small Formosan leopard cat kid with a yellow school hat and a balloon"),
]
PROPS = [
    ("prop_st1.png", "紅茶桶", "a big copper tea urn with a little tap, gentle steam, a burlap sack of black tea leaves leaning on it"),
    ("prop_st2.png", "珍珠鍋", "a large steel pot of bubbling glossy black tapioca pearls on a small gas stove"),
    ("prop_st3.png", "鮮奶櫃", "a rounded vintage pastel-blue fridge with metal milk cans and glass milk bottles beside it"),
    ("prop_st4.png", "黑糖鍋", "a wide black wok of glossy dark brown-sugar syrup with a few sugar-cane sticks leaning beside it"),
    ("prop_st5.png", "芋圓蒸籠", "a stack of three bamboo steamer baskets, the top one open showing purple, yellow and orange taro balls"),
    ("prop_st6.png", "高山烏龍壺", "an elegant clay teapot and two tiny cups on a wooden tray, a small glazed tea jar behind, a soft golden glow"),
]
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
│   cashier · counter · [出杯]   │   接單 top-left · 出杯 right · 製作 bottom-middle
│   barista · bar · [製作]       │   外送 on the scooter · 翻修 top-right
├── 飲料菜單 ▼ (strip) ─────────┤  ← bottom of the screen
│ SCROLL DOWN  drinks menu       │  2 × 3 upgrade cards (game UI); each card shows a
│  [紅茶] [珍奶] [鮮奶茶]        │  small prop + the drink's staff character
│  [黑糖] [芋圓] [烏龍]          │
└──────────────────────────────┘
```

### Workflow: consistency comes from reference images
1. **Shop**: done. It's built from your separated parts as layers (`tools/shop_layers.py`), so there's no text sign.
2. **R2–R4 renovations**: *edits of single parts* (the room, the counter, the bar). Each keeps its size and position, so the buttons stay on their spots.
3. **#1 Cast sheet**: the reference for every character. Attach it as image 1 each time.
4. **Characters and props**: one prompt per image. Staff and customers are drawn slightly from above, so they fit inside the shop image.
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
    for f, name, job, desc, _ in STAFF:
        md.append(f"| `{f}` | {name} | {job} | {desc} |\n")
    md.append("""
Customers: 4 humans + 2 animals (see C1–C6). **Later (not in this build):** flyer mascots (living tapioca-pearl / tea-leaf sprites) for a 「發傳單」 event.

---

## P0 — needed first (the game looks finished with just these)

""")
    cast_line = "; ".join(f"({i + 1}) {name}: {desc}" for i, (_, name, _, desc, _) in enumerate(STAFF))
    md.append(block("#1 Style & cast sheet (reference image, not used in game)", "`ref_cast_sheet.png`", p(
        "A character line-up sheet for a cozy mobile game about a Taiwanese bubble tea shop, on plain cream paper. "
        f"Eight shop staff stand in one neat row, evenly spaced, not overlapping, all full body, front three-quarter view, same height scale: {cast_line}. "
        "Below them, a small row of items: a bubble tea cup with black pearls and a pink straw, a gold coin, a copper tea urn, a bamboo steamer. "
        "Even, soft lighting; consistent line weight across every figure."), aspect="16:9",
        note="Re-roll until all eight feel like one family. This image is the anchor; everything else copies it."))

    md.append("### Shop (done: your separated parts)\n\nThe shop is now built from your parts (empty room + counter, bar, toppings, plants, board, stool, basket, scooter) by `tools/shop_layers.py`. "
              "That removed the text sign, so **SH1 is no longer needed.** The start screen (`key_title.jpg`) is baked from the same layers.\n\n")
    md.append("### Characters (transparent): S1–S2 stand in the shop image, S3–S8 sit on the drink cards\n\n")
    for i, (f, name, job, desc, pose) in enumerate(STAFF):
        sprite = SHOP_SPRITE if i < 2 else SPRITE
        where = "Stands inside the shop image." if i < 2 else "Sits on a drink upgrade card next to its prop."
        md.append(block(f"S{i + 1} {name} — {job}", f"`{f}`", p(
            REF_CAST, f"Draw {name} from the cast sheet: {desc}. Pose: {pose}.", sprite), aspect="1:1", note=where))

    md.append("### Drink-card props (transparent)\n\n")
    for i, (f, name, desc) in enumerate(PROPS):
        md.append(block(f"P{i + 1} {name}", f"`{f}`", p(
            REF_STYLE, f"A single game prop: {desc}. Side view, slightly from the front, sitting on an invisible floor.", SPRITE.replace("character (or object)", "object")),
            aspect="1:1"))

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
        "confetti, the black bear 黑皮 and the auntie 阿珠姨 from the cast sheet peeking excitedly from the side. Celebratory but calm, no text."), aspect="16:9"))
    md.append(block("K3 App icon", "`app_icon.png`", p(
        REF_STYLE,
        "An app icon: the black bear 黑皮 from the cast sheet hugging a big bubble tea cup with black pearls and a pink straw, centred, "
        "on a soft milk-tea beige rounded-square background, bold readable silhouette at small size."), aspect="1:1"))

    md.append("""## Later (design doc only, not built)
- **Flyer mascots** (living tapioca pearl / tea-leaf sprites) for a 「發傳單」 boost event. This reskins the ×2 rewarded ad.
- **Branch art sets:** each city gets its own storefront and signature drink (Taichung: pearl milk tea's hometown).

## Checklist
| Priority | Files | Count |
|---|---|---|
| Done | room + 9 shop parts + scooter (yours) → shop layers, start screen | 11 images |
| Done | 阿珠姨 3 poses + 小葵 4 poses (yours) → `tools/staff_frames.py` | 7 images |
| P0 | ref_cast_sheet, char_st1–6, prop_st1–6 | 13 images |
| Done | 10 customers × 2 poses (yours) → `tools/staff_frames.py` | 20 images |
| P1 | R2–R4 parts (6 edits), icon_manager | 7 images |
| P2 | key_branch, app_icon | 2 images |
""")
    Path(__file__).resolve().parent.parent.joinpath("docs/art-prompts.md").write_text("".join(md), encoding="utf-8")
    print("wrote docs/art-prompts.md")


if __name__ == "__main__":
    build()
