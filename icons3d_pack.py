"""Pack the turned frames into one sprite sheet per icon: python icons3d_pack.py IN_DIR OUT_DIR"""
import sys, glob, os
from PIL import Image
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); COLS = 7
for k in 'works about resume notes music contact games recycle'.split():
    fs = sorted(glob.glob(f'{src}/{k}-*.png')); assert len(fs) == 21, (k, len(fs))
    w = Image.open(fs[0]).width; sheet = Image.new('RGBA', (w*COLS, w*3))
    for i, f in enumerate(fs): sheet.paste(Image.open(f), (i % COLS*w, i//COLS*w))
    sheet.save(f'{out}/{k}.webp', quality=84, method=6)
    print(k, os.path.getsize(f'{out}/{k}.webp')//1024, 'KB')
