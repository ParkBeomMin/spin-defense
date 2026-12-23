# 뮤즈 원본(map-bg.png, props.png) → assets/nation/*.webp. 사용: python3 build_art.py <원본 폴더> <출력 폴더>
import sys, numpy as np
from PIL import Image
src, out = sys.argv[1:3]
m = Image.open(f'{src}/map-bg.png').convert('RGB').resize((720, 1080), Image.LANCZOS); m.save(f'{out}/map.webp', quality=80, method=6)
a = np.asarray(m).astype(int); print('위아래 이음새 차이', abs(a[0] - a[-1]).mean().round(1), '/ 보통 이웃 줄', abs(a[1:] - a[:-1]).mean().round(1))
p = np.asarray(Image.open(f'{src}/props.png').convert('RGB')).astype(float); h = p.shape[0] // 2
for n, x, y, H in (('crown', 0, 0, 120), ('pole', 1, 0, 440), ('stone', 0, 1, 64), ('mark', 1, 1, 128)):
    c = p[y*h:(y+1)*h, x*h:(x+1)*h]; r, g, b = c[..., 0], c[..., 1], c[..., 2]
    k = np.clip((np.minimum(r, b) - g - 90) / 150, 0, 1); al = 1 - k          # 순수 분홍일수록 투명
    al[(np.abs(r - b) > 70)] = 1
    rgb = np.where(al[..., None] > .02, (c - (1 - al[..., None]) * [255, 0, 255]) / np.maximum(al[..., None], .02), 0).clip(0, 255)
    im = Image.fromarray(np.dstack([rgb, al * 255]).astype('uint8'), 'RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    im = im.resize((max(1, round(im.width * H / im.height)), H), Image.LANCZOS); im.save(f'{out}/{n}.webp', quality=88, method=6); print(n, im.size)
