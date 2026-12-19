#!/usr/bin/env python3
"""
tools/shop_layers.py — 把「拆開的店面素材」變成遊戲用的圖層（需要 Pillow + opencv-python-headless）

為什麼：第一張整店圖有文字招牌，又沒辦法單獨換家具。拆成「空房間 + 一件件家具（透明背景）」之後，
  1. 圖裡沒有文字招牌
  2. 翻修可以只換某一件（例如 shop_counter_t2.webp），不用整張重畫
  3. 角色可以前後排序：客人在櫃台後面、店員在櫃台前面

用法：
  python3 tools/shop_layers.py add 原圖.jpg 素材.png 名稱 [名稱2 素材2 ...]
      在原圖裡找出素材的位置與大小（模板比對），縮到跟房間同比例，存成 assets/shop_<名稱>.webp，
      位置寫進 tools/shop_layers.json，再重新產生 js/shop_layers.js 與開始畫面 assets/key_title.jpg
  python3 tools/shop_layers.py room 空房間.jpg [等級]
      空房間（跟原圖同尺寸 9:16）→ assets/shop_room.jpg（裁成遊戲上半部的範圍）；給等級 2–4 → shop_room_t<等級>.jpg（翻修）
  python3 tools/shop_layers.py tier 編輯過的素材.png 名稱 等級
      翻修版的某一件（例如櫃台）→ 縮到跟原本那一層一樣大 → assets/shop_<名稱>_t<等級>.webp，位置沿用
  python3 tools/shop_layers.py build
      只重新產生 js/shop_layers.js 與 assets/key_title.jpg

座標全部是「原圖像素」（1125×2000），遊戲再換算成百分比。
"""
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
DATA = ROOT / "tools" / "shop_layers.json"
OUT_JS = ROOT / "js" / "shop_layers.js"

FULL = (1125, 2000)          # 原圖尺寸
CROP = (0, 230, 1125, 1280)  # 遊戲上半部顯示的範圍（屋簷下 → 吧台底），跟 js/scene.js 的 SPOTS 對應


def load():
    return json.loads(DATA.read_text()) if DATA.exists() else {"layers": {}}


def save_data(d):
    DATA.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n")


def match(original, part_path):
    """多尺度模板比對（只比對素材不透明的部分）。回傳原圖座標 (x, y, w, h, scale)。"""
    import cv2
    import numpy as np
    orig = cv2.imread(str(original))
    if (orig.shape[1], orig.shape[0]) != FULL:
        orig = cv2.resize(orig, FULL, interpolation=cv2.INTER_AREA)
    part = cv2.imread(str(part_path), cv2.IMREAD_UNCHANGED)
    if part.shape[2] != 4:
        sys.exit(f"{part_path}: needs a transparent background (RGBA)")
    k = 0.5   # 半解析度比對，比較快
    o = cv2.resize(orig, None, fx=k, fy=k, interpolation=cv2.INTER_AREA).astype(np.float32)
    best = None
    for s in np.arange(0.25, 1.30, 0.01):
        w, h = int(part.shape[1] * s * k), int(part.shape[0] * s * k)
        if w < 8 or h < 8 or w >= o.shape[1] or h >= o.shape[0]:
            continue
        t = cv2.resize(part, (w, h), interpolation=cv2.INTER_AREA)
        m = (t[:, :, 3] > 128).astype(np.float32)
        r = cv2.matchTemplate(o, t[:, :, :3].astype(np.float32), cv2.TM_SQDIFF, mask=cv2.merge([m, m, m])) / (m.sum() * 3)
        mn, _, loc, _ = cv2.minMaxLoc(r)
        if best is None or mn < best[0]:
            best = (mn, s, loc, w, h)
    mn, s, loc, w, h = best
    print(f"  match error {mn:.0f} (under ~1200 looked right for the first set)")
    return round(loc[0] / k), round(loc[1] / k), round(w / k), round(h / k), round(float(s), 3)


def add(original, pairs):
    d = load()
    for part, name in pairs:
        print(f"{name}: {part}")
        x, y, w, h, s = match(original, part)
        img = Image.open(part).convert("RGBA").resize((w, h), Image.LANCZOS)
        out = ASSETS / f"shop_{name}.webp"
        img.save(out, "WEBP", quality=90, method=6)
        d["layers"][name] = {"file": out.name, "x": x, "y": y, "w": w, "h": h}
        print(f"  → {out.name} at x {x} y {y} size {w}×{h} (scale {s})  {out.stat().st_size // 1024} KB")
    save_data(d)
    build()


def room(path, tier=None):
    img = Image.open(path).convert("RGB")
    if img.size != FULL:
        img = img.resize(FULL, Image.LANCZOS)
    out = ASSETS / (f"shop_room_t{tier}.jpg" if tier else "shop_room.jpg")
    img.crop(CROP).save(out, quality=86, optimize=True)
    if not tier:
        img.save(ROOT / "tools" / "shop_room_full.jpg", quality=86, optimize=True)   # 給開始畫面合成用
    print(f"  → {out.name} {CROP[2] - CROP[0]}×{CROP[3] - CROP[1]}  {out.stat().st_size // 1024} KB")
    build()


def tier_part(path, name, tier):
    L = load()["layers"].get(name)
    if not L:
        sys.exit(f"no layer named {name}; known: {', '.join(load()['layers'])}")
    img = Image.open(path).convert("RGBA")
    box = img.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox()
    img = img.crop(box).resize((L["w"], L["h"]), Image.LANCZOS)   # 跟原本那一層同大小、同位置
    out = ASSETS / f"shop_{name}_t{tier}.webp"
    img.save(out, "WEBP", quality=90, method=6)
    print(f"  → {out.name} {L['w']}×{L['h']} at x {L['x']} y {L['y']}  {out.stat().st_size // 1024} KB")


def build():
    d = load()
    layers = sorted(d["layers"].items(), key=lambda kv: kv[1]["y"] + kv[1]["h"])
    js = ["// 由 tools/shop_layers.py 產生，不要手改。座標 = 原圖像素（1125×2000）；crop = 遊戲顯示的範圍。",
          f"export const SHOP_FULL = {{ w: {FULL[0]}, h: {FULL[1]} }};",
          f"export const SHOP_CROP = {{ x: {CROP[0]}, y: {CROP[1]}, w: {CROP[2] - CROP[0]}, h: {CROP[3] - CROP[1]} }};",
          "export const SHOP_LAYERS = ["]
    for name, L in layers:
        js.append(f"  {{ id: '{name}', file: '{L['file']}', x: {L['x']}, y: {L['y']}, w: {L['w']}, h: {L['h']} }},")
    js.append("];")
    OUT_JS.write_text("\n".join(js) + "\n")
    print(f"wrote {OUT_JS.relative_to(ROOT)} ({len(layers)} layers)")
    full = ROOT / "tools" / "shop_room_full.jpg"
    if full.exists():   # 開始畫面：整張 9:16（含畫面外的備料台），沒有文字招牌
        canvas = Image.open(full).convert("RGBA")
        for name, L in layers:
            canvas.alpha_composite(Image.open(ASSETS / L["file"]).convert("RGBA"), (L["x"], L["y"]))
        out = ASSETS / "key_title.jpg"
        canvas.convert("RGB").save(out, quality=84, optimize=True)
        print(f"wrote assets/{out.name}  {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) >= 4 and a[0] == "add" and len(a[2:]) % 2 == 0:
        add(a[1], list(zip(a[2::2], a[3::2])))
    elif len(a) in (2, 3) and a[0] == "room":
        room(a[1], int(a[2]) if len(a) == 3 else None)
    elif len(a) == 4 and a[0] == "tier":
        tier_part(a[1], a[2], int(a[3]))
    elif a == ["build"]:
        build()
    else:
        print(__doc__)
