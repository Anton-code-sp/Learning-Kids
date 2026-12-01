# -*- coding: utf-8 -*-
"""Fix 1: taladros roscados M3 en las 3 torres de la cabeza (cuerpo y cuerpo_alto)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

# --- cuerpo (centrado en el eje (-70, 66.131)) ---
b = load("cuerpo.step")
print(report(b, "cuerpo ANTES"))
print("torre maciza (probe 3.0):", round(probe_material(b, (-70, 96.131, 46), (-70, 96.131, 53.6), 1.5), 2))

towers_body = [(-70.0, 96.431), (-95.981, 51.131), (-44.019, 51.131)]
cuts = []
for (x, y) in towers_body:
    cuts.append(cyl((x, y, 47.75), (x, y, 53.6), 1.25))            # Ø2,50 x 5,5
    cuts.append(cone((x, y, 52.85), (x, y, 53.45), 1.70, 1.25))     # chaflan 0,4x45
nb = b
for c in cuts:
    nb = nb.cut(c)
nb = nb.removeSplitter()
print(report(nb, "cuerpo DESPUES"))
for (x, y) in towers_body:
    empty = dent = probe_material(nb, (x, y, 48.0), (x, y, 53.2), 1.15)
    print("  torre (%.3f,%.3f): material en Ø2,3 = %.2f mm3 (debe ser ~0)" % (x, y, empty))
    print("     pared lateral: ", round(probe_material(nb, (x, y, 48.0), (x, y, 53.2), 3.0), 1))
nb = nb.translated(FreeCAD.Vector(70.0, -66.131, 0))
nb = to_bed(nb)
print(report(nb, "cuerpo FINAL"))
save(nb, "cuerpo")

# --- cuerpo_alto (ya centrado en 0,0; z 78.75..157.25) ---
a = load("cuerpo_alto.step")
print(report(a, "cuerpo_alto ANTES"))
towers_alto = [(0.0, 30.0), (25.981, -15.0), (-25.981, -15.0)]
cuts = []
for (x, y) in towers_alto:
    cuts.append(cyl((x, y, 151.75), (x, y, 157.6), 1.25))
    cuts.append(cone((x, y, 156.85), (x, y, 157.45), 1.70, 1.25))
na = a
for c in cuts:
    na = na.cut(c)
na = na.removeSplitter()
print(report(na, "cuerpo_alto DESPUES"))
for (x, y) in towers_alto:
    print("  torre (%.1f,%.1f): material Ø2,3 = %.2f" % (x, y, probe_material(na, (x, y, 152.0), (x, y, 157.2), 1.15)))
na = to_bed(na)
print(report(na, "cuerpo_alto FINAL"))
save(na, "cuerpo_alto")
