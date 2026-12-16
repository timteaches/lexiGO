# Schneidet die Monster-Bögen (Version 4.4) zu Spiel-Sprites: python3 sprites44.py <ausgabeordner>
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
U='/mnt/user-data/uploads/'
S={'adjetivari':'3854fcac','mascotiger':'9fb21d94','chronologia':'e8066e47','datortuga':'e94478b4','familiameise':'13777c86'}
KARO={'mascotiger','chronologia','familiameise'}
SPIEGEL={('adjetivari',3),('mascotiger',3)}            # diese Stufen blicken im Bogen nach rechts
# Zielgröße des sichtbaren Monsters im Kampf (größte Breite, größte Höhe)
ZIEL={'adjetivari':[(52,46),(72,72),(90,94)],'mascotiger':[(52,48),(72,70),(95,93)],'chronologia':[(50,50),(68,74),(95,95)],
      'datortuga':[(48,46),(70,66),(95,92)],'familiameise':[(46,48),(70,62),(95,92)]}
def teile(n):
    a=np.array(Image.open(U+S[n]+'-image.png').convert('RGBA')).astype(int); rgb=a[...,:3]; mx,mn=rgb.max(2),rgb.min(2)
    if n in KARO:
        hell=(mn>192)&(mx-mn<15); lab,k=nd.label(hell); rand=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}; bg=np.isin(lab,list(rand))
        l2,k2=nd.label(hell&~bg)
        for i in range(1,k2+1):
            m=l2==i
            if m.sum()>60 and rgb[m].std(0).mean()>8.5 and 228<rgb[m].mean()<243: bg|=m
        # heller Saum zwischen Karo und Umriss
        for _ in range(3): bg|=nd.binary_dilation(bg)&(mn>120)&(mx-mn<24)
        vg=~bg
    else: vg=a[...,3]>=128
    vg=nd.binary_opening(vg,iterations=1)
    lab,k=nd.label(nd.binary_dilation(vg,iterations=2)); ob=nd.find_objects(lab); P=[]
    for i,o in enumerate(ob):
        s=int(((lab[o]==i+1)&vg[o]).sum())
        if s>120: P.append((i+1,s,o))
    gross=sorted([p for p in P if p[1]>14000],key=lambda p:((p[2][0].start+p[2][0].stop)/2>640,p[2][1].start)); assert len(gross)==6,(n,len(gross))
    gr=[[p] for p in gross]
    def d(o,q): return np.hypot(max(0,q[1].start-o[1].stop,o[1].start-q[1].stop),max(0,q[0].start-o[0].stop,o[0].start-q[0].stop))
    for p in P:
        if p in gross: continue
        ds=[d(p[2],g[2]) for g in gross]; j=int(np.argmin(ds))
        if ds[j]<60 and p[1]>400: gr[j].append(p)
    out=[]
    for g in gr:
        m=np.isin(lab,[p[0] for p in g])&vg; ys,xs=np.where(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        out.append(np.dstack([rgb[y0:y1,x0:x1],np.where(m[y0:y1,x0:x1],255,0)]).astype(np.uint8))
    return out
def palette(bilder,n):
    px=np.concatenate([b[b[...,3]>0][:,:3] for b in bilder]); px=px[np.random.default_rng(1).permutation(len(px))[:200000]]
    h=int(len(px)**.5); q=Image.fromarray(px[:h*h].reshape(h,h,3)).quantize(n,method=Image.MEDIANCUT,kmeans=4)
    return np.array(q.getpalette()[:n*3]).reshape(-1,3)
def klein(b,bw,bh,pal,anteil=.42):
    h,w=b.shape[:2]; f=min(bw/w,bh/h); W,H=max(1,round(w*f)),max(1,round(h*f))
    r=b[...,:3].astype(int); D=((r[:,:,None]-pal[None,None])**2).sum(-1); ix=D.argmin(-1); lum=pal@[.3,.59,.11]
    out=np.zeros((H,W,4),np.uint8); ye=np.linspace(0,h,H+1); xe=np.linspace(0,w,W+1)
    for y in range(H):
        for x in range(W):
            ys=slice(int(ye[y]),max(int(ye[y])+1,int(ye[y+1]))); xs=slice(int(xe[x]),max(int(xe[x])+1,int(xe[x+1]))); al=b[ys,xs,3]>0
            if al.mean()<.5: continue
            c=np.bincount(ix[ys,xs][al],minlength=len(pal)).astype(float); dunkel=lum<46
            if c[dunkel].sum()>=c.sum()*anteil: c[~dunkel]=0      # Umriss und Augen bleiben stehen
            else: c[dunkel]=0
            # Mehrheit, danach nächste Palettenfarbe zum Mittel der Mehrheitsgruppe
            m=(c[:,None]*pal).sum(0)/c.sum(); k=np.where(c>=c.max()*.35)[0]; j=k[((pal[k]-m)**2).sum(1).argmin()]
            out[y,x,:3]=pal[j]; out[y,x,3]=255
    return out
def setze(b,w,h):
    a=np.pad(b[...,3]>0,1); l=~a[1:-1,1:-1]&a[:-2,1:-1]&a[2:,1:-1]&a[1:-1,:-2]&a[1:-1,2:]
    for y,x in zip(*np.where(l)): b[y,x]=b[y,x-1]          # einzelne Löcher schließen
    c=np.zeros((h,w,4),np.uint8); H,W=b.shape[:2]; ys,xs=np.where(b[...,3]>0)
    fx=np.where(b[int(H*.86):,:,3].any(0))[0]; mitte=(fx.min()+fx.max()+1)/2        # Füße mittig
    x0=int(round(w/2-mitte)); x0=max(min(x0,w-W),0); c[h-H:h,x0:x0+W]=b; return c
def umriss(b,ab=60,f=.32):
    # offene Kanten schließen: helle Randpixel des Monsters dunkel ziehen
    a=b[...,3]>0; p=np.pad(a,1); rand=a&~(p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:]); l=b[...,:3]@np.array([.3,.59,.11])
    r=b.copy(); r[rand&(l>ab),:3]=(r[rand&(l>ab),:3]*f).astype(np.uint8); return r
if __name__=='__main__':
    import os; aus=sys.argv[1]; os.makedirs(aus,exist_ok=True)
    for n in S:
        T=teile(n); pal=palette(T,44)
        for i,b in enumerate(T):
            st=i%3+1; kampf=i<3
            if (n,st) in SPIEGEL and kampf: b=b[:,::-1]
            if kampf: g=96 if st==3 else 80; k=umriss(klein(b,*ZIEL[n][st-1],pal)); c=setze(k,g,g)
            else: k=umriss(klein(b,[21,23,24][st-1],[19,22,26][st-1],pal,.56),70,.45); c=setze(k,24,26)
            Image.fromarray(c).save(f'{aus}/{n}_{"kampf" if kampf else "welt"}_s{st}.png'); print(n,st,kampf,k.shape)
