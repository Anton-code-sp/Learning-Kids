# -*- coding: utf-8 -*-
"""Fix 2: cabeza delantera y trasera.
- quita los 2 pines que chocaban con los M3 y los recoloca a 60/240 grados (r=72)
- taladros de union: Ø2,80 -> Ø2,50 (roscado M3 real)
- taladros de la cara: Ø2,80 -> Ø2,50
- cabeza trasera: avellanado 1,2 -> 2,0 y alojamientos de los pines nuevos
- cabeza delantera: bajar 35 mm para que apoye en la cama
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

SCREWS = [(29.088, 23.688), (130.912, 125.512), (130.912, 23.688), (29.088, 125.512)]
FACE = [(80.0, 132.6), (29.771, 45.6), (130.229, 45.6)]
OLD_PINS = [(29.088, 23.688), (130.912, 125.512)]
NEW_PINS = [(116.0, 136.95), (44.0, 12.25)]   # r=72 a 60 y 240 grados

def fill_and_redrill(shape, x, y, z_lo, z_hi, dia_new):
    """Rellena el taladro existente y lo perfora al diametro nuevo."""
    plug = cyl((x, y, z_lo - 0.06), (x, y, z_hi + 0.30), 1.42)
    s = shape.fuse(plug)
    s = s.cut(box((x - 6, y - 6, z_hi), (x + 6, y + 6, z_hi + 1.0)))   # recorta el relleno a la cara
    s = s.cut(cyl((x, y, z_lo), (x, y, z_hi + 0.5), dia_new / 2.0))
    return s

# ---------------- DELANTERA ----------------
f = load("cabeza_delantera.step")
print(report(f, "frente ANTES"))
v0 = f.Volume

# 1. quitar pines viejos
for (x, y) in OLD_PINS:
    f = f.cut(cyl((x, y, 74.2), (x, y, 79.5), 2.15))
print("  pines viejos fuera:", round((v0 - f.Volume), 1), "mm3 (esperado ~2x50)")

# 2. pines nuevos 3,6 mm con punta achaflanada
for (x, y) in NEW_PINS:
    f = f.fuse(cyl((x, y, 74.8), (x, y, 78.1), 1.9))
    f = f.fuse(cone((x, y, 78.1), (x, y, 78.6), 1.9, 1.25))
print(report(f, "frente + pines"))

# 3. union 4 tornillos
for (x, y) in SCREWS:
    f = fill_and_redrill(f, x, y, 69.9, 75.0, 2.5)
# 4. cara 3 tornillos
for (x, y) in FACE:
    f = fill_and_redrill(f, x, y, 39.5, 44.5, 2.5)

f = f.removeSplitter()
print(report(f, "frente DESPUES"))

for (x, y) in SCREWS:
    print("  tornillo (%.2f,%.2f) material Ø2,3 = %.3f (0 = libre)" % (x, y, probe_material(f, (x, y, 70.1), (x, y, 74.9), 1.15)))
for (x, y) in FACE:
    print("  cara (%.2f,%.2f) material Ø2,3 = %.3f" % (x, y, probe_material(f, (x, y, 39.7), (x, y, 44.3), 1.15)))
for (x, y) in NEW_PINS:
    print("  pin (%.2f,%.2f): material Ø3,6 = %.2f (esperado ~18)" % (x, y, probe_material(f, (x, y, 75.2), (x, y, 78.0), 1.8)))
for (x, y) in OLD_PINS:
    print("  pin viejo (%.2f,%.2f): sobresale material = %.3f" % (x, y, probe_material(f, (x, y, 75.1), (x, y, 78.5), 1.8)))

f = to_bed(f)
print(report(f, "frente FINAL"))
save(f, "cabeza_delantera")

# ---------------- TRASERA ----------------
r = load("cabeza_trasera.step")
print(report(r, "atras ANTES"))
for (x, y) in SCREWS:
    r = r.cut(cyl((x, y, 3.05), (x, y, 5.16), 3.4))      # avellanado 2,0
for (x, yf) in NEW_PINS:
    r = r.cut(cyl((x, yf - 150.0, -0.1), (x, yf - 150.0, 3.8), 2.1))
r = r.removeSplitter()
print(report(r, "atras DESPUES"))
for (x, y) in SCREWS:
    print("  avellanado (%.2f,%.2f): material en Ø6,4 0..2,0 = %.2f (0 = libre)" % (x, y, probe_material(r, (x, y, 0.1), (x, y, 2.0), 3.15)))
for (x, yf) in NEW_PINS:
    print("  aloj. pin (%.2f,%.2f): material Ø3,9 = %.2f (0 = libre)" % (x, yf - 150.0, probe_material(r, (x, yf - 150.0, 0.2), (x, yf - 150.0, 3.5), 1.95)))
r = to_bed(r)
save(r, "cabeza_trasera")
