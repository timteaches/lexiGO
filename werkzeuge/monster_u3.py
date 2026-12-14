# Platzhalter-Bilder (Vorschläge) für die Monster von Unidad 3 – einfache Pixelfiguren, Blick nach links.
# Kampf: s1/s2 80×80, s3 96×96 · Welt: 24×26. Aufruf: python3 werkzeuge/monster_u3.py (schreibt grafik/monster/*.png)
from PIL import Image, ImageDraw
import os, math
OUT = (28, 21, 48, 255)
def hx(h, f=1.0):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) for i in (0, 2, 4)]
    c = [min(255, int(v + (255 - v) * (f - 1))) if f > 1 else int(v * f) for v in c]
    return tuple(c) + (255,)
class P:
    def __init__(s, w, h): s.im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def ell(s, cx, cy, rx, ry, col, shade=True):
        if rx < 0.6 or ry < 0.6: s.d.point((round(cx), round(cy)), hx(col)); return
        box = lambda dx, dy, k: [round(cx - rx * k + dx), round(cy - ry * k + dy), max(round(cx - rx * k + dx), round(cx + rx * k + dx)), max(round(cy - ry * k + dy), round(cy + ry * k + dy))]
        if shade:
            s.d.ellipse(box(0, 0, 1), fill=hx(col, 0.72))
            s.d.ellipse(box(-max(1, rx * 0.08), -max(1, ry * 0.12), 0.9), fill=hx(col))
            if rx > 3: s.d.ellipse(box(-rx * 0.32, -ry * 0.38, 0.38), fill=hx(col, 1.28))
        else: s.d.ellipse(box(0, 0, 1), fill=hx(col))
    def rect(s, x, y, w, h, col):
        x0, y0 = round(x), round(y); x1, y1 = max(x0, round(x + w - 1)), max(y0, round(y + h - 1)); s.d.rectangle([x0, y0, x1, y1], fill=hx(col))
    def poly(s, pts, col): s.d.polygon([(round(a), round(b)) for a, b in pts], fill=hx(col))
    def auge(s, x, y, r):
        r = max(1, r); s.ell(x, y, r, r * 1.1, '#ffffff', False); s.ell(x - r * 0.25, y + r * 0.1, max(0.7, r * 0.55), max(0.7, r * 0.65), '#1c1530', False)
        s.d.point((round(x - r * 0.45), round(y - r * 0.35)), (255, 255, 255, 255))
    def umriss(s):
        im = s.im; w, h = im.size; px = im.load(); src = im.copy().load(); add = []
        for y in range(h):
            for x in range(w):
                if src[x, y][3] > 0: continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    a, b = x + dx, y + dy
                    if 0 <= a < w and 0 <= b < h and src[a, b][3] > 0: add.append((x, y)); break
        for x, y in add: px[x, y] = OUT
        return im

def lion(p, W, H, st, k):
    g = H - 3  # Boden
    s = [0, 0.62, 0.8, 0.95][st] * k
    body = '#e8a83a'; mane = ['#e8a83a', '#c8702a', '#b05a22', '#9a4a1e'][st]
    # Schwanz
    for i in range(12):
        t = i / 11; p.ell(W * 0.5 + s * (22 + t * 16), g - s * (14 + math.sin(t * 3) * 10), max(1, s * 1.6), max(1, s * 1.6), body, False)
    p.ell(W * 0.5 + s * 38, g - s * 22, s * 3.5, s * 3.5, mane)
    # Beine hinten, Körper, Beine vorn
    for dx in (14, 20): p.rect(W * 0.5 + s * dx - s * 2.5, g - s * 12, s * 5, s * 12, '#c88a2a')
    p.ell(W * 0.5 + s * 10, g - s * 16, s * 18, s * 11, body)
    for dx in (-2, 5): p.rect(W * 0.5 + s * dx - s * 2.6, g - s * 11, s * 5.2, s * 11, body); p.rect(W * 0.5 + s * dx - s * 3, g - s * 2, s * 6, s * 2, '#f6dcae')
    # Mähne (Stufe 2/3: mit Bilderrahmen)
    hx0, hy0 = W * 0.5 - s * 8, g - s * (26 + st * 2)
    mr = s * (9 + st * 3.5)
    for a in range(14):
        ang = a / 14 * math.pi * 2; p.ell(hx0 + math.cos(ang) * mr * 0.78, hy0 + math.sin(ang) * mr * 0.78, mr * 0.42, mr * 0.42, mane)
    p.ell(hx0, hy0, mr * 0.9, mr * 0.9, mane)
    if st >= 2:
        frames = [(-0.95, -0.35), (0.85, -0.55), (0.2, -1.0), (-0.6, 0.7)] + ([(1.0, 0.35), (-0.2, 1.05)] if st == 3 else [])
        for i, (fx, fy) in enumerate(frames):
            cx, cy, fw = hx0 + fx * mr * 0.95, hy0 + fy * mr * 0.95, s * (3.2 + st * 0.6)
            p.rect(cx - fw, cy - fw, fw * 2, fw * 2 * 1.15, '#c9a03a'); p.rect(cx - fw + 1, cy - fw + 1, fw * 2 - 2, fw * 2 * 1.15 - 2, ['#bfe6f8', '#ffd9b0', '#cde8c0', '#f6d8e8', '#ffe8a0', '#bfe6f8'][i])
            p.ell(cx, cy - fw * 0.1, fw * 0.35, fw * 0.35, '#a8714c', False)
    if st == 3:
        for i in range(7): ang = -math.pi * (0.1 + i * 0.13); p.ell(hx0 + math.cos(ang) * mr * 1.25, hy0 + math.sin(ang) * mr * 1.25, s * 2.4, s * 1.6, '#5aa84a')
    # Kopf
    p.ell(hx0 - s * 1, hy0 + s * 1, s * 8.5, s * 8, body)
    p.ell(hx0 - s * 6, hy0 + s * 4, s * 4.5, s * 3.2, '#f6dcae'); p.ell(hx0 - s * 9.2, hy0 + s * 2.4, s * 1.6, s * 1.2, '#3a2216', False)
    p.ell(hx0 + s * 4, hy0 - s * 7, s * 2.6, s * 2.6, body); p.auge(hx0 - s * 3.5, hy0 - s * 1.5, s * 1.9)
    p.d.line([(round(hx0 - s * 8), round(hy0 + s * 6)), (round(hx0 - s * 4), round(hy0 + s * 6.5))], fill=hx('#7a3a20'))

def kuh(p, W, H, st, k):
    g = H - 3; s = [0, 0.6, 0.78, 0.94][st] * k; base = '#f4efe4'
    spots = ['#ff8fb1', '#7fc0f0', '#ffd23f', '#9b5de5', '#62c370']
    for dx in (16, 23): p.rect(W * 0.5 + s * dx - s * 2.5, g - s * 13, s * 5, s * 13, '#d8d0c0')
    p.ell(W * 0.5 + s * 10, g - s * 18, s * 19, s * 11.5, base)
    for i in range(3 + st * 2):
        a = (i * 2.3) % 6.2; p.ell(W * 0.5 + s * (6 + math.cos(a) * 11), g - s * (19 + math.sin(a) * 6), s * (2.5 + (i % 3)), s * (2 + (i % 2)), spots[i % len(spots)])
    for dx in (-2, 5): p.rect(W * 0.5 + s * dx - s * 2.6, g - s * 12, s * 5.2, s * 12, base); p.rect(W * 0.5 + s * dx - s * 2.6, g - s * 2.5, s * 5.2, s * 2.5, '#5a4034')
    p.ell(W * 0.5 + s * 26, g - s * 14, s * 4, s * 3, '#ffb4c8')
    for i in range(8): p.ell(W * 0.5 + s * (29 + i * 0.9), g - s * (22 - i * 1.5), s * 1.1, s * 1.1, base, False)
    hx0, hy0 = W * 0.5 - s * 10, g - s * 25
    if st >= 2:
        for sg in (-1, 1): p.poly([(hx0 + sg * s * 4, hy0 - s * 7), (hx0 + sg * s * (8 + st), hy0 - s * (12 + st * 1.5)), (hx0 + sg * s * 6, hy0 - s * 6)], '#f3e2b4')
    p.ell(hx0 + s * 6, hy0 - s * 3, s * 3.2, s * 2, base)
    p.ell(hx0, hy0, s * 7.5, s * 7.5, base); p.ell(hx0 + s * 2, hy0 - s * 3, s * 3, s * 2.5, spots[0])
    p.ell(hx0 - s * 4.5, hy0 + s * 4, s * 5, s * 3.6, '#ffc2d2'); p.ell(hx0 - s * 7, hy0 + s * 4, s * 0.9, s * 0.9, '#7a3a4a', False); p.ell(hx0 - s * 3.5, hy0 + s * 4.3, s * 0.9, s * 0.9, '#7a3a4a', False)
    p.auge(hx0 - s * 2.5, hy0 - s * 1.5, s * 1.8)
    if st >= 2: p.rect(hx0 + s * 1, hy0 + s * 7, s * 4, s * 1.5, '#c8432e'); p.ell(hx0 + s * 3, hy0 + s * 10, s * 2.2, s * 2.4, '#ffd23f')
    if st == 3:
        for i in range(6): p.ell(hx0 - s * 5 + i * s * 2.8, hy0 - s * 8 - (i % 2) * s, s * 1.6, s * 1.6, ['#ff6b8a', '#ffd23f', '#ffffff'][i % 3])

def hund(p, W, H, st, k):
    g = H - 3; s = [0, 0.62, 0.8, 0.95][st] * k; fell = ['#c8843a', '#c8843a', '#b06a2a', '#9a5a26'][st]; hell = '#f3d2a0'
    for i in range(6): p.ell(W * 0.5 + s * (20 + i * 1.6), g - s * (16 + i * 2.2), s * (2.2 + st * 0.4), s * (2.2 + st * 0.4), fell)
    for dx in (12, 18): p.rect(W * 0.5 + s * dx - s * 2.8, g - s * 11, s * 5.6, s * 11, fell)
    p.ell(W * 0.5 + s * 8, g - s * 15, s * (15 + st), s * (10 + st * 0.6), fell)
    if st >= 2:
        for i in range(8): p.ell(W * 0.5 + s * (-4 + i * 3), g - s * (22 + (i % 2) * 2), s * 2.6, s * 2.2, fell)
    p.ell(W * 0.5 + s * 4, g - s * 12, s * 7, s * 5, hell)
    for dx in (-2, 4): p.rect(W * 0.5 + s * dx - s * 2.8, g - s * 11, s * 5.6, s * 11, fell); p.ell(W * 0.5 + s * dx, g - s * 1.5, s * 3.2, s * 1.8, hell)
    hx0, hy0 = W * 0.5 - s * 9, g - s * (23 + st)
    p.ell(hx0 + s * 5, hy0 - s * 2, s * 3.6, s * 6.5, '#6e4425'); p.ell(hx0, hy0, s * 8, s * 7.2, fell); p.ell(hx0 - s * 6, hy0 + s * 2.5, s * 5, s * 3.4, hell)
    p.ell(hx0 - s * 10, hy0 + s * 1, s * 1.8, s * 1.4, '#2a1a14', False); p.auge(hx0 - s * 2, hy0 - s * 2, s * 1.9)
    p.rect(hx0 - s * 9, hy0 + s * 5, s * 3, s * 2.4, '#ff7a8a')
    if st >= 2: p.rect(hx0 + s * 2, hy0 + s * 6, s * 6, s * 2, '#2d63b3'); p.ell(hx0 + s * 5, hy0 + s * 9, s * 1.6, s * 1.6, '#ffd23f')
    # Spielzeug im Maul
    if st == 1: p.rect(hx0 - s * 14, hy0 + s * 4, s * 7, s * 2, '#f6f1e6'); p.ell(hx0 - s * 14, hy0 + s * 5, s * 1.8, s * 1.8, '#f6f1e6')
    if st == 2: p.ell(hx0 - s * 12, hy0 + s * 6, s * 3.4, s * 3.4, '#e8424a'); p.d.line([(round(hx0 - s * 15), round(hy0 + s * 6)), (round(hx0 - s * 9), round(hy0 + s * 6))], fill=hx('#ffffff'))
    if st == 3:
        for i in range(5): p.poly([(hx0 - s * 6 + i * s * 3, hy0 - s * 7), (hx0 - s * 4.5 + i * s * 3, hy0 - s * 12), (hx0 - s * 3 + i * s * 3, hy0 - s * 7)], ['#ffd23f', '#e8424a', '#62c370', '#2d63b3', '#ff8fb1'][i])

def turtle(p, W, H, st, k):
    g = H - 3; s = [0, 0.6, 0.78, 0.92][st] * k; haut = '#7fbf5a'; panzer = '#5fae6a'
    for dx in (-8, 12): p.ell(W * 0.5 + s * dx, g - s * 3.5, s * 4, s * 3.5, haut)
    p.ell(W * 0.5 + s * 18, g - s * 7, s * 3, s * 2, haut)
    p.ell(W * 0.5 + s * 3, g - s * 11, s * 17, s * 11, '#3f7a4a')
    p.ell(W * 0.5 + s * 3, g - s * 13, s * 15.5, s * 10, panzer)
    for i, (dx, dy) in enumerate([(-6, -16), (3, -18), (11, -15), (-2, -10), (8, -9)]): p.ell(W * 0.5 + s * dx, g - s * (-dy) * 1 if False else g + s * dy * 0.85, s * 3.4, s * 2.6, ['#8fd07a', '#7fc46a'][i % 2])
    p.rect(W * 0.5 - s * 13, g - s * 6, s * 32, s * 2.2, '#e9d39a')
    # Sachen auf dem Panzer (tener = haben)
    top = g - s * 22
    if st >= 1: p.rect(W * 0.5 + s * 6, top - s * 4, s * 5, s * 5, '#ffffff'); p.rect(W * 0.5 + s * 6, top - s * 4, s * 5, s * 1.4, '#e8424a'); p.d.point((round(W * 0.5 + s * 11.5), round(top - s * 2)), hx('#ffffff'))
    if st >= 2:
        p.rect(W * 0.5 - s * 6, top - s * 9, s * 10, s * 9, '#f3e6cc'); p.poly([(W * 0.5 - s * 7.5, top - s * 9), (W * 0.5 - s * 1, top - s * 15), (W * 0.5 + s * 5.5, top - s * 9)], '#c4603a')
        p.rect(W * 0.5 - s * 2.5, top - s * 5, s * 3, s * 5, '#6e4425'); p.rect(W * 0.5 - s * 5, top - s * 7, s * 2, s * 2, '#9fd3f2')
    if st == 3:
        p.rect(W * 0.5 + s * 5, top - s * 12, s * 8, s * 3, '#2d63b3'); p.rect(W * 0.5 + s * 5.5, top - s * 15, s * 7, s * 3, '#e9b941'); p.rect(W * 0.5 + s * 6, top - s * 18, s * 6, s * 3, '#c8432e')
        p.rect(W * 0.5 - s * 12, top - s * 4, s * 2, s * 8, '#5e3a20'); p.ell(W * 0.5 - s * 11, top - s * 7, s * 4, s * 3.4, '#62c370')
    hx0, hy0 = W * 0.5 - s * 16, g - s * 11
    p.ell(hx0 + s * 4, hy0 + s * 2, s * 4, s * 3, haut); p.ell(hx0, hy0, s * 6, s * 5.4, haut); p.auge(hx0 - s * 1.5, hy0 - s * 1.5, s * 1.7)
    p.d.line([(round(hx0 - s * 5), round(hy0 + s * 2.5)), (round(hx0 - s * 2), round(hy0 + s * 3))], fill=hx('#2f5a2a'))
    if st >= 2: p.ell(hx0 + s * 0.5, hy0 - s * 5, s * 4.5, s * 1.6, '#e8424a'); p.rect(hx0 - s * 3, hy0 - s * 7, s * 6, s * 2.5, '#e8424a')

ARTEN = {'familion': lion, 'adjetivaca': kuh, 'mascoton': hund, 'tenertuga': turtle}
os.makedirs('grafik/monster', exist_ok=True)
def bild(fn, st, Wz, Hz, k, maxB):
    # auf breiter Leinwand malen, auf den Inhalt zuschneiden, unten mittig einsetzen; zu breit/hoch → kleiner neu malen
    for _ in range(6):
        Wb = int(Wz * 2.2); p = P(Wb, Hz); fn(p, Wb, Hz, st, k); im = p.umriss(); bb = im.getbbox()
        bw, bh = bb[2] - bb[0], bb[3] - bb[1]
        if bw <= maxB and bh <= Hz: break
        k *= min(maxB / bw, Hz / bh) * 0.98
    out = Image.new('RGBA', (Wz, Hz), (0, 0, 0, 0)); crop = im.crop(bb)
    out.paste(crop, ((Wz - bw) // 2, Hz - bh), crop); return out
GROSS = {1: 0.72, 2: 0.86, 3: 1.0}
for name, fn in ARTEN.items():
    for st in (1, 2, 3):
        S = 96 if st == 3 else 80
        k = S / 64 * (1.25 if name == 'tenertuga' and st == 1 else 1)
        bild(fn, st, S, S, k, S - 4).save(f'grafik/monster/{name}_kampf_s{st}.png')
        bild(fn, st, 24, 26, 26 / 56 * (1.2 if name == 'tenertuga' else 1), 24).save(f'grafik/monster/{name}_welt_s{st}.png')
print('ok')
