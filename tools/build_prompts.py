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
     "standing behind a counter height, turned three-quarters to the LEFT (towards the customers), handing over a bubble tea cup with both hands, big warm smile"),
    ("char_barista.png", "小葵", "吧台・搖飲料 / barista",
     "a university-student part-timer, high ponytail, green visor cap, green apron over a white T-shirt, energetic",
     "facing the viewer, shaking a silver cocktail shaker above her shoulder with both hands, eyes squeezed happily"),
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
    ("prop_tray.png", "備料托盤", "a wooden tray holding small bowls of black tea, tapioca pearls and purple taro balls"),
    ("prop_sealer.png", "封口機", "a cute pink cup-sealing machine with a cup sitting in it"),
    ("prop_cups.png", "做好的飲料", "two finished sealed bubble tea cups with black pearls and pink straws, side by side"),
]
TIERS = [
    (1, "路邊攤 street stall",
     "a tiny night-market-style street stall: a wooden cart counter with a striped pink-and-cream awning, a hanging bulb, plastic stools, "
     "a small chalkboard with only a teacup doodle"),
    (2, "小店面 small shop",
     "a small proper shop front: glass sliding door, a pink-and-cream awning, a wooden counter with a window to the street, potted plants by the door, "
     "a blank hanging sign shaped like a teacup"),
    (3, "有座位 shop with seating",
     "a bigger shop with a few small round tables and chairs visible on the street side, string lights, a wall menu board made only of drink pictures, "
     "more plants, a bench outside"),
    (4, "旗艦店 flagship store",
     "a two-storey flagship store with a large window, warm wooden facade, a big glowing teacup-shaped lantern sign (no text), "
     "a small balcony with plants, a queue barrier rope, festive and premium but still cosy"),
]


def p(*parts):
    return " ".join(x.strip() for x in parts if x) + f" {STYLE} {PALETTE} {AVOID}"


def block(title, files, prompt, note="", aspect=""):
    out = f"#### {title}\n**Save as:** {files}" + (f"　**Aspect:** {aspect}" if aspect else "") + "\n"
    if note:
        out += "\n" + note.strip() + "\n"
    out += "\n```\n" + prompt + "\n```\n\n"
    return out


# v0.3.1：整店一張圖 → Nano Banana 3 會畫成 3/4 俯視（試過一次），切成三段後透視對不上 UI。
# 改成每一區一張「正側面」背景，寬高比直接對上遊戲裡那一區。
FLAT = ("Flat 2D side elevation: the camera is at eye level looking straight at the scene, like a stage set or a side-scrolling game background. "
        "No top-down view, no isometric angle, no visible depth of the floor: the floor is only a thin straight strip along the bottom edge. ")
CALM_TOP = ("Keep the upper third of the image calm and low-detail (plain sky, awning or wall), because the game puts labels and a timing bar there. "
            "Keep the right 15% calm too, because a button sits there. ")
EMPTY = "The scene is EMPTY: no people, no animals, no cups or drinks; characters and props are added later as separate images. All signs and boards are blank. "

ZONES = [
    ("Z1", "店面 storefront — tier 1 路邊攤", "bg_store_t1.png", "21:9 (16:9 if 21:9 is not offered)",
     "The street side of a tiny night-market-style bubble tea stall. LEFT 40%: empty street pavement where a queue of customers will stand. "
     "CENTRE-RIGHT: a wooden cart counter at waist height with a striped pink-and-cream awning above it and a hanging bulb, a blank chalkboard leaning on the cart. "
     "Behind the counter, a glimpse of a simple wooden back wall. Daytime, soft warm light."),
    ("Z2", "吧台 drink bar", "bg_prep_t1.png", "21:9 (16:9 if 21:9 is not offered)",
     "The inside of the shop behind the bar: a long wooden counter runs across the whole width along the bottom of the image. "
     "Behind it, a warm back wall with one small window and a single shelf at mid-height holding a few silver tea dispensers and jars. "
     "LEFT 20% of the counter: clear space (an ingredient tray will sit there). MIDDLE: clear counter space (the barista stands here). "
     "Just right of the middle: a clear spot (a cup-sealing machine will sit there)."),
    ("Z3", "備料區 prep-area wall", "bg_stations_t1.png", "1:1",
     "The back-kitchen wall seen straight on: warm cream tiles, a few simple shelves with glass jars, baskets of tea leaves and sacks of tapioca, "
     "evenly spread and low-contrast with no focal point, because six UI cards will sit on top of it. Soft even light."),
]
TIER_EDIT = ("Edit this storefront into the next renovation level: {desc}. Keep exactly the same camera, flat side view, horizon line, "
             "the empty pavement on the left, the counter position, the calm upper third and the calm right edge. No people, no text. Change nothing else.")


def build():
    md = []
    md.append("""# Art Prompts — 手搖達人（Nano Banana 3）

> Generated by `tools/build_prompts.py`. To change the style, edit STYLE / PALETTE / AVOID in the script and run `python3 tools/build_prompts.py`.
> Every prompt is complete and copy-paste ready: the style lock is already inside each one.

## 0. How to use

### Workflow: consistency comes from reference images
1. **#1 Style & cast sheet**: generate until you like it. It is **image 1** for every later prompt; attach it every time.
2. **Z1–Z3 zone backgrounds**: one flat side-view image per zone (storefront, bar, prep wall).
   One whole-shop image was tried: Nano Banana drew it as a 3/4 top-down view, which doesn't line up with the game's flat zones.
3. **R2–R4 renovations**: *edit* the previous storefront (attach it), one change per run, so the counter stays in the same place.
4. **Characters and props**: one prompt per image, always with the cast sheet attached.
5. One change per edit. If something drifts, say what to keep: "Keep everything else identical."

### Resizing (done by the tool, not by hand)
```bash
python3 tools/assets.py shrink      # backgrounds → 1080 wide, characters/props → 512px, compressed
```
Needs Python + Pillow (`pip install pillow`). Or send me the images and I'll run it.

### Transparency (worth verifying)
Guides say Nano Banana 3 can output a transparent PNG directly. **Test it on one character first.** If you get a white or checkerboard background:
change the prompt to "plain solid white background", then use a background remover (remove.bg, Canva, Photoshop).

### Aspect ratios
| Asset | Ask for | Used in game as |
|---|---|---|
| Storefront, bar (Z1, Z2, R2–R4) | 21:9 (or 16:9) | full width of the zone, cropped to fit |
| Prep wall (Z3) | 1:1 | behind the six cards |
| Characters, props, icons | 1:1 | 512×512 or smaller |
| Start screen (K1) | 9:16 | full-screen background |
| Branch teaser (K2) | 16:9 | banner in the renovation pop-up |

### Text
No text in any image. The game draws all text, and signs stay blank or show a teacup doodle.
This also avoids looking like any real tea brand (a red line in the brief).

## Screen layout (what the zone images must match)

```
┌──────────────────────────────┐
│ HUD (game UI, not art)        │
├──────────────────────────────┤
│ TOP 25%  店面 storefront       │  customers (left) → counter + cashier (right)
├──────────────────────────────┤
│ MIDDLE 25%  吧台 drink bar     │  tray → barista shakes → sealer
├──────────────────────────────┤
│ BOTTOM 50%  備料區 prep area   │  2 rows × 3 alcoves; each alcove holds one
│  [紅茶] [珍奶] [鮮奶茶]        │  drink station (prop + worker drawn on top
│  [黑糖] [芋圓] [烏龍]          │  by the game, inside UI cards)
└──────────────────────────────┘
Upper third of each zone = calm (labels, timing bar, buttons sit there).
```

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

    md.append("### Zone backgrounds (opaque, one per zone)\n\n")
    for zid, title, f, aspect, desc in ZONES:
        md.append(block(f"{zid} {title}", f"`{f}`", p(REF_STYLE, FLAT, desc, CALM_TOP if zid != "Z3" else "", EMPTY), aspect=aspect))

    md.append("### Characters (transparent)\n\n")
    for i, (f, name, job, desc, pose) in enumerate(STAFF):
        md.append(block(f"S{i + 1} {name} — {job}", f"`{f}`", p(
            REF_CAST, f"Draw {name} from the cast sheet: {desc}. Pose: {pose}.", SPRITE), aspect="1:1"))

    md.append("### Station props (transparent)\n\n")
    for i, (f, name, desc) in enumerate(PROPS):
        md.append(block(f"P{i + 1} {name}", f"`{f}`", p(
            REF_STYLE, f"A single game prop: {desc}. Side view, slightly from the front, sitting on an invisible floor.", SPRITE.replace("character (or object)", "object")),
            aspect="1:1"))

    md.append("## P1 — renovations (the mid-term goal you can see)\n\n")
    md.append("Only the storefront changes per tier. The bar and the prep wall keep their tier-1 images, and the game falls back automatically.\n\n")
    for n, label, desc in TIERS[1:]:
        md.append(block(f"R{n} Storefront — tier {n} {label}", f"`bg_store_t{n}.png`", p(REF_STYLE.replace("(image 1)", "(image 2)"), TIER_EDIT.format(desc=desc)),
            aspect="same as Z1", note=f"Attach the **tier {n - 1} storefront** as image 1 and the cast sheet as image 2."))

    md.append("### Customers (transparent)\n\n")
    for i, (f, label, desc) in enumerate(CUSTOMERS):
        md.append(block(f"C{i + 1} {label}", f"`{f}`", p(
            REF_STYLE, f"A customer character for the same game: {desc}. Full body, turned three-quarters to the RIGHT (towards the shop counter), "
            "happy, waiting in line.", SPRITE), aspect="1:1"))

    md.append("### Icons\n\n")
    md.append(block("I1 Manager badge", "`icon_manager.png`", p(
        REF_STYLE, "A round honey-gold badge with a tiny teacup and a small star in the middle, like a shop-manager pin, thick wobbly outline.",
        SPRITE.replace("character (or object)", "badge")), aspect="1:1"))

    md.append("## P2 — key art (start screen, teaser, app icon)\n\n")
    md.append(block("K1 Start screen background (edit of your first shop image)", "`key_title.png`",
        "Remove all writing from this image: the letters on the wooden sign above the entrance (keep the bear emblem and the blank board), "
        "the writing on the chalkboard, and the writing on the paper menus and screens on the counter. Keep everything else exactly the same: "
        "composition, colours, line style and every object. Change nothing else.", aspect="keep 9:16",
        note="Attach your 3/4-view shop image (the one with the tiled roof and pink scooter). It's too detailed to sit behind the game, but it makes a good start screen."))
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
| P0 | ref_cast_sheet, bg_store_t1, bg_prep_t1, bg_stations_t1, char_cashier, char_barista, char_st1–6, prop_st1–6, prop_tray, prop_sealer, prop_cups | 21 images |
| P1 | bg_store_t2–t4, char_cust1–6, icon_manager | 10 images |
| P2 | key_title (an edit of your first image), key_branch, app_icon | 3 images |
""")
    Path(__file__).resolve().parent.parent.joinpath("docs/art-prompts.md").write_text("".join(md), encoding="utf-8")
    print("wrote docs/art-prompts.md")


if __name__ == "__main__":
    build()
