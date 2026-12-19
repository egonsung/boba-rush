#!/usr/bin/env python3
"""
tools/assets.py — 美術素材處理（需要 Pillow：pip install pillow）

  （店面圖層用 tools/shop_layers.py）

  python3 tools/assets.py shrink
      assets/ 裡超過 512px 的角色、道具、圖示縮到 512px（背景 bg_* 縮到寬 1080），並壓縮 PNG
"""
import sys
from pathlib import Path
from PIL import Image

ASSETS = Path(__file__).resolve().parent.parent / "assets"
BG_WIDTH = 1080
SPRITE_MAX = 512


def save(img, path):
    img.save(path, optimize=True)
    print(f"  {path.name:28s} {img.width}×{img.height}  {path.stat().st_size // 1024} KB")


def shrink():
    for f in sorted(ASSETS.glob("*.png")):   # 店面圖層是 .webp/.jpg，已經由 shop_layers.py 壓過
        img = Image.open(f)
        limit = BG_WIDTH if f.name.startswith(("bg_", "key_", "shop_")) else SPRITE_MAX
        if max(img.size) > limit:
            k = limit / max(img.size)
            img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
        save(img, f)


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "shrink":
        shrink()
    else:
        print(__doc__)
