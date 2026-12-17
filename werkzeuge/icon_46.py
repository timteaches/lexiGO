# lexiGÓ 4.6 – App-Symbol (Ó mit Akzent als Sonne über dem Dorf), Pixelraster 32 × 32, ohne Glättung vergrößert. Aufruf: python3 werkzeuge/icon_46.py
from PIL import Image
import os
Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons')
def bild(rand):
    n = 32; im = Image.new('RGB', (n, n)); p = im.load(); HI = ['#3e3a6e', '#56467f', '#74508a', '#9a5a88', '#c46a7c', '#e0806c', '#f09a5e', '#f6b46a']
    c = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
    def r(x, y, w, h, f):
        for j in range(y, y+h):
            for i in range(x, x+w):
                if 0 <= i < n and 0 <= j < n: p[i, j] = c(f)
    for y in range(n): r(0, y, n, 1, HI[min(7, y*8//26)])
    for x in range(n):
        h = [6, 6, 7, 7, 8, 8, 7, 7, 6, 6, 5, 5, 6, 6, 7, 8, 8, 7, 7, 6, 6, 7, 8, 9, 9, 8, 8, 7, 6, 6, 5, 5][x]; r(x, n-h, 1, h, '#6d7f45'); r(x, n-h, 1, 1, '#93a45c')
    for x, w, h in ((1, 6, 7), (25, 6, 8)):
        r(x, n-h, w, h, '#fff7e8'); r(x+w-1, n-h, 1, h, '#e2d4b4'); r(x-1, n-h-1, w+2, 1, '#8a3a22'); r(x, n-h-2, w, 1, '#d4603a'); r(x+1, n-h-3, w-2, 1, '#e8875e'); r(x+2, n-h+2, 2, 2, '#ffc93c')
    # Ó: Ring mit Umriss, Akzent
    cx, cy = 15.5, 17.5
    def ring(ra, rb, f, dx=0, dy=0):
        for y in range(n):
            for x in range(n):
                a = ((x-cx-dx)/ra)**2 + ((y-cy-dy)/(ra*1.02))**2; b = ((x-cx-dx)/rb)**2 + ((y-cy-dy)/(rb*1.02))**2
                if a <= 1 and b > 1: p[x, y] = c(f)
    ring(10.2, 3.4, '#17393f'); ring(10.2, 3.4, '#17393f', 0, 1); ring(8.9, 4.7, '#d4603a', 0, 1); ring(8.9, 4.7, '#ffc93c')
    for y in range(9, 17):
        for x in range(7, 20):
            if p[x, y] == c('#ffc93c') and (x-cx) + (y-cy) < -8.4: p[x, y] = c('#fff3b0')
    for i, (x, y) in enumerate(((15, 5), (16, 4), (17, 3), (18, 2))): r(x-1, y-1, 5, 4, '#17393f')
    for x, y in ((15, 5), (16, 4), (17, 3), (18, 2)): r(x, y, 3, 2, '#fff7e8')
    if rand:   # maskierbar: Motiv kleiner, Himmel und Wiese laufen bis zum Rand weiter
        k = 40; g = Image.new('RGB', (k, k)); o = (k-n)//2
        for y in range(k):
            for x in range(k): g.putpixel((x, y), im.getpixel((min(n-1, max(0, x-o)) if 0 <= x-o < n else (0 if x < o else n-1), min(n-1, max(0, y-o)))))
        return g
    return im
os.makedirs(Z, exist_ok=True); a = bild(False); m = bild(True)
for s in (192, 512): a.resize((s, s), Image.NEAREST).save(f'{Z}/icon-{s}.png')
a.resize((180, 180), Image.NEAREST).save(f'{Z}/apple-touch-icon.png'); m.resize((512, 512), Image.NEAREST).save(f'{Z}/icon-maske-512.png')
