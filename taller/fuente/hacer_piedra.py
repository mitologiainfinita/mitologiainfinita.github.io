"""Piedra rúnica de la página «Runas»: la serpiente del logo da la vuelta a la piedra y se muerde la cola.
Deja piedra.svg (los dibujos) y los tramos rectos de la banda, donde app.js reparte las runas."""
import math, random, json
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
from shapely.affinity import translate, scale
from hacer_nudos import a_path
W = 76
VIA = [(100, 566), (100, 262), (206, 104), (396, 104), (500, 262), (500, 590), (442, 648), (384, 648)]
def tira(p, w): return LineString(p).buffer(w / 2, cap_style='flat', join_style='mitre', mitre_limit=4)
def serpiente():
    k = .8; pon = lambda g: translate(scale(g, k, k, origin=(-196, -147)), 374 + 196, 648 + 147)
    cabeza = Polygon([(-170, -188), (-196, -204), (-214, -236), (-252, -214), (-300, -224), (-352, -204), (-396, -198), (-420, -220), (-444, -196), (-424, -170), (-336, -164), (-280, -152), (-336, -136), (-396, -138), (-416, -116), (-388, -98), (-318, -102), (-258, -110), (-205, -101), (-160, -99.5), (-160, -194.5)])
    cresta = Polygon([(-176, -176), (-190, -226), (-150, -262), (-98, -252), (-126, -238), (-146, -214), (-136, -168)])
    ojo = Polygon([(-330, -190), (-300, -206), (-262, -190), (-298, -178)]); pupila = Polygon([(-306, -191), (-297, -198), (-286, -191), (-297, -184)])
    cola = Polygon([(62, 560), (62, 604), (108, 674), (142, 681), (196, 664), (287, 648), (287, 642), (222, 634), (178, 622), (144, 596), (138, 560)])
    cab = unary_union([pon(cabeza), pon(cresta)])
    g = unary_union([tira(VIA, W), cab, cola.difference(cab.buffer(7, join_style='mitre'))]).buffer(0)
    return g.difference(pon(ojo)).union(pon(pupila))
def piedra():
    p = [(66, 726), (40, 700), (30, 610), (18, 470), (24, 330), (44, 214), (96, 118), (168, 40), (262, 14), (352, 10), (442, 36), (512, 112), (562, 224), (580, 356), (584, 498), (572, 622), (560, 704), (534, 728)]
    return Polygon(p)
def motas(seed=7):
    r = random.Random(seed); s = piedra().buffer(-14); libre = serpiente().buffer(5); o = []
    while len(o) < 90:
        x, y = r.uniform(20, 580), r.uniform(14, 720); a = r.uniform(1.6, 5.2); n = r.choice((4, 5)); f = r.uniform(0, 6)
        q = Polygon([(x + a * r.uniform(.6, 1.3) * math.cos(f + i * 2 * math.pi / n), y + .7 * a * r.uniform(.6, 1.3) * math.sin(f + i * 2 * math.pi / n)) for i in range(n)])
        if s.contains(q) and not libre.intersects(q): o.append(q)
    grietas = [[(560, 640), (548, 612), (552, 596), (541, 566)], [(44, 330), (52, 318), (50, 300), (57, 286)], [(300, 22), (308, 40), (304, 52)]]
    return unary_union(o + [LineString(g).buffer(1.7, cap_style='flat') for g in grietas])
if __name__ == '__main__':
    print(VIA)
    open('piedra.svg', 'w').write(f'<path class="ps" d="{a_path(piedra())}"/><path class="pmo" d="{a_path(motas())}"/><path class="pse" fill-rule="evenodd" d="{a_path(serpiente())}"/>')
    import os; print(os.path.getsize('piedra.svg'))
