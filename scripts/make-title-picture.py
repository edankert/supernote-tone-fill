#!/usr/bin/env python3
"""Makes the InkHub title picture for Tone Fill (1100 x 1095, white, Helvetica).

Usage: make_title_picture.py CROP_IMAGE [OUT_PNG] [--box x0,y0,x1,y1]
  CROP_IMAGE  the picture shown in the frame (a tablet screenshot, say)
  OUT_PNG     default: docs/images/inkhub-title-picture.png in the Tone Fill repo
  --box       optional crop of CROP_IMAGE, in its own pixels
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:]]
box = None
if "--box" in args:
    i = args.index("--box")
    box = tuple(int(v) for v in args[i + 1].split(","))
    del args[i:i + 2]
if not args:
    sys.exit(__doc__)
crop_path = args[0]
out_path = args[1] if len(args) > 1 else REPO + "/docs/images/inkhub-title-picture.png"

W, H = 1100, 1095
HELV = "/System/Library/Fonts/Helvetica.ttc"
def font(size, bold=False):
    return ImageFont.truetype(HELV, size, index=1 if bold else 0)

TITLE = "Tone Fill"
SUB = "Manga-style tone for Supernote, made of lines and dots"
BULLETS = [
    ("Shape tone", " fills a lassoed outline with tone, on a layer of its own."),
    ("Edge tone", " puts tone beside lassoed lines: the shaded side of a form, or a cast shadow."),
    ("Patterns:", " lines, crossed lines, dots, solid and more, with density and size to set."),
    ("Shading", " with a fade and a light, so a form looks round."),
    ("Background colour", " under the marks, in a pen shade."),
    ("Each area", " inside a drawing can be shaded as its own form."),
    ("Replace or add:", " new tone takes the place of the old, or is added to it."),
]

img = Image.new("RGB", (W, H), "white")
d = ImageDraw.Draw(img)

ft = font(84, True)
d.text((W // 2, 84), TITLE, font=ft, fill="black", anchor="mm")
fs = font(31)
d.text((W // 2, 160), SUB, font=fs, fill=(77, 77, 77), anchor="mm")

# framed crop
fx0, fy0, fx1, fy1 = 52, 206, 1048, 486
src = Image.open(crop_path).convert("RGB")
if box:
    src = src.crop(box)
bw, bh = fx1 - fx0 - 24, fy1 - fy0 - 24
s = min(bw / src.width, bh / src.height)
src = src.resize((max(1, round(src.width * s)), max(1, round(src.height * s))), Image.LANCZOS)
d.rectangle([fx0, fy0, fx1, fy1], outline="black", width=5)
img.paste(src, ((fx0 + fx1 - src.width) // 2, (fy0 + fy1 - src.height) // 2))

# bullets with a bold lead
fb, fr = font(33, True), font(33)
x_dot, x_text, x_right = 56, 92, 1048
y = 530
LINE = 42
for lead, rest in BULLETS:
    words = [(w, True) for w in lead.split()] + [(w, False) for w in rest.split()]
    lines, cur, curw = [], [], 0
    space = d.textlength(" ", font=fr)
    for w, b in words:
        wl = d.textlength(w, font=fb if b else fr)
        if cur and x_text + curw + space + wl > x_right:
            lines.append(cur); cur, curw = [], 0
        curw += (space if cur else 0) + wl
        cur.append((w, b, wl))
    lines.append(cur)
    d.ellipse([x_dot, y + 10, x_dot + 14, y + 24], fill="black")
    for li, ln in enumerate(lines):
        x = x_text
        for w, b, wl in ln:
            d.text((x, y), w, font=fb if b else fr, fill="black")
            x += wl + space
        y += LINE
    y += 16
print("text ends at y =", y, "of", H)
img.save(out_path)
print("wrote", out_path)
