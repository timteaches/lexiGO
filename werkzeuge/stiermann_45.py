#!/usr/bin/env python3
"""lexiGÓ 4.5 – Stiermann (Entwurf 3 „Mantel“) aus werkzeuge/maske_vorschlaege.png ausschneiden.
Das Bild zeigt vier Entwürfe in 8-fachem Zoom (Raster 8 px, Ursprung x=636, y=0 für Entwurf 3).
Ergebnis: js/grafik-stier-45.js (Pixeldaten als Zeichenraster mit Farbtabelle)."""
import sys, collections
from PIL import Image
import numpy as np
BILD = sys.argv[1] if len(sys.argv) > 1 else 'werkzeuge/maske_vorschlaege.png'
a = np.array(Image.open(BILD).convert('RGB')).astype(int)
PAPIER = [(0xd9,0xc9,0xa0),(0xb8,0xaa,0x90),(0xa9,0x9d,0x7d),(0xcd,0xbf,0xa4),(0x8a,0x7c,0x62)]
X0, SC = 636, 8
zellen = {}
for j in range(0, 52):
    for i in range(0, 29):
        px = tuple(int(v) for v in a[SC*j+SC//2, X0+SC*i+SC//2])
        zellen[(i, j)] = None if px in PAPIER else px
# der kleine „Spielgröße“-Mann steht rechts unten im Bild und gehört nicht zum großen Entwurf
# Er verdeckt den rechten Saum und Stiefel: die untere rechte Hälfte wird an der Mittelachse (25 − i) aus der linken gespiegelt.
for j in range(44, 52):
    for i in range(13, 29):
        zellen[(i, j)] = zellen.get((25 - i, j)) if 25 - i >= 0 else None
xs = [i for (i, j), c in zellen.items() if c]; ys = [j for (i, j), c in zellen.items() if c]
x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
print('Ausschnitt', x0, x1, y0, y1, 'Größe', x1-x0+1, 'x', y1-y0+1)
pal = collections.OrderedDict(); zeichen = '.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
zeilen = []
for j in range(y0, y1+1):
    r = ''
    for i in range(x0, x1+1):
        c = zellen[(i, j)]
        if not c: r += '.'; continue
        if c not in pal: pal[c] = zeichen[len(pal)+1]
        r += pal[c]
    zeilen.append(r)
farben = {v: '#%02x%02x%02x' % k for k, v in pal.items()}
out = '/* AUTOMATISCH ERZEUGT von werkzeuge/stiermann_45.py – nicht von Hand ändern */\n(function () { if (!window.LX) return; LX.Art = LX.Art || {};\nLX.Art.STIER_45 = {\n  b: %d, h: %d,\n  farben: %s,\n  zeilen: [\n%s\n  ]\n};\n})();\n' % (x1-x0+1, y1-y0+1, str(farben).replace("'", '"'), ',\n'.join('    "%s"' % z for z in zeilen))
open('js/grafik-stier-45.js', 'w').write(out)
print(len(farben), 'Farben')
