#!/usr/bin/env python3
"""
tools/staff_frames.py — 員工動作圖（同一個角色的多張姿勢）→ 遊戲用的動作格（需要 Pillow + opencv-python-headless）

  python3 tools/staff_frames.py 角色名 姿勢=圖檔 [姿勢=圖檔 ...]
  例：python3 tools/staff_frames.py cashier idle=a.webp order=b.webp serve=c.webp
      python3 tools/staff_frames.py cust1 wait=a.webp drink=b.webp     （客人：排隊 / 拿到飲料）

1. 去掉去背後殘留的小雜點（只留最大的那一塊和附近的部分，例如手上的杯子）
2. 同一個角色的所有姿勢用「同一個裁切框」（全部姿勢的聯集），所以換姿勢時腳不會跳
3. 縮到高 600px → assets/char_<角色>_<姿勢>.webp
"""
import sys
from pathlib import Path
import numpy as np
import cv2
from PIL import Image

ASSETS = Path(__file__).resolve().parent.parent / "assets"
OUT_H = 600


def clean(img):
    a = np.array(img.getchannel("A"))
    n, lab, stats, _ = cv2.connectedComponentsWithStats((a > 20).astype(np.uint8), connectivity=8)
    if n <= 1:
        return img
    areas = stats[1:, cv2.CC_STAT_AREA]
    main = 1 + int(np.argmax(areas))
    x, y, w, h = stats[main, :4]
    keep = np.zeros(n, bool)
    keep[main] = True
    for i in range(1, n):   # 保留夠大、而且靠近主體的部分（杯子、雪克杯、鞋子的影子）
        xi, yi, wi, hi, ar = stats[i]
        near = xi < x + w + 40 and xi + wi > x - 40 and yi < y + h + 40 and yi + hi > y - 40
        if ar > 400 and near:
            keep[i] = True
    mask = keep[lab]
    arr = np.array(img)
    arr[..., 3] = np.where(mask, arr[..., 3], 0)
    return Image.fromarray(arr)


def main(name, pairs):
    imgs = {pose: clean(Image.open(f).convert("RGBA")) for pose, f in pairs}
    boxes = [im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox() for im in imgs.values()]
    box = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
    # 身高（原圖像素）：客人用這個保留彼此的高矮比例（柴犬、小孩比大人矮），見 js/scene.js 的 CAST.customers
    print(f"{name}: shared box {box}  figure height {box[3] - box[1]}px")
    for pose, im in imgs.items():
        c = im.crop(box)
        c = c.resize((round(c.width * OUT_H / c.height), OUT_H), Image.LANCZOS)
        out = ASSETS / f"char_{name}_{pose}.webp"
        c.save(out, "WEBP", quality=90, method=6)
        print(f"  → {out.name} {c.width}×{c.height}  {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) < 3 or any("=" not in a for a in sys.argv[2:]):
        print(__doc__)
    else:
        main(sys.argv[1], [a.split("=", 1) for a in sys.argv[2:]])
