# -*- coding: utf-8 -*-
"""Fix 3: cara de pantalla, escudo, soporte del sensor, oreja y falda."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

# ---------- CARA DE PANTALLA: Ø121,20 y espesor 4,50 ----------
c = load("cara_pantalla.step")
print(report(c, "cara ANTES"))
CX, CY = -75.0, -70.0
c = c.cut(ring((CX, CY, -0.5), (CX, CY, 6.0), 60.60, 61.5))
c = c.cut(box((CX - 70, CY - 70, 4.5), (CX + 70, CY + 70, 6.0)))
c = c.removeSplitter()
print(report(c, "cara DESPUES"))
# comprobar diametro exterior
for deg in (0, 90, 180, 270):
    a = math.radians(deg)
    for rr in (60.5, 60.7):
        x = CX + rr * math.cos(a); y = CY + rr * math.sin(a)
        print("  r=%.1f a %d material=%.4f" % (rr, deg, probe_material(c, (x, y, 0.2), (x, y, 4.3), 0.1)))
c = to_bed(c)
c = center_xy(c)
save(c, "cara_pantalla")

# ---------- ESCUDO: Ø13,80 (holgura 0,10/lado en el hueco Ø14) ----------
e = load("escudo_led.step")
print(report(e, "escudo ANTES"))
bb = e.BoundBox
EX, EY = (bb.XMin + bb.XMax) / 2, (bb.YMin + bb.YMax) / 2
e = e.cut(ring((EX, EY, -0.5), (EX, EY, 2.5), 6.90, 7.5))
e = e.removeSplitter()
print(report(e, "escudo DESPUES"))
save(center_xy(to_bed(e)), "escudo_led")

# ---------- SOPORTE DEL SENSOR: muesca 16 x 8 ----------
s = load("soporte_sensor.step")
print(report(s, "soporte ANTES"))
bb = s.BoundBox
s = s.cut(box((-8.0, bb.YMin - 2, 67.0), (8.0, bb.YMax + 2, 75.2)))
s = s.removeSplitter()
print(report(s, "soporte DESPUES"))
save(center_xy(to_bed(s)), "soporte_sensor")

# ---------- OREJA: vastago 7,0 y asiento esferico R75 ----------
o = load("oreja.step")
print(report(o, "oreja ANTES"))
OX, OY = -150.0, -30.0
o = o.fuse(cyl((OX, OY, 5.9), (OX, OY, 13.0), 4.5))
o = o.fuse(cone((OX, OY, 12.6), (OX, OY, 13.0), 4.5, 3.6))
ball = Part.makeSphere(75.0, FreeCAD.Vector(OX, OY - 8.0, 80.6))
lens = ball.common(cyl((OX, OY, 5.9), (OX, OY, 20.0), 17.9))
o = o.fuse(lens)
o = o.removeSplitter()
print(report(o, "oreja DESPUES"))
print("  vastago nuevo: material z 11..13 =", round(probe_material(o, (OX, OY, 11.2), (OX, OY, 12.9), 4.3), 1))
print("  asiento: espesor radial del labio z 6,5..8,0 =", round(probe_material(o, (OX + 16.5, OY, 6.5), (OX + 16.5, OY, 8.0), 0.3), 2))
save(center_xy(to_bed(o)), "oreja")

# ---------- FALDA: 29,70 de alto, interior Ø140,6, 4 piezas separadas ----------
fa = load("falda_inferior.step")
print(report(fa, "falda ANTES"))
parts = []
for sol in fa.Solids:
    bb = sol.BoundBox
    # el solido fusionado se corta por el hueco entre los dos esquineros
    if bb.XLength > 60:
        h = Part.makeBox(0.4, 20, 29.95, FreeCAD.Vector(-47.1, -10, 0))
        pieces = sol.cut(h).Solids
        print("  solid fusionado -> %d piezas" % len(pieces))
        for p in pieces:
            parts.append(p)
    else:
        parts.append(sol)
parts.sort(key=lambda p: p.BoundBox.XMin)
print("  piezas:", len(parts))
clean = []
for p in parts:                      # por pieza: rebajar altura interior con su propio centro
    bb = p.BoundBox
    cx = (bb.XMin + bb.XMax) / 2
    cy = (bb.YMin + bb.YMax) / 2
    # centros reales de los arcos medidos en el STEP
    for (ax, ay) in ((-67.105, 69.436), (-22.895, 69.436), (22.688, 70.213), (67.312, 70.213)):
        if abs(ax - cx) < 12:
            cy = ay
    p = p.cut(cyl((cx, cy, -1), (cx, cy, 31), 70.35))
    p = p.cut(box((bb.XMin - 2, bb.YMin - 2, 29.70), (bb.XMax + 2, bb.YMax + 2, 31)))
    p = p.removeSplitter()
    clean.append(p)

row = None
dx = 0.0
for p in clean:
    bb = p.BoundBox
    q = p.translated(FreeCAD.Vector(dx - bb.XMin, 0, 0))
    row = q if row is None else row.fuse(q)
    dx += bb.XLength + 5.0
row = row.removeSplitter()
print(report(row, "falda DESPUES"))
print("  piezas finales:", len(row.Solids))
for s2 in row.Solids:
    b2 = s2.BoundBox
    print("    pieza x %.1f..%.1f z %.2f..%.2f" % (b2.XMin, b2.XMax, b2.ZMin, b2.ZMax))
save(center_xy(to_bed(row)), "falda_inferior")
