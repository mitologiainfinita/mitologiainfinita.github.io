"""Infinita Runa: tipografía de títulos de Mitología Infinita.
Letras latinas construidas como runas: solo trazos rectos, cortes en ángulo y sin curvas,
porque las runas se tallaban en madera. Genera InfinitaRuna.woff2 y .ttf"""
import sys, math
from shapely.geometry import Polygon, MultiPolygon, box
from shapely.ops import unary_union
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

S = 124          # grosor de los astiles
T_ = 112         # grosor de brazos
K = 0.22         # pendiente de los cortes y brazos

def P(*p): return Polygon(p)
def U(*g): return unary_union([q.buffer(0) for q in g])
def cut(g, *h): return g.difference(unary_union(h))
def clipy(g, y0, y1): return g.intersection(box(-400, y0, 2000, y1))

def stem(x, y0, y1, w=S, k1=K, f=7):
    """astil: base plana, cabeza cortada en ángulo y cintura leve"""
    m = (y0 + y1) / 2
    return P((x - f, y0), (x + w + f, y0), (x + w, m), (x + w + f, y1), (x - f, y1 - k1 * w), (x, m))

def diag(x0, y0, x1, y1, w):
    return P((x0, y0), (x0 + w, y0), (x1 + w, y1), (x1, y1))

def poly(pts, t):
    from shapely.geometry import LineString
    return LineString(pts).buffer(t / 2, cap_style='flat', join_style='mitre', mitre_limit=6)

def hexa(w, h, s=S, t=T_, lo=.26, y=0):
    """la O de la familia: hexágono alto"""
    return Polygon([(w / 2, y + h + 8), (w, y + h * (1 - lo)), (w, y + h * lo), (w / 2, y - 8), (0, y + h * lo), (0, y + h * (1 - lo))],
        [[(w / 2, y + h - t * 1.42), (s, y + h * (1 - lo - .055)), (s, y + h * (lo + .055)), (w / 2, y + t * 1.42), (w - s, y + h * (lo + .055)), (w - s, y + h * (1 - lo - .055))]])

def letters(H, v):
    """v=0 mayúsculas, v=1 variantes (minúsculas)"""
    s = S; t = T_; h = H; g = {}
    # A
    w = 452; a = 1.10 * s
    A = U(diag(0, 0, w / 2 - a / 2, h, a), diag(w - a, 0, w / 2 - a / 2, h, a))
    y0, y1 = (h * .185, h * .285) if v == 0 else (h * .30, h * .17)
    A = U(A, P((70, y0), (w - 70, y1), (w - 70, y1 + 92), (70, y0 + 92)).intersection(P((0, 0), (w / 2 - a / 2, h), (w / 2 + a / 2, h), (w, 0))))
    A = cut(A, P((w / 2 - a, h + 9), (w / 2 - a, h - 40), (w / 2 + a / 2, h), (w / 2 + a / 2, h + 9)))
    g['A'] = (A, w)
    # B
    w = 384
    g['B'] = (Polygon([(0, 0), (0, h), (w * .56, h), (w - 20, h * .81), (w - 20, h * .69), (w * .70, h * .525), (w, h * .37), (w, h * .22), (w * .56, 0)],
        [[(s, h * .525 + t * .40), (s, h - t * .92), (w * .47, h - t * .92), (w - 20 - s * .92, h * .775), (w - 20 - s * .92, h * .715), (w * .47, h * .525 + t * .40)],
         [(s, t * .92), (s, h * .525 - t * .48), (w * .49, h * .525 - t * .48), (w - s * .95, h * .335), (w - s * .95, h * .255), (w * .49, t * .92)]]), w)
    # O, C, G, Q
    w = 424
    O = hexa(w, h) if v == 0 else hexa(w, h)
    g['O'] = (O, w)
    w = 384
    g['C'] = (P((w / 2, h + 8), (w, h * .74), (w, h * .575), (w - s, h * .685), (w / 2, h - t * 1.42), (s, h * .685), (s, h * .315), (w / 2, t * 1.42), (w - s, h * .315), (w, h * .425), (w, h * .26), (w / 2, -8), (0, h * .26), (0, h * .74)), w)
    w = 412
    g['G'] = (P((w / 2, h + 8), (w, h * .74), (w, h * .60), (w - s, h * .69), (w / 2, h - t * 1.42), (s, h * .685), (s, h * .315), (w / 2, t * 1.42), (w - s, h * .315), (w - s, h * .385), (w * .52, h * .385), (w * .52, h * .385 + 92), (w, h * .385 + 92 + K * w * .30), (w, h * .26), (w / 2, -8), (0, h * .26), (0, h * .74)), w)
    w = 424
    g['Q'] = (U(hexa(w, h), P((w * .50, h * .27), (w * .50 + s, h * .31), (w + 70, -84), (w - s * .75, -84))), w)
    # D
    w = 412
    g['D'] = (Polygon([(0, 0), (0, h), (w * .47, h), (w, h * .72), (w, h * .28), (w * .47, 0)], [[(s, t * .95), (s, h - t * .95), (w * .40, h - t * .95), (w - s, h * .665), (w - s, h * .335), (w * .40, t * .95)]]), w)
    # E, F, L: brazos en cuña que suben
    w = 334
    top = lambda w: P((0, h - K * w), (w, h), (w, h - t * 1.18), (s, h - K * (w - s) - t * .92), (0, h - K * w - t))
    mid = lambda w, y: P((s * .5, y), (s * .5, y + t * .86), (w, y + t * .98 + K * (w - s * .5)), (w, y + K * (w - s * .5) - t * .06))
    bot = lambda w: P((0, 0), (w, 0), (w, t * 1.30), (s, t * .88), (0, t))
    g['E'] = (U(P((0, 0), (s, 0), (s, h - K * (w - s)), (0, h - K * w)), top(w), mid(w - 36, h * .40), bot(w + 6)), w)
    w = 322
    g['F'] = (U(P((-6, 0), (s + 6, 0), (s, h * .4), (s, h - K * (w - s)), (0, h - K * w), (0, h * .4)), top(w), mid(w - 26, h * .345)), w)
    w = 318
    g['L'] = (U(P((0, 0), (s, 0), (s, h * .5), (s + 6, h), (-6, h - K * s), (0, h * .5)), bot(w)), w)
    # H
    w = 436
    g['H'] = (U(stem(0, 0, h), stem(w - s, 0, h), P((s * .5, h * .37), (s * .5, h * .37 + 104), (w - s * .5, h * .50 + 104), (w - s * .5, h * .50))), w)
    # I
    g['I'] = (stem(0, 0, h) if v == 0 else stem(0, 0, h), s)
    # J
    w = 276
    g['J'] = (P((w - s - 6, h - K * s), (w + 6, h), (w, h * .5), (w, h * .25), (w * .47, -8), (0, h * .15), (0, h * .15 + t * 1.42), (w * .45, t * 1.36), (w - s, h * .305), (w - s, h * .5)), w)
    # K
    w = 420
    g['K'] = (U(stem(0, 0, h), P((s * .8, h * .34), (s * .8, h * .34 + 178), (w - s * 1.22 - 6, h), (w - 6, h), (s * 1.6, h * .40)), P((s * 1.05, h * .50), (s * 1.95, h * .63), (w + 12, 0), (w - s * 1.16, 0))), w)
    # M
    w = 566
    g['M'] = (U(P((-6, 0), (s + 6, 0), (s, h * .5), (s, h), (0, h), (0, h * .5)), P((w - s - 6, 0), (w + 6, 0), (w, h * .5), (w, h), (w - s, h), (w - s, h * .5)), P((0, h), (s * 1.22, h), (w / 2, h * .50), (w - s * 1.22, h), (w, h), (w / 2 + s * .44, h * .14), (w / 2 - s * .44, h * .14))), w)
    # N
    w = 452
    g['N'] = (U(P((-6, 0), (s + 6, 0), (s, h * .5), (s, h), (0, h), (0, h * .5)), P((w - s, 0), (w, 0), (w, h * .5), (w + 6, h), (w - s - 6, h - K * s), (w - s, h * .5)), P((0, h), (s * 1.20, h), (w, 0), (w - s * 1.20, 0))), w)
    # P, R
    w = 374
    g['P'] = (Polygon([(-6, 0), (0, h * .5), (0, h), (w * .52, h), (w, h * .79), (w, h * .61), (w * .52, h * .38), (s, h * .38), (s + 6, 0)], [[(s, h * .38 + t * .92), (s, h - t * .94), (w * .44, h - t * .94), (w - s * .97, h * .735), (w - s * .97, h * .665), (w * .44, h * .38 + t * .92)]]), w)
    w = 398
    g['R'] = (U(Polygon([(-6, 0), (0, h * .5), (0, h), (w * .52, h), (w - 14, h * .80), (w - 14, h * .65), (w * .52, h * .42), (s, h * .42), (s + 6, 0)], [[(s, h * .42 + t * .90), (s, h - t * .94), (w * .44, h - t * .94), (w - 14 - s * .97, h * .745), (w - 14 - s * .97, h * .695), (w * .44, h * .42 + t * .90)]]), P((s * 1.0, h * .45), (s * 2.05, h * .47), (w + 14, 0), (w - s * 1.12, 0))), w)
    # S angular de cinco trazos
    w = 356; q = t * 1.04
    Ss = poly([(w - 2, h * .795), (w * .50, h - q * .73), (q / 2, h * .775), (q / 2, h * .635), (w - q / 2, h * .375), (w - q / 2, h * .235), (w * .50, q * .73), (2, h * .205)], q)
    g['S'] = (clipy(Ss, -8, h + 8), w)
    # T: brazos en alero, como la runa
    w = 384; d = 64
    g['T'] = (U(P((w / 2 - s / 2 - 7, 0), (w / 2 + s / 2 + 7, 0), (w / 2 + s / 2, h * .5), (w / 2 + s / 2, h - 60), (w / 2 - s / 2, h - 60), (w / 2 - s / 2, h * .5)), P((0, h - d - t * 1.12), (0, h - d), (w / 2, h + 4), (w, h - d), (w, h - d - t * 1.12), (w / 2, h - t * .96))), w)
    # U
    w = 426
    g['U'] = (P((-6, h - K * s), (s + 6, h), (s, h * .6), (s, h * .325), (w / 2, t * 1.42), (w - s, h * .325), (w - s, h * .6), (w - s - 6, h - K * s), (w + 6, h), (w, h * .6), (w, h * .26), (w / 2, -8), (0, h * .26), (0, h * .6)), w)
    # V, W, X, Y, Z
    w = 446
    g['V'] = (P((0, h), (s * 1.14, h), (w / 2, h * .285), (w - s * 1.14, h), (w, h), (w / 2 + s * .50, 0), (w / 2 - s * .50, 0)), w)
    w = 676
    g['W'] = (P((0, h), (s * 1.08, h), (w * .275, h * .30), (w * .405, h * .80), (w * .595, h * .80), (w * .725, h * .30), (w - s * 1.08, h), (w, h), (w * .725 + s * .46, 0), (w * .725 - s * .46, 0), (w / 2, h * .50), (w * .275 + s * .46, 0), (w * .275 - s * .46, 0)), w)
    w = 440; a = s * 1.18
    g['X'] = (U(diag(0, 0, w - a, h, a), diag(w - a, 0, 0, h, a)), w)
    w = 432
    g['Y'] = (U(P((w / 2 - s / 2 - 6, 0), (w / 2 + s / 2 + 6, 0), (w / 2 + s / 2, h * .42), (w / 2 - s / 2, h * .42)), P((0, h), (s * 1.16, h), (w / 2, h * .60), (w - s * 1.16, h), (w, h), (w / 2 + s / 2, h * .36), (w / 2 - s / 2, h * .36))), w)
    w = 366
    g['Z'] = (U(P((0, h - 60 - t), (0, h - 60), (w, h), (w, h - t * .9)), P((w - s * 1.25, h - t), (w, h - t * .7), (s * 1.25, t * .8), (0, t * .7)), P((0, 0), (0, t), (w, t * 1.3), (w, 0))), w)
    return g

def digits(h):
    s = S; t = T_; q = t * 1.04; g = {}
    w = 404; g['zero'] = (hexa(w, h), w)
    g['one'] = (P((92, 0), (92 + s, 0), (92 + s, h), (92, h), (0, h - 96), (0, h - 96 - t * 1.25), (92, h - t * 1.45)), 92 + s)
    w = 356
    g['two'] = (U(clipy(poly([(4, h * .775), (w * .50, h - q * .73), (w - q / 2, h * .765), (w - q / 2, h * .60), (q * .56, t * .9)], q), 0, h + 8), P((0, 0), (0, t), (w, t * 1.3), (w, 0))), w)
    g['three'] = (clipy(poly([(2, h * .795), (w * .50, h - q * .73), (w - q * .60, h * .775), (w * .46, h * .53), (w - q / 2, h * .30), (w - q / 2, h * .235), (w * .50, q * .73), (2, h * .205)], q), -8, h + 8), w)
    w = 408
    g['four'] = (U(P((w - s - 54, 0), (w - 54, 0), (w - 54, h), (w - s - 54, h)), P((0, h * .20), (0, h * .20 + t), (w - s - 40, h), (w - 54, h), (w - s - 54, h - 160), (s * .98, h * .20 + t), (w, h * .20 + t * 1.25), (w, h * .20))), w)
    w = 356
    g['five'] = (U(P((14, h - t), (14, h - 40), (w - 8, h), (w - 8, h - t * 1.15)), P((14, h * .50), (14, h - 50), (14 + s, h - 50), (14 + s, h * .55)), clipy(poly([(40, h * .56), (w * .50, h * .60), (w - q / 2, h * .46), (w - q / 2, h * .235), (w * .50, q * .73), (2, h * .205)], q), -8, h)), w)
    w = 384
    six = U(P((0, h * .26), (0, h * .60), (w * .62, h + 4), (w * .62 + s * 1.15, h - 60), (s, h * .56), (s, h * .315)), hexa(w, h * .62, lo=.36))
    g['six'] = (six, w)
    from shapely.affinity import rotate
    g['nine'] = (rotate(six, 180, origin=(w / 2, h / 2)), w)
    w = 344
    g['seven'] = (P((0, h - t * 1.2), (0, h), (w, h), (w, h - t), (w * .36 + s * 1.05, 0), (w * .36 - s * .10, 0), (w - s * 1.18, h - t * 1.2)), w)
    w = 384
    up = hexa(w - 36, h * .52, t=t * .94, lo=.34); from shapely.affinity import translate
    g['eight'] = (U(translate(up, 18, h * .48), hexa(w, h * .56, lo=.34)), w)
    return g

def rombo(x, y, r): return P((x, y - r), (x + r, y), (x, y + r), (x - r, y))

def punct(h):
    s = S; g = {}; r = 80
    g['period'] = (rombo(r, r - 8, r), 2 * r)
    g['comma'] = (U(rombo(r, r - 8, r), P((r - 10, 30), (2 * r, r - 8), (r - 30, -150), (r - 80, -110))), 2 * r)
    g['colon'] = (U(rombo(r, r - 8, r), rombo(r, h * .56, r)), 2 * r)
    g['semicolon'] = (U(g['comma'][0], rombo(r, h * .56, r)), 2 * r)
    ex = U(rombo(r, r - 8, r), P((r - s / 2 - 6, h - 26), (r + s / 2 + 6, h), (r + 38, h * .31), (r - 38, h * .31)))
    g['exclam'] = (ex, 2 * r)
    from shapely.affinity import rotate, translate
    g['exclamdown'] = (translate(rotate(ex, 180, origin=(r, h / 2)), 0, -h * .16), 2 * r)
    w = 346
    q = clipy(U(poly([(2, h * .775), (w * .48, h - 85), (w - 58, h * .765), (w - 58, h * .62), (w * .46, h * .45), (w * .46, h * .29)], 116), rombo(w * .46, r - 8, r)), -20, h + 8)
    g['question'] = (q, w)
    g['questiondown'] = (translate(rotate(q, 180, origin=(w / 2, h / 2)), 0, -h * .16), w)
    g['hyphen'] = (P((0, h * .36), (0, h * .52), (250, h * .56), (250, h * .40)), 250)
    g['endash'] = (P((0, h * .36), (0, h * .52), (430, h * .56), (430, h * .40)), 430)
    g['emdash'] = (P((0, h * .36), (0, h * .52), (640, h * .56), (640, h * .40)), 640)
    ap = P((0, h), (s, h), (70, h - 250), (20, h - 250))
    g['quotesingle'] = (ap, s); g['quoteright'] = (ap, s); g['quoteleft'] = (P((78, h), (128, h), (s, h - 250), (0, h - 250)), s)
    g['quotedbl'] = (U(ap, P((s + 50, h), (2 * s + 50, h), (s + 120, h - 250), (s + 70, h - 250))), 2 * s + 50)
    g['quotedblright'] = g['quotedbl']; g['quotedblleft'] = (U(g['quoteleft'][0], P((78 + s + 50, h), (128 + s + 50, h), (2 * s + 50, h - 250), (s + 50, h - 250))), 2 * s + 50)
    g['ellipsis'] = (U(*[rombo(r + i * 230, r - 8, r) for i in range(3)]), 2 * r + 460)
    g['periodcentered'] = (rombo(r, h * .46, r), 2 * r)
    g['parenleft'] = (poly([(230, h + 20), (76, h * .74), (76, h * .24), (230, -40)], 120), 210)
    g['parenright'] = (poly([(-20, h + 20), (134, h * .74), (134, h * .24), (-20, -40)], 120), 210)
    g['slash'] = (diag(0, -40, 230, h + 20, 130), 360)
    g['ampersand'] = (clipy(U(poly([(470, h * .40), (330, 80), (180, 76), (76, h * .22), (76, h * .34), (350, h * .68), (350, h * .80), (240, h - 74), (130, h * .80), (130, h * .68), (540, 40)], 124)), 0, h), 560)
    g['plus'] = (U(P((0, h * .36), (0, h * .54), (440, h * .54), (440, h * .36)), P((140, h * .12), (300, h * .12), (300, h * .78), (140, h * .78))), 440)
    return g


def runas(h):
    """futhark antiguo (24) y joven (16) con el mismo trazo que las letras"""
    w = 100; t = 100; g = {}
    def L(*pts, e=t):  # quebrada
        return poly(list(pts), e)
    def S(x, y0=0, y1=h): return stem(x, y0, y1, w=w, f=5, k1=0)
    c = w / 2
    def R(cp, geo): 
        geo = clipy(geo, 0, h); x0, _, x1, _ = geo.bounds
        from shapely.affinity import translate
        g[cp] = (translate(geo, -x0, 0), x1 - x0)
    A = 330  # alcance de los brazos
    R(0x16A0, U(S(0), L((c, h*.38), (A, h*.70)), L((c, h*.62), (A - 30, h*.97))))
    R(0x16A2, U(S(0), L((c, h - 50), (A - c, h*.62), (A - c, 0))))
    R(0x16A6, U(S(0), L((c, h*.80), (A - 60, h*.52), (c, h*.24))))
    R(0x16A8, U(S(0), L((c, h - 40), (A - 20, h*.70)), L((c, h*.68), (A - 20, h*.44))))
    R(0x16B1, U(S(0), L((c, h - 52), (A - 80, h*.74), (c, h*.52), (A - 30, 0))))
    R(0x16B2, L((250, h*.86), (40, h*.5), (250, h*.14)))
    R(0x16B7, U(diag(0, 0, 300, h, 116), diag(300, 0, 0, h, 116)))
    R(0x16B9, U(S(0), L((c, h - 52), (A - 80, h*.73), (c, h*.46))))
    R(0x16BA, U(S(0), S(A - w + 20), L((c, h*.68), (A - w + 20 + c, h*.38))))
    R(0x16BE, U(S(110), L((0, h*.64), (320, h*.38))))
    R(0x16C1, S(0))
    R(0x16C3, U(L((190, h*.98), (40, h*.70), (190, h*.42)), L((160, h*.58), (310, h*.30), (160, h*.02))))
    R(0x16C7, U(S(130), L((130 + c, h - 60), (340, h*.70)), L((130 + c, 60), (20, h*.30))))
    R(0x16C8, U(S(0), L((c, h - 60), (190, h*.72), (A, h*.94)), L((c, 60), (190, h*.28), (A, h*.06))))
    R(0x16C9, U(S(150), L((150 + c, h*.44), (30, h*.92)), L((150 + c, h*.44), (370, h*.92))))
    R(0x16CA, L((262, h*.93), (52, h*.72), (250, h*.50), (52, h*.28), (262, h*.07), e=92))
    R(0x16CF, U(S(150), L((20, h*.64), (150 + c, h - 58), (380, h*.64))))
    R(0x16D2, U(S(0), L((c, h - 52), (A - 80, h*.745), (c, h*.5), (A - 60, h*.255), (c, 52), e=94)))
    R(0x16D6, U(S(0), S(A), L((c, h - 60), (A * .5 + c, h*.62), (A + c, h - 60))))
    R(0x16D7, U(S(0), S(A), L((c, h - 50), (A + c, h*.46)), L((c, h*.46), (A + c, h - 50))))
    R(0x16DA, U(S(0), L((c, h - 50), (A - 30, h*.60))))
    R(0x16DC, poly([(190, h*.86), (60, h*.5), (190, h*.14), (320, h*.5), (190, h*.86), (60, h*.5)], 96))
    R(0x16DE, U(S(0), S(A + 20), L((c, h - 60), (A + 20 + c, 60)), L((c, 60), (A + 20 + c, h - 60))))
    R(0x16DF, U(poly([(200, h - 66), (62, h*.62), (200, h*.34), (338, h*.62), (200, h - 66), (62, h*.62)], 96), L((225, h*.42), (20, 0)), L((175, h*.42), (380, 0))))
    # joven
    R(0x16AC, U(S(130), L((10, h*.62), (360, h*.80)), L((10, h*.36), (360, h*.54))))
    R(0x16B4, U(S(0), L((c, h*.40), (A - 10, h*.90))))
    R(0x16BC, U(S(140), L((10, h*.70), (370, h*.30)), L((10, h*.30), (370, h*.70))))
    R(0x16C5, U(S(130), L((10, h*.40), (360, h*.62))))
    R(0x16CB, U(P((0, h), (w, h), (w, h*.52), (0, h*.44)), P((0, h*.44), (0, h*.60), (290, h*.56), (290, h*.40)), P((190, h*.48), (290, h*.56), (290, 0), (190, 0))))
    R(0x16D8, U(S(150), L((30, h*.94), (30, h*.62), (150 + c, h*.40), (370, h*.62), (370, h*.94), e=94)))
    R(0x16E6, U(S(150), L((150 + c, h*.56), (30, h*.06)), L((150 + c, h*.56), (370, h*.06))))
    R(0x16EB, rombo(60, h*.5, 60))
    R(0x16EC, U(rombo(60, h*.32, 58), rombo(60, h*.68, 58)))
    return g

# acentos
def acute(cx, h): return P((cx - 50, h + 40), (cx + 22, h + 190), (cx + 136, h + 190), (cx + 28, h + 40))
def dier(cx, h): return U(rombo(cx - 88, h + 112, 70), rombo(cx + 88, h + 112, 70))
def tilde(cx, h): return P((cx - 158, h + 50), (cx - 158, h + 138), (cx - 56, h + 186), (cx + 56, h + 132), (cx + 158, h + 182), (cx + 158, h + 94), (cx + 56, h + 44), (cx - 56, h + 98))

def build(out):
    SB = 30   # márgenes laterales
    side = {'A': (6, 6), 'V': (6, 6), 'W': (8, 8), 'T': (8, 8), 'Y': (6, 6), 'X': (12, 12), 'O': (22, 22), 'C': (22, 12), 'G': (22, 24), 'Q': (22, 22), 'L': (SB, 12), 'E': (SB, 16), 'F': (SB, 8), 'K': (SB, 10), 'R': (SB, 10), 'P': (SB, 16), 'D': (SB, 24), 'S': (20, 20), 'J': (12, SB), 'Z': (18, 18), 'U': (28, 28)}
    glyphs = {}; cmap = {}
    def add(name, geo, w, l=SB, r=SB, cp=None):
        glyphs[name] = (geo, w, l, r)
        for c in ([cp] if isinstance(cp, int) else cp or []): cmap[c] = name
    HU, HL = 740, 700
    for v, H in ((0, HU), (1, HL)):
        L = letters(H, v)
        for k, (g, w) in L.items():
            l, r = side.get(k, (SB, SB)); n = k if v == 0 else k.lower()
            add(n, g, w, l, r, ord(n))
            acc = {'A': 'ÁÀÄ', 'E': 'ÉÈË', 'I': 'ÍÌÏ', 'O': 'ÓÒÖ', 'U': 'ÚÙÜ', 'Y': 'ÝŸ', 'N': 'Ñ'}.get(k, '')
            for ch in acc:
                cx = {'A': w / 2, 'E': w * .5, 'I': S / 2, 'O': w / 2, 'U': w / 2, 'N': w / 2, 'Y': w / 2}[k]
                top = H - (26 if k == 'E' else 0)
                base = ord(ch) if v == 0 else ord(ch.lower())
                import unicodedata as ud
                d = ud.decomposition(ch).split()[1]
                a = {'0301': acute, '0308': dier, '0303': tilde}.get(d)
                if d == '0300': a = lambda c, h: P((c + 50, h + 40), (c - 22, h + 190), (c - 136, h + 190), (c - 28, h + 40))
                ex = 0
                if k == 'I' and d == '0308': ex = 60
                nm = f'uni{base:04X}'
                add(nm, U(g, a(cx, top)), w, l + ex, r + ex, base)
    names = dict(zip('0123456789', ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']))
    dg = digits(HL)
    for ch, n in names.items(): add(n, *dg[n], 24, 24, ord(ch))
    pc = punct(HL)
    pcp = {'period': 0x2E, 'comma': 0x2C, 'colon': 0x3A, 'semicolon': 0x3B, 'exclam': 0x21, 'exclamdown': 0xA1, 'question': 0x3F, 'questiondown': 0xBF, 'hyphen': [0x2D, 0x2010, 0x2011], 'endash': 0x2013, 'emdash': 0x2014, 'quotesingle': 0x27, 'quoteright': 0x2019, 'quoteleft': 0x2018, 'quotedbl': 0x22, 'quotedblright': 0x201D, 'quotedblleft': 0x201C, 'ellipsis': 0x2026, 'periodcentered': 0xB7, 'parenleft': 0x28, 'parenright': 0x29, 'slash': 0x2F, 'ampersand': 0x26, 'plus': 0x2B}
    for n, c in pcp.items(): add(n, *pc[n], 26, 26, c)
    for cp, (geo, w) in runas(HL).items(): add(f'uni{cp:04X}', geo, w, 34, 34, cp)
    order = ['.notdef', 'space'] + list(glyphs)
    fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(order)
    cmap.update({0x20: 'space', 0xA0: 'space'}); fb.setupCharacterMap(cmap)
    gl = {}; mt = {}
    def draw(geo, dx):
        pen = TTGlyphPen(None)
        polys = geo.geoms if isinstance(geo, MultiPolygon) else [geo]
        for q in polys:
            if q.geom_type != 'Polygon' or q.area < 40: continue
            q = q.simplify(.6)
            for i, ring in enumerate([q.exterior, *q.interiors]):
                pts = list(ring.coords)[:-1]
                ar = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
                if (i == 0) == (ar > 0): pts = pts[::-1]
                pts = [(round(x + dx), round(y)) for x, y in pts]
                pen.moveTo(pts[0]); [pen.lineTo(z) for z in pts[1:]]; pen.closePath()
        return pen.glyph()
    gl['.notdef'] = draw(box(0, 0, 400, 700).difference(box(60, 60, 340, 640)), 40); mt['.notdef'] = (480, 40)
    gl['space'] = TTGlyphPen(None).glyph(); mt['space'] = (210, 0)
    for n, (geo, w, l, r) in glyphs.items():
        gl[n] = draw(geo, l); mt[n] = (round(w + l + r), 0)
    fb.setupGlyf(gl)
    mt = {n: (a, fb.font['glyf'][n].xMin if getattr(fb.font['glyf'][n], 'numberOfContours', 0) else 0) for n, (a, _) in mt.items()}
    fb.setupHorizontalMetrics(mt)
    fb.setupHorizontalHeader(ascent=980, descent=-180)
    fb.setupNameTable({'familyName': 'Infinita Runa', 'styleName': 'Regular', 'copyright': 'Hecha para Mitología Infinita', 'fullName': 'Infinita Runa', 'psName': 'InfinitaRuna-Regular', 'version': 'Version 1.0'})
    fb.setupOS2(sTypoAscender=980, sTypoDescender=-180, sTypoLineGap=0, usWinAscent=1000, usWinDescent=220, sCapHeight=HU, sxHeight=HL, usWeightClass=800)
    fb.setupPost()
    # interletraje: pares abiertos
    pairs = []
    def kern(ls, rs, val):
        for a in ls:
            for b in rs:
                for x in (a, a.lower()):
                    for y in (b, b.lower()):
                        if x in glyphs and y in glyphs: pairs.append((x, y, val))
    kern('LT', 'TVYO', -40); kern('A', 'TVYOCG', -52); kern('TVY', 'A', -62); kern('T', 'O', -30); kern('O', 'TVYAX', -30); kern('F', 'AO', -44); kern('P', 'A', -66); kern('R', 'TVYO', -18); kern('K', 'O', -36); kern('V', 'O', -30); kern('L', 'A', 6); kern('D', 'AVTY', -26); kern('G', 'TVY', -14)
    seen = {}
    for a, b, v in pairs: seen[(a, b)] = v
    acc = {}
    import unicodedata as ud
    for cp, n in cmap.items():
        dcmp = ud.decomposition(chr(cp)).split() if n.startswith('uni') else []
        if dcmp: acc.setdefault(chr(int(dcmp[0], 16)), []).append(n)
    full = {}
    for (a, b), v in seen.items():
        for x in [a] + acc.get(a, []):
            for y in [b] + acc.get(b, []): full[(x, y)] = v
    fea = 'feature kern {\n' + '\n'.join(f'  pos {a} {b} {v};' for (a, b), v in full.items()) + '\n} kern;'
    fb.addOpenTypeFeatures(fea)
    fb.save(out + '.ttf')
    from fontTools.ttLib import TTFont
    f = TTFont(out + '.ttf'); f.flavor = 'woff2'; f.save(out + '.woff2')
    import os; print(len(glyphs), 'glifos', os.path.getsize(out + '.woff2'), 'bytes')

if __name__ == '__main__': build(sys.argv[1] if len(sys.argv) > 1 else 'InfinitaRuna')
