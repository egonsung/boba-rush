#!/usr/bin/env python3
"""
tools/assets.py — 美術素材處理（需要 Pillow：pip install pillow）

  python3 tools/assets.py shop master_tier1.png 1
      把一張 9:16 的 3/4 俯視店面圖裁成遊戲上半部用的 assets/bg_shop_t1.png（900×840）。
      裁切範圍固定（屋簷下 → 吧台底），所以每個翻修等級的圖構圖要一樣，遊戲裡的按鈕位置才對得上。

  python3 tools/assets.py shrink
      assets/ 裡超過 512px 的角色、道具、圖示縮到 512px（背景 bg_* 縮到寬 1080），並壓縮 PNG
"""
import sys
from pathlib import Path
from PIL import Image

ASSETS = Path(__file__).resolve().parent.parent / "assets"
# 店面裁切（佔原圖寬高的比例）：從第一張圖（1125×2000）量出來的 (0, 230, 1125, 1280)
SHOP_CROP = (0.0, 230 / 2000, 1.0, 1280 / 2000)
SHOP_SIZE = (900, 840)   # 跟 js/scene.js 的 SHOP_ASPECT 一致
BG_WIDTH = 1080
SPRITE_MAX = 512


def save(img, path):
    img.save(path, optimize=True)
    print(f"  {path.name:28s} {img.width}×{img.height}  {path.stat().st_size // 1024} KB")


def crop_shop(src, tier):
    img = Image.open(src).convert("RGB")
    ratio = img.height / img.width
    if abs(ratio - 16 / 9) > 0.08:
        print(f"  note: image ratio is 1:{ratio:.2f}, expected 9:16 (1:1.78). The crop may miss the counter; check the result.")
    w, h = img.size
    box = (round(w * SHOP_CROP[0]), round(h * SHOP_CROP[1]), round(w * SHOP_CROP[2]), round(h * SHOP_CROP[3]))
    save(img.crop(box).resize(SHOP_SIZE, Image.LANCZOS), ASSETS / f"bg_shop_t{tier}.png")


def shrink():
    for f in sorted(ASSETS.glob("*.png")):
        img = Image.open(f)
        limit = BG_WIDTH if f.name.startswith(("bg_", "key_")) else SPRITE_MAX
        if max(img.size) > limit:
            k = limit / max(img.size)
            img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
        save(img, f)


if __name__ == "__main__":
    if len(sys.argv) >= 4 and sys.argv[1] == "shop":
        crop_shop(sys.argv[2], int(sys.argv[3]))
    elif len(sys.argv) >= 2 and sys.argv[1] == "shrink":
        shrink()
    else:
        print(__doc__)
