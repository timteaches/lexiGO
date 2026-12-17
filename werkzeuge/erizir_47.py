# Schneidet den Erizír-Bogen (4.7, schwebende Kugel mit Splittern) zu Spiel-Sprites: python3 werkzeuge/erizir_47.py <bogen.png> <ausgabeordner>
# Verkleinern, Palette und Umriss kommen aus monster_44.py. Die Splitter schweben frei, deshalb zählt jedes Teil im Feld seiner Stufe.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from monster_44 import palette, klein, umriss
SPALTEN = [(0, 430), (430, 960), (960, 1536)]; TEILUNG = 685
KAMPF = [(52, 60), (68, 74), (94, 94)]; WELT = [(22, 22), (23, 24), (24, 26)]
def freistellen(p):
    a = np.array(Image.open(p).convert('RGB')).astype(int); mx, mn = a.max(2), a.min(2)
    hell = (mn > 188) & (mx - mn < 14); lab, k = nd.label(hell); rand = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}; bg = np.isin(lab, list(rand))
    l2, k2 = nd.label(hell & ~bg)                                   # Löcher zwischen Splittern und Ring: auch Karo
    for i in range(1, k2 + 1):
        m = l2 == i
        if m.sum() > 40 and a[m].std(0).mean() > 5: bg |= m
    for _ in range(4): bg |= nd.binary_dilation(bg) & (mn > 110) & (mx - mn < 22)
    return a, nd.binary_opening(~bg, iterations=1)
def main(p, aus):
    a, vg = freistellen(p); os.makedirs(aus, exist_ok=True); lab, k = nd.label(vg); ob = nd.find_objects(lab); T = []
    for unten in (0, 1):
        for x0, x1 in SPALTEN:
            ids = [i + 1 for i, o in enumerate(ob) if (lab[o] == i + 1).sum() > 150 and x0 <= (o[1].start + o[1].stop) / 2 < x1 and ((o[0].start + o[0].stop) / 2 > TEILUNG) == bool(unten)]
            m = np.isin(lab, ids); ys, xs = np.where(m); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            T.append(np.dstack([a[s], np.where(m[s], 255, 0)]).astype(np.uint8))
    pal = palette(T, 40)
    for i, b in enumerate(T):
        st = i % 3; kampf = i < 3
        if kampf: g = 96 if st == 2 else 80; w = h = g; k = umriss(klein(b, *KAMPF[st], pal), 70, .4)
        else: w, h = 24, 26; k = umriss(klein(b, *WELT[st], pal, .5), 70, .45)
        H, W = k.shape[:2]; c = np.zeros((h, w, 4), np.uint8); hoch = [4, 1, 0][st] if kampf else 0   # schwebt ein Stück über dem Boden
        x = (w - W) // 2; y = h - H - hoch; c[y:y + H, x:x + W] = k
        Image.fromarray(c).save(f'{aus}/erizir_{"kampf" if kampf else "welt"}_s{st + 1}.png'); print(st + 1, kampf, k.shape)
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
