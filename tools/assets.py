#!/usr/bin/env python3
"""
tools/assets.py — 美術素材處理（需要 Pillow：pip install pillow）

  python3 tools/assets.py slice master_tier1.png 1
      把一張 9:16 的整店剖面圖切成遊戲用的三張背景：
      上 25% → assets/bg_store_t1.png、中 25% → assets/bg_prep_t1.png、下 50% → assets/bg_stations_t1.png

  python3 tools/assets.py shrink
      assets/ 裡超過 512px 的角色、道具、圖示縮到 512px（背景 bg_* 縮到寬 1080），並壓縮 PNG
"""
import sys
from pathlib import Path
from PIL import Image

ASSETS = Path(__file__).resolve().parent.parent / "assets"
ZONES = [("store", 0.00, 0.25), ("prep", 0.25, 0.50), ("stations", 0.50, 1.00)]   # 跟 css .scene 的 25fr 25fr 50fr 一致
BG_WIDTH = 1080
SPRITE_MAX = 512


def save(img, path):
    img.save(path, optimize=True)
    print(f"  {path.name:28s} {img.width}×{img.height}  {path.stat().st_size // 1024} KB")


def slice_master(src, tier):
    img = Image.open(src).convert("RGB")
    if img.width != BG_WIDTH:
        img = img.resize((BG_WIDTH, round(img.height * BG_WIDTH / img.width)), Image.LANCZOS)
    h = img.height
    ratio = h / img.width
    if abs(ratio - 16 / 9) > 0.08:
        print(f"  note: image ratio is 1:{ratio:.2f}, expected 9:16 (1:1.78). Zones are cut by percentage anyway.")
    for zone, a, b in ZONES:
        save(img.crop((0, round(h * a), img.width, round(h * b))), ASSETS / f"bg_{zone}_t{tier}.png")


def shrink():
    for f in sorted(ASSETS.glob("*.png")):
        img = Image.open(f)
        limit = BG_WIDTH if f.name.startswith(("bg_", "key_")) else SPRITE_MAX
        if max(img.size) > limit:
            k = limit / max(img.size)
            img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
        save(img, f)


if __name__ == "__main__":
    if len(sys.argv) >= 4 and sys.argv[1] == "slice":
        slice_master(sys.argv[2], int(sys.argv[3]))
    elif len(sys.argv) >= 2 and sys.argv[1] == "shrink":
        shrink()
    else:
        print(__doc__)
