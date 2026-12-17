# Art Prompts — 茶山珍奶舖 (working title)

Every prompt below is **complete and copy-paste ready**. The style lock is already inside each one.
Generate in the order given: the **style tile (#0)** comes first and becomes the reference image for everything else.

---

## 0. How to use this file

### Workflow (consistency is the hard part)
1. Generate **#0 Style tile** until you like it. This locks the look.
2. For every other asset, **attach the style tile as a reference image** (GPT-image / Gemini: attach it and say "match the style of the attached image"; Midjourney: `--sref <url>`).
3. Generate characters next (#C1–C4), then use the picked character image as a second reference for its other poses.
4. Generate 2–4 variations per asset, pick one, and don't mix picks from different sessions without the reference image.

### Transparent backgrounds
| Tool | What to do |
|---|---|
| GPT-image (ChatGPT / API) | Supports transparency. Keep "transparent background" in the prompt; in the API set `background: transparent`, output PNG |
| Gemini / Nano Banana, Midjourney, most others | No real transparency. Prompts say "plain solid white background"; then cut out with an AI background remover (remove.bg, Photoshop "Remove Background", Canva) |

Sprite prompts include **both** phrasings: "transparent background (or plain solid white background if transparency is unsupported)". Delete whichever doesn't apply if your tool gets confused.

### Aspect ratios
| Asset type | Ask for | Final size in game |
|---|---|---|
| Band strips (B1–B6) | Widest landscape the tool offers (3:2, 16:9 or `--ar 27:8`) | Cropped to 1080×320 (B6: 1080×400) |
| Full-screen art (K1, K2) | Portrait 2:3 or 9:16 | 1080×1920 |
| Characters / props | Square 1:1 | 512×512 |
| Icons | Square 1:1 | 256×256 |

Band strips: keep everything important in the **middle horizontal strip**; the top and bottom get cropped.

### File naming
Save with the exact file names below into `assets/`. The game loads by file name, so assets drop in with no code change.

---

## Shared style lock (already pasted into every prompt — edit here if you change style, then find-and-replace)

```
STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood, Taiwanese tea-mountain and bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB, misty mountain green #7FA88A.
NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no noise texture, no mining helmets, no pickaxes, no mine carts, no ore, no underground caves.
```

> The "no mining…" negatives exist to keep us visually clear of Idle Miner Tycoon. Keep them.

### Alternate style locks (swap in if you prefer; decide once, before #0)

**Soft 3D clay**
```
STYLE: soft 3D clay-toy render, rounded chunky forms, matte pastel materials, soft studio lighting from top-left, gentle ambient occlusion, miniature diorama feel, cute and cozy, Taiwanese tea-mountain and bubble-tea-shop theme. (same PALETTE and NEGATIVE, but remove "no 3D render")
```
**Hand-drawn cute**
```
STYLE: hand-drawn cute illustration, soft coloured-pencil and gouache texture, warm wobbly ink outlines, storybook feel, cozy and gentle, Taiwanese tea-mountain and bubble-tea-shop theme. (same PALETTE and NEGATIVE, but remove "no noise texture")
```

---

## Character concept (default — your call)

Staff are **Formosan black bears** (台灣黑熊): round, black fur, the cream V-shaped chest mark, small round ears.
Why: local and recognisable, cute, and the two closest competitors already use cats and pandas (see `market-scan.md`).
If you'd rather use humans, replace "a chubby cute Formosan black bear with a cream V-shaped chest mark" with "a chubby cute chibi young Taiwanese tea worker" in C1–C4 and K1–K2.

---

## Priority P0 — the game can't look finished without these (14 images)

### #0 Style tile — `style_tile.png` (reference only, not used in game)
```
A game art style sheet on a plain cream background showing, neatly spaced and not overlapping: a chubby cute Formosan black bear with a cream V-shaped chest mark wearing a woven bamboo conical hat, a bubble tea cup with tapioca pearls and a pink straw, a gold coin, a small tea bush, a wicker basket of tea leaves, a small red cable-car gondola, and a pink delivery scooter. Character-sheet layout, all items front or side view, evenly lit. STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood, Taiwanese tea-mountain and bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB, misty mountain green #7FA88A. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no noise texture, no mining helmets, no pickaxes, no mine carts, no ore, no underground caves.
```

### Band strips (opaque backgrounds, side-view cross-section, wide landscape)

Layout rule for all bands: **left 15% is the cable-car column** (keep it as simple hillside/pole so the gondola sprite can travel over it), **middle 60% is the work area** (empty floor where the character walks), **right 25% stays visually quiet** (the upgrade button sits there).

#### B1 Black-tea terrace — `band_terrace_1.png`
```
Wide side-view cross-section of a single tea terrace on a Taiwanese mountainside, like one floor of a building: a flat strip of earth with a low stone retaining wall at the bottom edge, a neat row of round green tea bushes on the right half, a small empty wicker basket spot on the left, a wooden cable-car pole on the far left edge, soft sky blue and green hills behind. Orthographic side view, no perspective, flat horizon, the walkable floor is a straight horizontal line, empty space in the middle for a character to walk, right quarter kept simple and uncluttered. Lowest and humblest terrace: plain, sunny morning. STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood, Taiwanese tea-mountain and bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB, misty mountain green #7FA88A. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no noise texture, no mining helmets, no pickaxes, no mine carts, no ore, no underground caves, no characters.
```

#### B2 Oolong terrace — `band_terrace_2.png`
```
Wide side-view cross-section of a single tea terrace higher up a Taiwanese mountain, like one floor of a building: a flat strip of earth with a mossy stone retaining wall at the bottom edge, a row of lush darker-green tea bushes on the right half, a few small yellow wildflowers, a bamboo drying rack with tea leaves in the background, a small empty basket spot on the left, a wooden cable-car pole on the far left edge, misty green ridges behind. Orthographic side view, no perspective, the walkable floor is a straight horizontal line, empty space in the middle for a character to walk, right quarter kept simple and uncluttered. Richer and greener than the lowest terrace. STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood, Taiwanese tea-mountain and bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB, misty mountain green #7FA88A. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no noise texture, no mining helmets, no pickaxes, no mine carts, no ore, no underground caves, no characters.
```

#### B3 High-mountain terrace — `band_terrace_3.png`
```
Wide side-view cross-section of the highest tea terrace on a Taiwanese mountain peak, like the top floor of a building: a flat strip of earth with an old stone retaining wall at the bottom edge, a row of premium deep-green tea bushes with tiny golden sparkles on the right half, soft white clouds drifting at bush height, a tall pine tree silhouette, a small empty basket spot on the left, a wooden cable-car pole on the far left edge, sunrise-tinted sky with distant blue peaks below. Orthographic side view, no perspective, the walkable floor is a straight horizontal line, empty space in the middle for a character to walk, right quarter kept simple and uncluttered. The most precious, magical-feeling terrace. STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood, Taiwanese tea-mountain and bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB, misty mountain green #7FA88A. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no noise texture, no mining helmets, no pickaxes, no mine carts, no ore, no underground caves, no characters.
```

#### B4 Locked terrace — `band_terrace_locked.png`
```
Wide side-view cross-section of an overgrown, unused tea terrace on a Taiwanese mountainside, like a closed-off floor of a building: wild tall grass, a few scraggly bushes, a simple bamboo fence across the middle with a blank wooden board hanging on it, thick soft fog covering most of the strip, a wooden cable-car pole on the far left edge. Orthographic side view, no perspective, muted and slightly desaturated so it reads as locked, centre area calm so a button can sit on top. STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood, Taiwanese tea-mountain and bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, misty mountain green #7FA88A, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no noise texture, no mining helmets, no pickaxes, no mine carts, no ore, no underground caves, no characters, no padlock icon.
```

#### B5 Shaker bar — `band_bar.png`
```
Wide side-view cross-section of the inside of a cozy Taiwanese bubble tea shop's back bar, like one floor of a dollhouse: a long wooden counter along the floor on the right half with a chrome drink-shaker machine, rows of tea urns and jars of tapioca pearls on shelves, a warm pendant lamp, a small landing platform on the far left where a cable-car gondola arrives through an open wall, cream tiled wall. Orthographic side view, no perspective, the floor is a straight horizontal line, empty floor space in the middle for a character to walk, right quarter kept simple and uncluttered. Warm, busy, inviting. STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood, Taiwanese tea-mountain and bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB, misty mountain green #7FA88A. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no noise texture, no mining helmets, no pickaxes, no mine carts, no ore, no underground caves, no characters, no signage with words.
```

#### B6 Storefront and street — `band_storefront.png`
```
Wide side-view of a small charming Taiwanese bubble tea shop at street level, cross-section style: on the left the shop front with a striped pink-and-cream awning, a pickup window with a tray of drink cups, potted plants and a blank hanging sign board; on the right a quiet street with a sidewalk, a red-brick kerb, a scooter parking spot and a distant row of low shophouses, a mountain with tea terraces faintly visible far behind. Orthographic side view, no perspective, the road is a straight horizontal line along the bottom, open road on the right half for a scooter to drive away and back. Friendly, sunny, everyday Taiwan street. STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood, Taiwanese tea-mountain and bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB, misty mountain green #7FA88A. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no glossy plastic, no heavy gradients, no noise texture, no mining helmets, no pickaxes, no mine carts, no ore, no underground caves, no characters, no vehicles, no readable signs, no brand names.
```

### Characters (transparent sprites, side view facing RIGHT; the game flips them for walking left)

#### C1 Tea picker — `char_picker_walk.png`, `char_picker_pick.png`
Generate the walk pose first, then attach it as a reference for the pick pose.
```
Full-body game sprite of a chubby cute Formosan black bear with a cream V-shaped chest mark, working as a tea picker: woven bamboo conical hat, light green arm sleeves, a small wicker basket on its back. Side view facing right, mid-walk pose with one foot forward, happy determined face. Single character centred with generous padding, nothing else in frame. Transparent background (or plain solid white background if transparency is unsupported). STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood, Taiwanese tea-mountain and bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D. NEGATIVE: no text, no letters, no logos, no watermark, no UI, no photorealism, no 3D render, no ground shadow, no background scenery, no cropped limbs, no mining helmet, no pickaxe.
```
Pick pose — same prompt, replace "mid-walk pose with one foot forward, happy determined face" with:
```
standing still and reaching both paws forward to pluck tea leaves, a few leaves flying, focused cheerful face
```

#### C2 Barista — `char_barista_walk.png`, `char_barista_shake.png`
```
Full-body game sprite of a chubby cute Formosan black bear with a cream V-shaped chest mark, working as a bubble tea barista: pink apron, cream bandana, small towel over one shoulder. Side view facing right, mid-walk pose carrying a basket of tea leaves, cheerful face. Single character centred with generous padding, nothing else in frame. Transparent background (or plain solid white background if transparency is unsupported). STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood, Taiwanese tea-mountain and bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D. NEGATIVE: no text, no letters, no logos, no watermark, no UI, no photorealism, no 3D render, no ground shadow, no background scenery, no cropped limbs.
```
Shake pose — replace "mid-walk pose carrying a basket of tea leaves, cheerful face" with:
```
standing and energetically shaking a silver cocktail-style drink shaker above its head with both paws, motion lines, eyes squeezed happily shut
```

#### C3 Delivery rider on scooter — `char_rider.png`
```
Game sprite of a chubby cute Formosan black bear with a cream V-shaped chest mark riding a small round pink delivery scooter with a honey-gold insulated delivery box on the back, wearing a cream open-face helmet with goggles. Side view facing right, leaning forward slightly as if speeding off, joyful face, two short speed lines behind. Single subject centred with generous padding, nothing else in frame. Transparent background (or plain solid white background if transparency is unsupported). STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood, Taiwanese tea-mountain and bubble-tea-shop theme. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, outline brown #3A2516, tapioca black #2B1D14, strawberry pink #FF8FA3, honey gold #FFC83D. NEGATIVE: no text, no letters, no logos, no brand names, no watermark, no UI, no photorealism, no 3D render, no ground shadow, no background scenery, no license plate text.
```

#### C4 Managers (portrait busts for the manager slot) — `mgr_garden.png`, `mgr_bar.png`, `mgr_delivery.png`
Generate one, then attach it as a reference for the other two so they read as a set.
```
Square game portrait bust of a wise chubby Formosan black bear with a cream V-shaped chest mark and a short grey muzzle, the tea-garden manager: straw hat, round glasses, holding a clipboard, calm confident smile. Head and shoulders, three-quarter view, centred, inside a simple round cream badge frame with a thick dark-brown outline. Transparent background outside the badge (or plain solid white background if transparency is unsupported). STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, honey gold #FFC83D. NEGATIVE: no text, no letters, no logos, no watermark, no UI, no photorealism, no 3D render.
```
- `mgr_bar.png`: replace the role description with "the bar manager: cool pink headband, sleeves rolled up, holding a drink shaker, confident wink"
- `mgr_delivery.png`: replace with "the delivery manager: headset with microphone, honey-gold vest, holding a phone with a map, energetic grin"

### Props (transparent)

#### P1 Gondola — `prop_gondola.png`
```
Game sprite of a small cute red cable-car gondola hanging from a short cable arm, rounded cabin with big windows, a wicker basket full of fresh green tea leaves visible inside. Side view, centred, generous padding, nothing else in frame. Transparent background (or plain solid white background if transparency is unsupported). STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood. PALETTE: cream #FFF8EE, tea brown #C98A55, outline brown #3A2516, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB, plus a warm tomato red. NEGATIVE: no text, no letters, no logos, no watermark, no UI, no photorealism, no 3D render, no cable lines extending out of frame, no background scenery.
```

#### P2 Stock piles (3 fill states each) — `prop_leaves_1.png`, `prop_leaves_2.png`, `prop_leaves_3.png`, `prop_cups_1.png`, `prop_cups_2.png`, `prop_cups_3.png`
Ask for one sheet, then crop it into the six files:
```
Game prop sheet, six items in a neat 3×2 grid with lots of space between them, all the same scale. Top row: a wicker basket of fresh green tea leaves, small amount; the same basket half full; the same basket overflowing with a heap of leaves. Bottom row: a wooden tray with one bubble tea cup; the same tray with four cups; the same tray piled high with many cups. The cups are clear plastic with milk tea, black tapioca pearls and pink straws. Front side view. Transparent background (or plain solid white background if transparency is unsupported). STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size, cute and cozy mood. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3. NEGATIVE: no text, no letters, no logos, no watermark, no UI, no photorealism, no 3D render, no background scenery.
```

### Icons — `icon_sheet.png`, cropped into `icon_coin.png`, `icon_star.png`, `icon_leaf.png`, `icon_cup.png`, `icon_pearl.png`, `icon_moon.png`
```
Game UI icon sheet, six icons in a neat 3×2 grid with lots of space between them, all the same size, each centred in its cell: a shiny gold coin with a simple tea-leaf emblem; a plump golden star; a single fresh green tea leaf; a bubble tea cup with black pearls and a pink straw; one glossy black tapioca pearl with a white highlight; a crescent moon with a small sleeping cloud. Front view, bold readable silhouettes. Transparent background (or plain solid white background if transparency is unsupported). STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, subtle top-left lighting, clean and readable at small phone size. PALETTE: cream #FFF8EE, tea brown #C98A55, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no photorealism, no 3D render, no background.
```

---

## Priority P1 — polish (do these after P0 is in the game)

### K1 Title key art — `key_title.png` (portrait 9:16, opaque)
```
Vertical mobile game title screen illustration: a lush Taiwanese tea mountain at golden morning light, curving green tea terraces climbing up to cloud-wrapped peaks, a little red cable-car gondola gliding down the slope towards a charming bubble tea shop with a pink-and-cream awning at the foot of the mountain. In the foreground a chubby cute Formosan black bear with a cream V-shaped chest mark in a pink apron proudly holds up a giant bubble tea with a pink straw. The top third of the image is open sky with soft clouds, left empty for a logo. The bottom fifth is calm and simple for a start button. STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, warm top-left sunlight, cute and cozy mood. PALETTE: milk-tea beige #F6E7D2, cream #FFF8EE, tea brown #C98A55, dark tea #8A5532, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F, strawberry pink #FF8FA3, honey gold #FFC83D, sky blue #A8DCEB, misty mountain green #7FA88A. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no heavy gradients, no mining equipment.
```

### K2 Night shift — `key_night.png` (portrait 9:16, opaque; shown on the end-of-day / night-income screen)
```
Vertical mobile game illustration of the same Taiwanese tea mountain and small bubble tea shop at night: deep indigo sky, a big soft moon, stars, warm glowing lanterns along the tea terraces, the shop's windows glowing warmly, the little red gondola carrying a basket down the slope. In the foreground a wise chubby Formosan black bear with a cream V-shaped chest mark, wearing a straw hat and round glasses, sits at the shop counter counting a small pile of gold coins with a contented smile, a sleepy bear barista dozing beside him. The middle third is calm and slightly darker, left open for a results panel. STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step, warm lantern light against cool night, cozy peaceful mood. PALETTE: deep indigo #2E2A4F, lantern gold #FFC83D, cream #FFF8EE, tea brown #C98A55, outline brown #3A2516, strawberry pink #FF8FA3, matcha green #6DBB4F. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no UI, no photorealism, no 3D render, no mining equipment.
```

### K3 App icon — `app_icon.png` (1:1)
```
Mobile game app icon: the face of a chubby cute Formosan black bear with a cream V-shaped chest mark, happily sipping a bubble tea with a pink straw, a small green tea leaf tucked behind one ear, filling most of a rounded square, on a solid strawberry-pink background with a soft cream circle behind the head. Bold, simple, readable at 64 pixels. STYLE: flat 2D vector cartoon game art, chunky rounded shapes, thick dark-brown outlines (#3A2516), flat colour fills with one soft cel-shade step. PALETTE: strawberry pink #FF8FA3, cream #FFF8EE, tea brown #C98A55, outline brown #3A2516, tapioca black #2B1D14, matcha green #6DBB4F. NEGATIVE: no text, no letters, no logos, no watermark, no photorealism, no 3D render, no border, no app-store frame.
```

---

## Checklist

| # | File | Priority | Done |
|---|---|---|---|
| 0 | style_tile.png | P0 (reference) | ☐ |
| B1–B6 | band_terrace_1/2/3, band_terrace_locked, band_bar, band_storefront | P0 | ☐ |
| C1 | char_picker_walk, char_picker_pick | P0 | ☐ |
| C2 | char_barista_walk, char_barista_shake | P0 | ☐ |
| C3 | char_rider | P0 | ☐ |
| C4 | mgr_garden, mgr_bar, mgr_delivery | P0 | ☐ |
| P1 | prop_gondola | P0 | ☐ |
| P2 | prop_leaves_1–3, prop_cups_1–3 | P0 | ☐ |
| Icons | icon_coin/star/leaf/cup/pearl/moon | P0 | ☐ |
| K1–K3 | key_title, key_night, app_icon | P1 | ☐ |

**For the design document (素材來源與授權):** record the tool, model and version, date, and the tool's commercial-use terms for each batch. Keep the prompts (this file) as evidence.
