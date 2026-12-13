"""生成 PWA 图标（无需运行，除非想改图标重新生成）。"""
import os
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ICONS = os.path.join(HERE, "icons")
os.makedirs(ICONS, exist_ok=True)

TOP = np.array([92.0, 140.0, 255.0])   # #5C8CFF
BOT = np.array([124.0, 84.0, 255.0])   # #7C54FF


def make_icon(size):
    ys = np.linspace(0.0, 1.0, size)
    rows = (TOP[None, :] + (BOT - TOP)[None, :] * ys[:, None]).astype(np.uint8)
    arr = np.repeat(rows[:, None, :], size, axis=1)
    im = Image.fromarray(arr, "RGB").convert("RGBA")

    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.23), fill=255)

    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(im, (0, 0), mask)

    dr = ImageDraw.Draw(out)
    # 播放三角形
    tri = [(0.30, 0.32), (0.30, 0.68), (0.56, 0.50)]
    dr.polygon([(p[0] * size, p[1] * size) for p in tri], fill=(255, 255, 255, 255))
    # 右侧两道“加速”折线
    w = max(2, int(size * 0.055))
    c1 = [(0.615, 0.37), (0.695, 0.50), (0.615, 0.63)]
    c2 = [(0.735, 0.37), (0.815, 0.50), (0.735, 0.63)]
    for c in (c1, c2):
        pts = [(p[0] * size, p[1] * size) for p in c]
        dr.line(pts, fill=(255, 255, 255, 255), width=w, joint="curve")
    return out


make_icon(512).save(os.path.join(ICONS, "icon-512.png"))
make_icon(192).save(os.path.join(ICONS, "icon-192.png"))
make_icon(180).save(os.path.join(ICONS, "apple-touch-icon.png"))
print("icons generated:", sorted(os.listdir(ICONS)))
