"""Marca: Jörmungandr en forma de infinito, mordiéndose la cola, con 'mitologia infinita' en runas del futhark joven."""
import math
from shapely.geometry import LineString, Polygon, Point
from shapely.ops import unary_union
from shapely.affinity import translate, rotate, scale
from hacer_nudos import a_path
from hacer_fuente import runas

W = 84
CEN = [(-540, -24), (-540, 56), (-420, 160), (-214, 160), (214, -160), (420, -160), (540, -56), (540, 56), (420, 160), (214, 160), (-196, -147)]
def tira(p, w): return LineString(p).buffer(w / 2, cap_style='flat', join_style='mitre', mitre_limit=4)

def serpiente(con_runas=True, w=W):
    h = w / 2
    sup = tira(CEN[:8], w); inf = tira(CEN[6:], w)
    # cruce: el tramo que sube pasa por encima
    (x0, y0), (x1, y1) = CEN[3], CEN[4]; n = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / n, (y1 - y0) / n
    tapa = LineString([(-ux * 90, -uy * 90), (ux * 90, uy * 90)]).buffer(h + 11, cap_style='flat')
    inf = inf.difference(tapa)
    cola = Polygon([(-582, -20), (-582, -62), (-496, -164), (-446, -178), (-372, -161), (-300, -153), (-300, -147), (-372, -142), (-440, -134), (-470, -116), (-498, -42), (-498, -20)])
    cabeza = Polygon([(-170, -188), (-196, -204), (-214, -236), (-252, -214), (-300, -224), (-352, -204), (-396, -198), (-420, -220), (-444, -196), (-424, -170), (-336, -164), (-280, -152), (-336, -136), (-396, -138), (-416, -116), (-388, -98), (-318, -102), (-258, -112), (-205, -101), (-150, -60), (-120, -100)])
    cresta = Polygon([(-176, -176), (-190, -226), (-150, -262), (-98, -252), (-126, -238), (-146, -214), (-136, -168)])
    ojo = Polygon([(-330, -190), (-300, -206), (-262, -190), (-298, -178)]); pupila = Polygon([(-306, -191), (-297, -198), (-286, -191), (-297, -184)])
    g = unary_union([sup, inf, cola, cabeza, cresta]).buffer(0)
    g = g.difference(ojo).union(pupila)
    if con_runas:
        R = runas(700); txt = 'ᛘᛁᛏᚢᛚᚢᚴᛁᛅ᛫ᛁᚾᚠᛁᚾᛁᛏᛅ᛫' * 3; e = w * .60 / 700
        k = 0; cortes = []; sep = 17; tramos = []
        for i, (p, q) in enumerate(zip(CEN, CEN[1:])):
            n = math.dist(p, q); m = 30 if i else 6
            if i == 9: tramos += [(p, q, m, n / 2 - 92 + 4), (p, q, n / 2 + 92 + 4, n - 26)]   # el tramo que pasa por debajo
            else: tramos.append((p, q, m, n - 30))
        for p, q, d0, d1 in tramos:
            n = math.dist(p, q); ux, uy = (q[0] - p[0]) / n, (q[1] - p[1]) / n; ang = math.degrees(math.atan2(uy, ux)); grupo = []; largo = 0
            while True:
                geo, an = R[ord(txt[k])]; a = an * e
                if largo + a + (sep if grupo else 0) > d1 - d0: break
                largo += a + (sep if grupo else 0); grupo.append((geo, an)); k += 1
            if not grupo: continue
            extra = min(9, (d1 - d0 - largo) / (len(grupo) + 1)); x = d0 + (d1 - d0 - largo - extra * (len(grupo) - 1)) / 2
            for geo, an in grupo:
                a = an * e; c = x + a / 2; z = translate(geo, -an / 2, -350); z = scale(z, e, -e, origin=(0, 0)); z = rotate(z, ang, origin=(0, 0))
                cortes.append(translate(z, p[0] + ux * c, p[1] + uy * c)); x += a + sep + extra
        g = g.difference(unary_union(cortes)); print('runas', k)
    return g

def svg(g, extra=''):
    x0, y0, x1, y1 = g.bounds; m = 4; g = translate(g, m - x0, m - y0); a, b = x1 - x0 + 2 * m, y1 - y0 + 2 * m
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {a:.0f} {b:.0f}"><path fill-rule="evenodd" d="{a_path(g)}"/></svg>'
if __name__ == '__main__':
    open('serpiente.svg', 'w').write(svg(serpiente(True))); open('serpiente-simple.svg', 'w').write(svg(serpiente(False, 84)))
    import os; print(os.path.getsize('serpiente.svg'), os.path.getsize('serpiente-simple.svg'))
