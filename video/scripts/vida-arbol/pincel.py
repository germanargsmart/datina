# Un pincel de oleo: cada escena se arma como una base de color y se pinta con pinceladas de cerda, de grandes a chicas.
import numpy as np
from numba import njit
from scipy.ndimage import gaussian_filter
from PIL import Image

W, H = 1080, 1920

def hexa(c):
    c = c.lstrip("#"); return np.array([int(c[i:i+2], 16) for i in (0, 2, 4)], np.float32) / 255

def fbm(h, w, rng, esc=300, oct=5, asp=1.0, pers=.5):
    out = np.zeros((h, w), np.float32); a = 1; tot = 0
    for o in range(oct):
        s = max(2.0, esc / 2**o); gh, gw = int(h/s)+4, int(w/(s*asp))+4
        g = rng.random((gh, gw)).astype(np.float32)
        y = np.arange(h)/s; x = np.arange(w)/(s*asp)
        yi = y.astype(int); xi = x.astype(int); fy = y-yi; fx = x-xi
        fy = (fy*fy*(3-2*fy))[:, None]; fx = (fx*fx*(3-2*fx))[None]
        A = g[yi][:, xi]; B = g[yi][:, xi+1]; C = g[yi+1][:, xi]; D_ = g[yi+1][:, xi+1]
        out += a*((A*(1-fx)+B*fx)*(1-fy)+(C*(1-fx)+D_*fx)*fy); tot += a; a *= pers
    return out/tot

_r = np.random.default_rng(5)
CERDAS = np.stack([np.clip(gaussian_filter(_r.random(96), 1.1)*1.0 + gaussian_filter(_r.random(96), 5)*1.2 - .6, 0, 1) for _ in range(64)]).astype(np.float32)
CERDAS = (CERDAS-CERDAS.min(1, keepdims=True))/(np.ptp(CERDAS, axis=1)[:, None]+1e-6)

@njit(cache=True, fastmath=True)
def _trazos(im, al, T, cerdas):
    h, w = im.shape[:2]
    for i in range(T.shape[0]):
        x0, y0, L, A, th, k, r, g, b, op, seco, idc, punta = T[i]
        c, s = np.cos(th), np.sin(th)
        R = 0.5*L + A + abs(k)*L*L*0.25
        x1, x2 = max(0, int(x0-R)), min(w-1, int(x0+R)+1); y1, y2 = max(0, int(y0-R)), min(h-1, int(y0+R)+1)
        ce = cerdas[int(idc) % cerdas.shape[0]]; n = ce.shape[0]
        for y in range(y1, y2+1):
            for x in range(x1, x2+1):
                dx, dy = x-x0, y-y0
                u = (dx*c+dy*s)/(0.5*L); v = -dx*s+dy*c
                if u < -1.0 or u > 1.0: continue
                v = v - k*(u*0.5*L)**2
                an = 1.0
                if punta > 0: an = (1-abs(u)**2.2)**0.5 if punta < 1.5 else max(0.0, (1-u)*0.5)**0.55*min(1.0, (1+u)*5)
                hw = 0.5*A*an
                if hw < 0.35: hw = 0.35
                vv = v/hw
                if vv < -1.15 or vv > 1.15: continue
                q = ce[min(n-1, max(0, int((vv*0.5+0.5)*(n-1))))]
                ed = min(1.0, max(0.0, (1.0-abs(vv))*hw*0.9+0.5))
                fin = min(1.0, (1-abs(u))*0.5*L*0.35+0.15)
                t = (u+1)*0.5
                a = ed*fin*op*(1.0 - seco*min(1.0, max(0.0, (t*1.25-0.15-q*0.9)*3)))
                if a <= 0.003: continue
                lu = 1.0+(q-0.5)*0.16
                im[y, x, 0] += (min(1.0, r*lu)-im[y, x, 0])*a
                im[y, x, 1] += (min(1.0, g*lu)-im[y, x, 1])*a
                im[y, x, 2] += (min(1.0, b*lu)-im[y, x, 2])*a
                al[y, x] += ((0.35+0.65*q)*min(1.0, A/14.0) - al[y, x])*a

class Lienzo:
    def __init__(s, fondo="#cfd8d4", w=W, h=H, semilla=1):
        s.w, s.h = w, h
        s.im = np.ones((h, w, 3), np.float32)*hexa(fondo); s.al = np.zeros((h, w), np.float32)
        s.rng = np.random.default_rng(semilla)
    def trazos(s, x, y, L, A, th, col, k=0., op=1., seco=.5, punta=1.):
        x = np.atleast_1d(np.asarray(x, np.float32)); n = len(x); T = np.zeros((n, 13), np.float32)
        for j, v in enumerate((x, y, L, A, th, k)): T[:, j] = v
        T[:, 6:9] = np.clip(col, 0, 1); T[:, 9] = op; T[:, 10] = seco; T[:, 11] = s.rng.integers(0, 64, n); T[:, 12] = punta
        _trazos(s.im, s.al, T, CERDAS)
    def pintar(s, base, mask=None, ang=None, capas=((70, 220, .55), (34, 120, .5), (15, 60, .45)), var=.035, seco=.55, tono=.012, op=.95, umbral=.03, recorte=False):
        """base: imagen de color. Pinta por capas de pincel. mask: donde caen los centros. ang: direccion de la pincelada."""
        r = s.rng; antes = (s.im.copy(), s.al.copy()) if recorte else None
        for ci, (A, L, paso) in enumerate(capas):
            b = np.stack([gaussian_filter(base[..., c], A*.22) for c in range(3)], -1)
            p = A*paso; gy, gx = np.mgrid[-p:s.h+p:p, -p:s.w+p:p]
            x = (gx+r.uniform(-.5, .5, gx.shape)*p).ravel(); y = (gy+r.uniform(-.5, .5, gx.shape)*p).ravel()
            xi = np.clip(x, 0, s.w-1).astype(int); yi = np.clip(y, 0, s.h-1).astype(int)
            ok = np.ones(len(x), bool) if mask is None else mask[yi, xi] > .5
            col = b[yi, xi]
            if ci: ok &= np.abs(col-s.im[yi, xi]).sum(1) > umbral*r.uniform(.3, 2.2, len(x))
            x, y, xi, yi, col = x[ok], y[ok], xi[ok], yi[ok], col[ok]
            o = r.permutation(len(x)); x, y, xi, yi, col = x[o], y[o], xi[o], yi[o], col[o]; n = len(x)
            if not n: continue
            th = (np.zeros(n) if ang is None else ang[yi, xi]) + r.normal(0, .16, n)
            c = col + r.normal(0, var, (n, 1)) + r.normal(0, tono, (n, 3))
            s.trazos(x, y, L*r.uniform(.6, 1.3, n), A*r.uniform(.7, 1.2, n), th, c, k=r.normal(0, .25, n)/L, op=op, seco=seco)
        if recorte: s._recortar(mask, antes)
    def _recortar(s, mask, antes):
        m = np.clip((gaussian_filter(mask.astype(np.float32), 1.6)+(fbm(s.h, s.w, s.rng, 16, 2)-.5)*.35-.5)*3+.5, 0, 1); m[mask < .01] *= .0; s.im = antes[0]*(1-m[..., None])+s.im*m[..., None]; s.al = antes[1]*(1-m)+s.al*m
    def terminar(s, relieve=.5, grano=.018, vin=.06):
        a = gaussian_filter(s.al, .7); gy, gx = np.gradient(a)
        luz = np.clip((-gx*.7-gy*.8)*relieve, -.16, .2)[..., None]
        im = s.im*(1+luz) + np.maximum(luz, 0)*.12
        r = np.random.default_rng(9); g = r.random((s.h, s.w)); tr = gaussian_filter(g, (.6, 2.2))+gaussian_filter(g, (2.2, .6)); tr = (tr-tr.mean())/tr.std()
        im = im*(1+tr[..., None]*grano)
        yy, xx = np.mgrid[-1:1:s.h*1j, -1:1:s.w*1j]; im *= (1-vin*np.clip(xx**2*.6+yy**2*.7-.35, 0, 2))[..., None]
        return Image.fromarray((np.clip(im, 0, 1)*255+.5).astype(np.uint8))

def degrade(paradas, h=H, w=W, wob=None):
    ys = np.linspace(0, 1, h)[:, None]*np.ones((1, w)) if wob is None else np.linspace(0, 1, h)[:, None]+wob
    p = [a for a, _ in paradas]; c = np.stack([hexa(b) for _, b in paradas])
    return np.stack([np.interp(ys, p, c[:, i]) for i in range(3)], -1).astype(np.float32)
