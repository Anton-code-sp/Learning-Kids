# -*- coding: utf-8 -*-
"""Fix 3b: oreja (asiento esferico), soporte (muesca 16x8) y falda (4 piezas limpias)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

# ---------- OREJA ----------
o = load("oreja.step")
OX, OY = -150.0, -30.0
o = o.fuse(cyl((OX, OY, 5.9), (OX, OY, 13.0), 4.5))
o = o.fuse(cone((OX, OY, 12.6), (OX, OY, 13.0), 4.5, 3.6))
ball = Part.makeSphere(75.0, FreeCAD.Vector(OX, OY - 8.0, 80.6))
lens = cyl((OX, OY, 5.9), (OX, OY, 10.0), 17.9).cut(ball)   # capa entre la cara plana y la esfera
print("  lente de asiento: %.3f cm3" % (lens.Volume / 1000))
o = o.fuse(lens).removeSplitter()
print(report(o, "oreja DESPUES"))
for (px, py, tag) in ((OX, OY - 8, "centro"), (OX + 16.5, OY, "borde der"), (OX - 16.5, OY, "borde izq"), (OX, OY + 16.5, "borde sup")):
    print("  asiento %-10s z 6,4..8,9 material = %.3f" % (tag, probe_material(o, (px, py, 6.4), (px, py, 8.9), 0.35)))
print("  vastago 7 mm: z 10,9..12,9 =", round(probe_material(o, (OX, OY, 10.9), (OX, OY, 12.9), 4.3), 1))
save(center_xy(to_bed(o)), "oreja")

# ---------- SOPORTE ----------
s = load("soporte_sensor.step")
bb = s.BoundBox
s = s.cut(box((-8.0, bb.YMin - 3, 23.70), (8.0, bb.YMax + 3, 28.85)))
s = s.removeSplitter()
print(report(s, "soporte DESPUES"))
print("  muesca libre 16x8: material x -6..6 z 24..28 =", round(probe_material(s, (0, -190, 23.9), (0, -190, 28.6), 5.9), 2))
save(center_xy(to_bed(s)), "soporte_sensor")

# ---------- FALDA ----------
fa = load("falda_inferior.step")
parts = []
for sol in fa.Solids:
    bb2 = sol.BoundBox
    if bb2.XLength > 60:
        pieces = sol.cut(box((bb2.XMin + 43.0, bb2.YMin - 1, -.1), (bb2.XMax - 43.0, bb2.YMax + 1, 30))).Solids
        parts.extend(pieces)
    else:
        parts.append(sol)
print("  trozos tras separar:", len(parts))
clean = []
for p in parts:
    b = p.BoundBox
    cx = (b.XMin + b.XMax) / 2
    cy = b.YMin
    for (ax, ay) in ((-67.105, 69.436), (-22.895, 69.436), (22.688, 70.213), (67.312, 70.213)):
        if abs(ax - cx) < 12:
            cy = ay
    p = p.cut(cyl((cx, cy, -1), (cx, cy, 31), 70.35))
    p = p.cut(box((b.XMin - 2, b.YMin - 2, 29.70), (b.XMax + 2, b.YMax + 2, 31)))
    p = p.removeSplitter()
    for q in p.Solids:
        if q.Volume / 1000 >= 0.4:
            clean.append(q)
        else:
            print("    (descartada esquirla de %.3f cm3)" % (q.Volume / 1000))
clean.sort(key=lambda x: x.BoundBox.XMin)
print("  piezas utiles:", len(clean))
row, dx = None, 0.0
for p in clean:
    b = p.BoundBox
    q = p.translated(FreeCAD.Vector(dx - b.XMin, 0, 0))
    row = q if row is None else row.fuse(q)
    dx += b.XLength + 5.0
row = row.removeSplitter()
print(report(row, "falda DESPUES"))
for q in row.Solids:
    b = q.BoundBox
    print("    pieza %.1f x %.1f x %.1f  x %.1f..%.1f" % (b.XLength, b.YLength, b.ZLength, b.XMin, b.XMax))
save(center_xy(to_bed(row)), "falda_inferior")
