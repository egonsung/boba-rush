# Art Prompts — 手搖達人

> 由 `tools/build_prompts.py` 產生。要改風格：改腳本裡的 STYLE / PALETTE / NEGATIVE，再執行 `python3 tools/build_prompts.py`。
> Every prompt is **complete and copy-paste ready**; the style lock is already inside each one.

## 0. How to use this file

### Workflow (consistency is the hard part — hand-drawn is the hardest style to keep consistent)
1. Generate **#0 Style tile** until you like it. This locks the look (line wobble, pencil grain, colour).
2. For every other asset, **attach the style tile as a reference image** ("match the style of the attached image"; Midjourney: `--sref <url>`).
3. Generate **one floor band (B3)** next and lock it; attach it as a second reference for the other bands so paper texture and line weight match.
4. Characters: generate the walk pose, then attach it as reference for the work pose.
5. 2–4 variations per asset, pick one. Don't mix picks from sessions without references.
6. Hand-drawn texture tip: if edges look too clean, add "visible paper grain"; if too messy for a small screen, add "clean readable silhouette".

### Transparent backgrounds
| Tool | What to do |
|---|---|
| GPT-image (ChatGPT / API) | Supports transparency. In the API set `background: transparent`, output PNG |
| Gemini / Nano Banana, Midjourney, most others | No real transparency. Keep "plain solid white background", then cut out with an AI background remover (remove.bg, Photoshop, Canva). Pencil-texture edges cut out better against white than against colour |

### Aspect ratios
| Asset type | Ask for | Final size in game |
|---|---|---|
| Bands (B1–B9) | Widest landscape the tool offers (3:2, 16:9, or `--ar 27:8`) | Cropped to 1080×300 (B1 storefront 1080×360) |
| Full-screen art (K1, K2) | Portrait 9:16 | 1080×1920 |
| Characters / props | Square 1:1 | 512×512 |
| Icons | Square 1:1 | 256×256 |

### File naming
Save with the exact file names into `assets/`. The game loads by name; missing files show a placeholder, so assets can arrive in any order.

## Screen layout these assets build

```
┌──────────────────────────────┐
│ HUD: 第 N 天 · 時間 · 現金 · 目標   │
├────┬─────────────────────────┤
│    │ B1 店面 storefront — cups go out, scooter rides off right │ ← 賣出（上）
│ 升 ├─────────────────────────┤
│ 降 │ B2 吧台 prep bar — barista shakes drinks                  │ ← 製作（中）
│ 梯 ├─────────────────────────┤
│ ║  │ B3 紅茶 floor — helper brings ingredients to the lift      │
│ ║  │ B4 珍珠 floor                                              │ ← 食材（下）
│ ║  │ B5 鮮奶 … B8 高山烏龍 (deeper = more premium = more money) │   越往下越值錢
│ ║  │ B9 locked floor                                            │
└────┴─────────────────────────┘
```
The service lift (left column) carries ingredients up from the floors to the prep bar, like the elevator in the reference game, but it's a cosy shop building, not a mine.

## Character concept (default — your call)
Staff are **Formosan black bears** (台灣黑熊). Local, cute, and the closest competitors use cats and pandas (see `market-scan.md`).
To use humans instead: replace the bear phrase with "a chubby cute chibi young Taiwanese shop worker".

---
## P0 — needed for the game scene

#### #0 Style tile — `style_tile.png` (reference only)
```
A game art style sheet on a plain cream paper background showing, neatly spaced and not overlapping: a chubby cute Formosan black bear with a cream V-shaped chest mark wearing a pink apron, a bubble tea cup with black tapioca pearls and a pink straw, a gold coin, a steaming copper tea urn, a pot of tapioca pearls, a small wooden service-lift box, and a pink delivery scooter. Character-sheet layout, all items in side or front view, evenly lit. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves.
```

### Bands (opaque backgrounds)

#### B1 Storefront (top) — `band_storefront.png`
```
Wide side-view cross-section of the street-level front of a small charming Taiwanese bubble tea shop: on the left inside the shop a pickup counter with an empty tray spot, a striped pink-and-cream awning over a big open front window, potted plants, a blank hanging sign board; on the right the sidewalk and a quiet street with a red-brick kerb and low shophouses in the distance, open road for a scooter to drive away. Orthographic side view, no perspective, the ground is one straight horizontal line near the bottom edge, left 15% shows the top of a wooden service-lift shaft, right quarter calm. Sunny, friendly, everyday Taiwan street. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no characters, no vehicles, no readable signs, no brand names.
```

#### B2 Prep bar (middle) — `band_prep.png`
```
Wide side-view cross-section of the back bar of a cozy Taiwanese bubble tea shop: a long wooden counter on the right half with a drink-shaker machine, rows of empty cups, tea dispensers and jars of toppings on shelves, a warm pendant lamp, cream tiled wall, on the far left the open door of a wooden service lift where ingredients arrive. Orthographic side-view cross-section, like one floor of a dollhouse, no perspective, the floor is one straight horizontal line near the bottom edge. Left 15%: a plain vertical wooden service-lift shaft. Middle 60%: empty floor space for a character to walk. Right 25%: calm and uncluttered (a button sits there). Keep important details in the middle horizontal strip. Warm, busy, inviting. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no characters, no signage with words.
```

#### B3 Ingredient floor: 紅茶 Black tea — `band_ingr_1.png`
```
Wide side-view cross-section of one back-room floor of a Taiwanese bubble tea shop, the ingredient prep room for this ingredient: a big copper tea urn steaming gently, burlap sacks of dried black tea leaves, a wooden tea scoop on a hook. A small empty spot on the left next to the lift for a pile of finished ingredients, the work station on the right half. Orthographic side-view cross-section, like one floor of a dollhouse, no perspective, the floor is one straight horizontal line near the bottom edge. Left 15%: a plain vertical wooden service-lift shaft. Middle 60%: empty floor space for a character to walk. Right 25%: calm and uncluttered (a button sits there). Keep important details in the middle horizontal strip. Cozy and tidy. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no characters.
```

#### B4 Ingredient floor: 珍珠 Tapioca pearls — `band_ingr_2.png`
```
Wide side-view cross-section of one back-room floor of a Taiwanese bubble tea shop, the ingredient prep room for this ingredient: a large pot of bubbling black tapioca pearls on a stove, sacks of tapioca flour, a rolling board dusted with flour. A small empty spot on the left next to the lift for a pile of finished ingredients, the work station on the right half. Orthographic side-view cross-section, like one floor of a dollhouse, no perspective, the floor is one straight horizontal line near the bottom edge. Left 15%: a plain vertical wooden service-lift shaft. Middle 60%: empty floor space for a character to walk. Right 25%: calm and uncluttered (a button sits there). Keep important details in the middle horizontal strip. Cozy and tidy. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no characters.
```

#### B5 Ingredient floor: 鮮奶 Fresh milk — `band_ingr_3.png`
```
Wide side-view cross-section of one back-room floor of a Taiwanese bubble tea shop, the ingredient prep room for this ingredient: a cosy cold-room corner with a rounded vintage fridge, metal milk cans, a few glass milk bottles, a faint chilly blue tint. A small empty spot on the left next to the lift for a pile of finished ingredients, the work station on the right half. Orthographic side-view cross-section, like one floor of a dollhouse, no perspective, the floor is one straight horizontal line near the bottom edge. Left 15%: a plain vertical wooden service-lift shaft. Middle 60%: empty floor space for a character to walk. Right 25%: calm and uncluttered (a button sits there). Keep important details in the middle horizontal strip. Cozy and tidy. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no characters.
```

#### B6 Ingredient floor: 黑糖 Brown sugar — `band_ingr_4.png`
```
Wide side-view cross-section of one back-room floor of a Taiwanese bubble tea shop, the ingredient prep room for this ingredient: a pot of glossy dark brown-sugar syrup, bundles of sugar cane leaning on the wall, blocks of brown sugar on a shelf. A small empty spot on the left next to the lift for a pile of finished ingredients, the work station on the right half. Orthographic side-view cross-section, like one floor of a dollhouse, no perspective, the floor is one straight horizontal line near the bottom edge. Left 15%: a plain vertical wooden service-lift shaft. Middle 60%: empty floor space for a character to walk. Right 25%: calm and uncluttered (a button sits there). Keep important details in the middle horizontal strip. Cozy and tidy. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no characters.
```

#### B7 Ingredient floor: 芋圓 Taro balls — `band_ingr_5.png`
```
Wide side-view cross-section of one back-room floor of a Taiwanese bubble tea shop, the ingredient prep room for this ingredient: bamboo steamer baskets stacked high, purple taro roots in a crate, trays of colourful taro and sweet-potato balls. A small empty spot on the left next to the lift for a pile of finished ingredients, the work station on the right half. Orthographic side-view cross-section, like one floor of a dollhouse, no perspective, the floor is one straight horizontal line near the bottom edge. Left 15%: a plain vertical wooden service-lift shaft. Middle 60%: empty floor space for a character to walk. Right 25%: calm and uncluttered (a button sits there). Keep important details in the middle horizontal strip. Cozy and tidy. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no characters.
```

#### B8 Ingredient floor: 高山烏龍 High-mountain oolong — `band_ingr_6.png`
```
Wide side-view cross-section of one back-room floor of a Taiwanese bubble tea shop, the ingredient prep room for this ingredient: elegant ceramic tea jars on a carved shelf, a round window showing misty green tea mountains, a tiny bonsai, a soft golden glow — the most precious floor. A small empty spot on the left next to the lift for a pile of finished ingredients, the work station on the right half. Orthographic side-view cross-section, like one floor of a dollhouse, no perspective, the floor is one straight horizontal line near the bottom edge. Left 15%: a plain vertical wooden service-lift shaft. Middle 60%: empty floor space for a character to walk. Right 25%: calm and uncluttered (a button sits there). Keep important details in the middle horizontal strip. Cozy and tidy. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no characters.
```

#### B9 Locked floor — `band_ingr_locked.png`
```
Wide side-view cross-section of an unused, closed back-room floor of a bubble tea shop: dusty stacked cardboard boxes, a sheet thrown over old furniture, cobweb in one corner, a simple wooden board nailed across the middle, soft gloom. Orthographic side-view cross-section, like one floor of a dollhouse, no perspective, the floor is one straight horizontal line near the bottom edge. Left 15%: a plain vertical wooden service-lift shaft. Middle 60%: empty floor space for a character to walk. Right 25%: calm and uncluttered (a button sits there). Keep important details in the middle horizontal strip. Muted and slightly desaturated so it reads as locked; centre calm so a button can sit on top. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no characters, no padlock icon.
```

### Characters (transparent sprites, side view facing RIGHT — the game flips them for walking left)

#### C1 Kitchen helper (all ingredient floors) — `char_helper_walk.png`, `char_helper_work.png`
Work pose — same prompt, replace "carrying a wooden crate of fresh ingredients… mid-walk pose with one foot forward" with: "standing at a work table stirring a big pot with a long wooden spoon, focused happy face, little steam puffs". Attach the walk pose as reference.
```
Full-body game sprite of a chubby cute Formosan black bear with a cream V-shaped chest mark, working as a kitchen helper: cream bandana, rolled-up sleeves, a small apron, carrying a wooden crate of fresh ingredients. Side view facing right, mid-walk pose with one foot forward, cheerful determined face. Single character centred with generous padding, nothing else in frame. Transparent background (or plain solid white background if transparency is unsupported). STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no ground shadow, no background scenery, no cropped limbs.
```

#### C2 Barista — `char_barista_walk.png`, `char_barista_shake.png`
Shake pose — replace "carrying a basket of ingredients… mid-walk pose" with: "standing and energetically shaking a silver drink shaker above its head with both paws, motion lines, eyes squeezed happily shut".
```
Full-body game sprite of a chubby cute Formosan black bear with a cream V-shaped chest mark, working as a bubble tea barista: pink apron, cream bandana, a small towel over one shoulder, carrying a basket of ingredients. Side view facing right, mid-walk pose, cheerful face. Single character centred with generous padding, nothing else in frame. Transparent background (or plain solid white background if transparency is unsupported). STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no ground shadow, no background scenery, no cropped limbs.
```

#### C3 Delivery rider — `char_rider.png`
```
Game sprite of a chubby cute Formosan black bear with a cream V-shaped chest mark riding a small round pink delivery scooter with a honey-gold insulated delivery box on the back, wearing a cream open-face helmet with goggles. Side view facing right, leaning forward slightly as if speeding off, joyful face, two short speed lines behind. Single subject centred with generous padding, nothing else in frame. Transparent background (or plain solid white background if transparency is unsupported). STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no brand names, no license plate text, no ground shadow, no background scenery.
```

#### C4 Managers (portrait badges) — `mgr_ingr.png`, `mgr_prep.png`, `mgr_store.png`
Generate one, then attach it as reference for the other two:
- `mgr_prep.png`: replace the role with "the bar manager: pink headband, sleeves rolled up, holding a drink shaker, confident wink"
- `mgr_store.png`: replace with "the shop-front manager: headset with microphone, honey-gold vest, holding a phone, energetic grin"
```
Square game portrait badge of a wise chubby Formosan black bear with a cream V-shaped chest mark and a short grey muzzle, the ingredient-floor manager: round glasses, a pencil behind one ear, holding a clipboard, calm confident smile. Head and shoulders, three-quarter view, centred inside a simple round cream badge frame with a wobbly dark-brown ink outline. Transparent background (or plain solid white background if transparency is unsupported). STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves.
```

### Props and icons (transparent)

#### P1 Service lift box — `prop_lift.png`
```
Game sprite of a small cute wooden service-lift box (dumbwaiter) with a little brass handle and a rope on top, open front showing a crate of tea leaves, tapioca pearls and a milk bottle inside. Front-side view, centred, generous padding, nothing else in frame. Transparent background (or plain solid white background if transparency is unsupported). STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no background scenery.
```

#### P2 Stock piles (sheet → crop into 6 files) — `prop_ingr_1/2/3.png`, `prop_cups_1/2/3.png`
```
Game prop sheet, six items in a neat 3×2 grid with lots of space between them, all the same scale. Top row: a small wooden crate with a few mixed bubble-tea ingredients (tea leaves, tapioca pearls); the same crate half full; the same crate overflowing. Bottom row: a wooden tray with one bubble tea cup; the same tray with four cups; the same tray piled high with many cups. Cups are clear with milk tea, black tapioca pearls and pink straws. Front side view. Transparent background (or plain solid white background if transparency is unsupported). STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no background scenery.
```

#### P3 Icons (sheet → crop into 6 files) — `icon_coin/star/cup/pearl/moon/lift.png`
```
Game UI icon sheet, six icons in a neat 3×2 grid with lots of space between them, all the same size, each centred in its cell: a gold coin with a simple tea-leaf emblem; a plump golden star; a bubble tea cup with black pearls and a pink straw; one glossy black tapioca pearl with a white highlight; a crescent moon with a small sleeping cloud; a small wooden service-lift box. Front view, bold readable silhouettes. Transparent background (or plain solid white background if transparency is unsupported). STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no background.
```

## P1 — polish (after P0 is in the game)

#### K1 Title key art — `key_title.png` (portrait 9:16, opaque)
```
Vertical mobile game title illustration: a charming narrow Taiwanese bubble tea shop building shown as a cutaway dollhouse, the sunny storefront with a pink-and-cream awning at the top, a busy bar floor below it, and cosy ingredient rooms stacked underneath (tea urns, a pot of pearls, milk cans), connected by a little wooden service lift. In the foreground a chubby cute Formosan black bear with a cream V-shaped chest mark in a pink apron proudly holds up a giant bubble tea with a pink straw. The top third is open sky with soft clouds, left empty for a logo; the bottom fifth calm for a start button. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no mining equipment.
```

#### K2 Night shift — `key_night.png` (portrait 9:16, opaque; end-of-day screen)
```
Vertical mobile game illustration of the same little bubble tea shop at night: deep indigo sky, a big soft moon and stars, the shop windows glowing warmly, lanterns on the awning. Inside at the counter a wise chubby Formosan black bear with a cream V-shaped chest mark, round glasses and a pencil behind one ear counts a small pile of gold coins with a contented smile, while a sleepy bear barista dozes beside him. The middle third is calm and slightly darker, open for a results panel. Palette shifted to night: deep indigo #2E2A4F with lantern gold #FFC83D accents. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no mining equipment.
```

#### K3 App icon — `app_icon.png` (1:1)
```
Mobile game app icon: the face of a chubby cute Formosan black bear with a cream V-shaped chest mark, happily shaking a bubble tea in a silver shaker, a pink straw sticking out, filling most of a rounded square, on a solid strawberry-pink background with a soft cream circle behind the head. Bold, simple, readable at 64 pixels. STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no mining helmets, no pickaxes, no mine carts, no ore, no rocky caves, no border, no app-store frame.
```

## Checklist

| # | File | Priority | Done |
|---|---|---|---|
| 0 | style_tile.png | P0 (reference) | ☐ |
| B1–B2 | band_storefront, band_prep | P0 | ☐ |
| B3–B9 | band_ingr_1 … band_ingr_6, band_ingr_locked | P0 | ☐ |
| C1 | char_helper_walk, char_helper_work | P0 | ☐ |
| C2 | char_barista_walk, char_barista_shake | P0 | ☐ |
| C3 | char_rider | P0 | ☐ |
| C4 | mgr_ingr, mgr_prep, mgr_store | P0 | ☐ |
| P1–P3 | prop_lift, prop_ingr_1–3, prop_cups_1–3, icon_coin/star/cup/pearl/moon/lift | P0 | ☐ |
| K1–K3 | key_title, key_night, app_icon | P1 | ☐ |

**For the design document (素材來源與授權):** record tool, model and version, date, and the tool's commercial-use terms per batch. Keep this file as evidence of the prompts.
