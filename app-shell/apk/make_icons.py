import os, sys
from PIL import Image
src = Image.open(sys.argv[1]).convert('RGBA')
res = sys.argv[2]
sizes = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
for d, s in sizes.items():
    p = os.path.join(res, 'mipmap-' + d)
    os.makedirs(p, exist_ok=True)
    ic = src.resize((s, s), Image.LANCZOS)
    ic.save(os.path.join(p, 'ic_launcher.png')); ic.save(os.path.join(p, 'ic_launcher_round.png'))
    fs = int(s * 108 / 48)
    fg = Image.new('RGBA', (fs, fs), (0, 0, 0, 0)); inner = int(fs * 0.62)
    fg.paste(src.resize((inner, inner), Image.LANCZOS), ((fs - inner) // 2, (fs - inner) // 2))
    fg.save(os.path.join(p, 'ic_launcher_foreground.png'))
bg = os.path.join(res, 'values', 'ic_launcher_background.xml')
if os.path.exists(bg):
    open(bg, 'w').write('<?xml version="1.0" encoding="utf-8"?><resources><color name="ic_launcher_background">#0B0F1E</color></resources>')
