#!/usr/bin/env python3
"""
tools/drink_art.py — 飲料菜單卡的圖（需要 Pillow + opencv-python-headless）

  python3 tools/drink_art.py 1=古早味紅茶.webp 2=珍珠奶茶.webp ... 6=凍頂烏龍奶蓋.webp

1. 去掉去背後殘留的小雜點（跟 tools/staff_frames.py 同一個方法）
2. 每杯都縮到「杯子一樣寬」：杯蓋邊緣是最寬的地方，六杯的蓋子都一樣大，所以看起來是同一種杯子
   （圓頂蓋比平蓋高，這是對的：寬度一樣，高度照原樣）
3. 全部放進同一個大小的透明畫布、底部對齊 → 卡片上用 object-fit: contain，六杯大小就一致
4. 存成 assets/drink_<n>.webp
"""
import sys
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from staff_frames import clean  # noqa: E402

ASSETS = Path(__file__).resolve().parent.parent / "assets"
CUP_W = 360      # 杯子（杯蓋）寬度，px
PAD = 8          # 四邊留白


def main(pairs):
    cups = {}
    for n, f in pairs:
        im = clean(Image.open(f).convert("RGBA"))
        box = im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
        c = im.crop(box)
        c = c.resize((CUP_W, round(c.height * CUP_W / c.width)), Image.LANCZOS)
        cups[n] = c
        print(f"drink_{n}: cup {box[2] - box[0]}×{box[3] - box[1]}px in source → {c.width}×{c.height}")
    H = max(c.height for c in cups.values()) + PAD * 2
    W = CUP_W + PAD * 2
    for n, c in cups.items():
        out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        out.paste(c, (PAD, H - PAD - c.height), c)   # 底部對齊
        path = ASSETS / f"drink_{n}.webp"
        out.save(path, "WEBP", quality=90, method=6)
        print(f"  → {path.name} {W}×{H}  {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) < 2 or any("=" not in a for a in sys.argv[1:]):
        print(__doc__)
    else:
        main([a.split("=", 1) for a in sys.argv[1:]])
