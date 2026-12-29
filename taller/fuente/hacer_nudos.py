"""Nudos y frisos de Mitología Infinita. Cintas que se cruzan por encima y por debajo, alternando,
como en la talla en madera vikinga. Cada función devuelve el 'd' de un path SVG."""
import math
from shapely.geometry import LineString, Polygon, MultiPolygon, Point, box
from shapely.ops import unary_union
from shapely.affinity import translate

def a_path(g, dec=1):
    ps = g.geoms if hasattr(g, 'geoms') else [g]; o = []
    f = lambda v: (f'{v:.{dec}f}'.rstrip('0').rstrip('.') or '0') if dec else str(round(v))
    for p in ps:
        if p.geom_type != 'Polygon' or p.area < 3: continue
        for r in [p.exterior, *p.interiors]:
            c = list(r.coords)[:-1]; o.append('M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in c) + 'Z')
    return ''.join(o)

def entrelaza(hilos, ancho, aire, surco=0, junta=2):
    """hilos: listas de puntos (cerradas si el primero = último). Alterna encima/debajo en cada cruce."""
    L = [LineString(h) for h in hilos]; X = []
    for i in range(len(L)):
        segs = list(zip(L[i].coords, list(L[i].coords)[1:]))
        for j in range(i, len(L)):
            s2 = list(zip(L[j].coords, list(L[j].coords)[1:]))
            for a, sa in enumerate(segs):
                for b, sb in enumerate(s2):
                    if i == j and b <= a + 1: continue
                    p = LineString(sa).intersection(LineString(sb))
                    if p.geom_type == 'Point' and p.distance(Point(sa[0])) > 1e-6 and p.distance(Point(sa[1])) > 1e-6 and p.distance(Point(sb[0])) > 1e-6 and p.distance(Point(sb[1])) > 1e-6:
                        la = L[i].project(Point(sa[0])) if False else sum(math.dist(*q) for q in segs[:a]) + math.dist(sa[0], (p.x, p.y))
                        lb = sum(math.dist(*q) for q in s2[:b]) + math.dist(sb[0], (p.x, p.y))
                        X.append(dict(p=(p.x, p.y), a=(i, la, sa), b=(j, lb, sb)))
    por = {i: [] for i in range(len(L))}
    for k, x in enumerate(X): por[x['a'][0]].append((x['a'][1], k, 'a')); por[x['b'][0]].append((x['b'][1], k, 'b'))
    arriba = {}
    def recorre(i, inicio):
        l = sorted(por[i]);
        if not l: return
        base = None
        for n, (_, k, lado) in enumerate(l):
            if k in arriba: base = (n % 2 == 0) == (arriba[k] == lado); break
        if base is None: base = inicio
        for n, (_, k, lado) in enumerate(l):
            enc = (n % 2 == 0) == base; v = lado if enc else ('b' if lado == 'a' else 'a')
            if k not in arriba: arriba[k] = v; cola.append(k)
    vistos = set()
    for i in range(len(L)):
        if i in vistos: continue
        cola = []; recorre(i, True); vistos.add(i)
        while cola:
            k = cola.pop(0)
            for lado in 'ab':
                j = X[k][lado][0]
                if j not in vistos: vistos.add(j); recorre(j, True)
    est = dict(cap_style='flat', join_style='mitre', mitre_limit=5)
    cintas = []
    for l in L:
        c = list(l.coords)
        if c[0] == c[-1]:  # cerrado: unir bien el inglete
            c2 = c + [c[1]]; g = LineString(c2).buffer(ancho / 2, **est); 
        else: g = l.buffer(ancho / 2, **est)
        cintas.append(g)
    surcos = [LineString(list(l.coords) + ([l.coords[1]] if l.coords[0] == l.coords[-1] else [])).buffer(surco / 2, **est) if surco else None for l in L]
    if surco: cintas = [c.difference(s) for c, s in zip(cintas, surcos)]
    for k, x in enumerate(X):
        e, d = (x['a'], x['b']) if arriba[k] == 'a' else (x['b'], x['a'])
        (x0, y0), (x1, y1) = e[2]; n = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / n, (y1 - y0) / n; r = ancho * 1.05 + aire
        tapa = LineString([(x['p'][0] - ux * r, x['p'][1] - uy * r), (x['p'][0] + ux * r, x['p'][1] + uy * r)]).buffer(ancho / 2 + aire, cap_style='flat')
        # solo se recorta el hilo de abajo cerca del cruce
        (a0, b0), (a1, b1) = d[2]; n = math.hypot(a1 - a0, b1 - b0); vx, vy = (a1 - a0) / n, (b1 - b0) / n; q = ancho * 1.6 + aire
        zona = LineString([(x['p'][0] - vx * q, x['p'][1] - vy * q), (x['p'][0] + vx * q, x['p'][1] + vy * q)]).buffer(ancho / 2 + .5, cap_style='flat')
        propia = LineString([(x['p'][0] - ux * r * 2, x['p'][1] - uy * r * 2), (x['p'][0] + ux * r * 2, x['p'][1] + uy * r * 2)]).buffer(ancho / 2, cap_style='flat') if e[0] == d[0] else None
        corte = zona.intersection(tapa)
        if propia is not None: corte = corte.difference(propia)
        cintas[d[0]] = cintas[d[0]].difference(corte)
    return unary_union([c.buffer(0) for c in cintas])

def friso_cadena(h=100, w=15, aire=5, surco=3):
    """cadena angular: dos hilos en zigzag trabados con rombos (la 'cadena de anillos' de Borre, en recto)"""
    P = h * 1.7; m = w / 2 + 1; t, b = m, h - m; c = h / 2; n = 3
    A = []; B = []
    for i in range(-1, 2 * n + 2):
        x = i * P / 2; A.append((x, t if i % 2 else b)); B.append((x, b if i % 2 else t))
    R = []
    for i in range(-1, 2 * n + 1):
        x = i * P / 2 + P / 4; r = h * .33; rx = P * .30
        R.append([(x - rx, c), (x, c - r), (x + rx, c), (x, c + r), (x - rx, c)])
    g = entrelaza([A, B] + R, w, aire, surco); g = g.intersection(box(P, 0, 2 * P, h)); return translate(g, -P, 0), P, h

def friso_dientes(h=28, w=30):
    return Polygon([(0, 0), (w, 0), (w / 2, h)]), w, h

def trenza(h, w, aire, surco, paso=1.5, rx=.36, ry=.36):
    """El friso del sitio: dos cintas en zigzag con rombos enlazados.  friso = trenza(100, 20, 4, 2.6, paso=1.9, rx=.27, ry=.34)"""
    P = h * paso; m = w / 2 + 1; t, b = m, h - m; c = h / 2; A = []; B = []; R = []
    for i in range(-1, 8):
        x = i * P / 2; A.append((x, t if i % 2 else b)); B.append((x, b if i % 2 else t))
    for i in range(-1, 7):
        x = i * P / 2 + P / 4; r = h * ry; q = P * rx; R.append([(x - q, c), (x, c - r), (x + q, c), (x, c + r), (x - q, c)])
    g = entrelaza([A, B] + R, w, aire, surco).intersection(box(P, 0, 2 * P, h)); return translate(g, -P, 0), P, h

if __name__ == '__main__':
    import json, sys
    g, P, h = friso_cadena()
    open('friso.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {P:g} {h}" width="{P:g}" height="{h}"><path fill-rule="evenodd" d="{a_path(g)}"/></svg>')
    print('friso', P, h, len(open('friso.svg').read()))
