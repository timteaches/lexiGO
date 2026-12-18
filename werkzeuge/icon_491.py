# lexiGÓ 4.9.2 – App-Symbol aus dem gelieferten Logo (Kachel mit Sonne). Aufruf: python3 werkzeuge/icon_491.py <logo.png>
# Das Logo hat transparenten Rand um die abgerundete Pixelkachel. Zuschnitt auf die Kachel, dann:
#   icon-192/512      Kachel mit transparenten Pixelecken
#   apple-touch-icon  Ecken mit dem Umrissdunkel gefüllt (iOS rundet selbst ab und füllt Transparenz sonst schwarz)
#   icon-maske-512    Motiv auf ca. 74 % verkleinert, Hintergrund im Umrissdunkel (Android schneidet beliebige Formen aus)
import sys, os
from PIL import Image
import numpy as np
Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons')
im = Image.open(sys.argv[1]).convert('RGBA'); a = np.array(im)
ys, xs = np.where(a[:, :, 3] > 10)
kachel = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
RAND = (1, 27, 34, 255)
def quadrat(s): return kachel.resize((s, s), Image.LANCZOS)
def mit_grund(s, anteil=1.0):
    g = Image.new('RGBA', (s, s), RAND); k = int(round(s * anteil)); b = quadrat(k); o = (s - k) // 2
    g.alpha_composite(b, (o, o)); return g.convert('RGB')
for s in (192, 512): quadrat(s).save(f'{Z}/icon-{s}.png')
mit_grund(180).save(f'{Z}/apple-touch-icon.png')
mit_grund(512, 0.74).save(f'{Z}/icon-maske-512.png')
