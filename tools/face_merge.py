# 표정 얼굴을 원본 위치에 맞춰 합성한다.
# 1) 그려진 표정 크롭을 원본 크롭 크기로 맞춤  2) 이동/확대를 탐색해 가장 잘 겹치는 위치를 찾음
# 3) 바뀐 부분만 부드러운 마스크로 원본 텍스처에 덮어씀
import sys, os
from PIL import Image, ImageChops, ImageStat, ImageFilter, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
CROPS = {'sword': (150, 130, 350, 280), 'bow': (150, 105, 320, 250), 'magic': (165, 125, 325, 285), 'ice': (150, 110, 310, 255),
         'goblin': (165, 115, 355, 280), 'skeleton': (125, 140, 305, 285), 'boss': (215, 105, 395, 265),
         'bard': (140, 150, 290, 260), 'ninja': (180, 140, 330, 250), 'storm': (150, 120, 300, 230),
         'dwarf': (205, 100, 365, 230), 'alch': (125, 115, 275, 245), 'sniper': (180, 135, 310, 240), 'cat': (175, 145, 325, 265), 'bomber': (118, 115, 262, 228), 'chrono': (62, 118, 212, 238), 'pioneer': (90, 105, 215, 228), 'hunter': (98, 92, 218, 212), 'breaker': (88, 108, 208, 218)}

def tf(im, s, dx, dy):
    W, H = im.size; cx, cy = W / 2, H / 2
    return im.transform(im.size, Image.AFFINE, (1 / s, 0, cx - (cx + dx) / s, 0, 1 / s, cy - (cy + dy) / s), resample=Image.BILINEAR, fillcolor=(255, 255, 255))

def score(a, b):
    d = ImageChops.difference(a, b).point(lambda v: min(v, 50))
    return ImageStat.Stat(d).mean[0]

def align(orig, edit):
    o = orig.convert('L'); e = edit
    best = (1e9, 1, 0, 0)
    small = lambda im: im.resize((im.size[0] // 2, im.size[1] // 2), Image.BILINEAR)
    os_ = small(o)
    for s in [0.92 + 0.02 * i for i in range(9)]:
        for dx in range(-12, 13, 2):
            for dy in range(-12, 13, 2):
                sc = score(os_, small(tf(e, s, dx, dy).convert('L')))
                if sc < best[0]: best = (sc, s, dx, dy)
    _, s0, dx0, dy0 = best
    for s in [s0 - 0.01, s0, s0 + 0.01]:
        for dx in range(dx0 - 2, dx0 + 3):
            for dy in range(dy0 - 2, dy0 + 3):
                sc = score(o, tf(e, s, dx, dy).convert('L'))
                if sc < best[0]: best = (sc, s, dx, dy)
    return best

def merge(key, expr, base_path, out_path, crop=None):
    base = Image.open(base_path).convert('RGBA')
    if crop is None: crop = (0, 0, base.size[0], base.size[1])
    oc = base.crop(crop); W, H = oc.size
    ow = Image.new('RGBA', oc.size, (255, 255, 255, 255)); ow.alpha_composite(oc); ow = ow.convert('RGB')
    raw = Image.open(os.path.join(HERE, 'faces', f'{key}_{expr}_raw.png')).convert('RGB').resize((W, H), Image.LANCZOS)
    sc, s, dx, dy = align(ow, raw)
    ed = tf(raw, s, dx, dy)
    # 바뀐 부분 마스크
    diff = ImageChops.difference(ow, ed).convert('L').point(lambda v: 255 if v > 38 else 0)
    diff = diff.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))  # 잡티 제거
    diff = diff.filter(ImageFilter.MaxFilter(9))  # 넓히기
    # 가장자리(크롭 경계) 근처는 쓰지 않음: 중앙 타원 안으로 제한
    lim = Image.new('L', (W, H), 0); ImageDraw.Draw(lim).ellipse((W * 0.1, H * 0.1, W * 0.9, H * 0.95), fill=255)
    lim = lim.filter(ImageFilter.GaussianBlur(4))
    m = ImageChops.multiply(diff.filter(ImageFilter.GaussianBlur(3)), lim)
    comp = Image.composite(ed, ow, m).convert('RGBA')
    comp.putalpha(oc.split()[3])
    out = base.copy(); out.paste(comp, crop[:2])
    out.save(out_path)
    cover = ImageStat.Stat(m).mean[0] / 255
    print(f'{key}_{expr}: score={sc:.2f} scale={s:.2f} dx={dx} dy={dy} mask={cover:.2f}')
    return comp

if __name__ == '__main__':
    jobs = [a.split(':') for a in sys.argv[1:]]
    prev = []
    for key, expr in jobs:
        if key == 'slime':
            comp = merge(key, expr, os.path.join(HERE, '..', 'assets', 'slime.png'), os.path.join(HERE, '..', 'assets', f'slime_{expr}.png'))
        else:
            comp = merge(key, expr, os.path.join(HERE, 'rig-src', f'{key}.png'), os.path.join(HERE, 'rig-src', f'{key}_{expr}.png'), CROPS[key])
        prev.append(comp)
    # 미리보기 시트
    Wt = sum(p.size[0] for p in prev) + 6 * len(prev); Ht = max(p.size[1] for p in prev)
    sh = Image.new('RGBA', (Wt, Ht), (60, 60, 80, 255)); x = 0
    for p in prev: sh.alpha_composite(p, (x, 0)); x += p.size[0] + 6
    sh.save('/Users/bmpark/.aside/u/0/sessions/2026-11-16_y7fVYIyb4OLftMJj/tmp/face_merged.png')
