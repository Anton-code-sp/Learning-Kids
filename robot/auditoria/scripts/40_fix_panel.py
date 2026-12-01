# -*- coding: utf-8 -*-
"""Fix 4: panel trasero.
- calado KCD1 19,5x13,5 -> 18,0x13,2 (se rellena la pared y se recorta a la medida del bisel real)
- portafusible Ø12,0 -> Ø12,3
- jack de carga: de oblicuo 14,3 grados a RADIAL Ø8,3 con refuerzo interior
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

AX, AY = -150.0, -257.502
p = load("panel_trasero.step")
print(report(p, "panel ANTES"))

shell = cyl((AX, AY, -1), (AX, AY, 31), 73.0).cut(cyl((AX, AY, -1), (AX, AY, 31), 70.0))

# --- 1. KCD1: relleno la ventana con pared nueva y recorto a 18,0 x 13,2 ---
patch = box((-177.6, -196, 8.3), (-154.4, -183, 25.2)).common(shell)
print("  parche KCD1: %.3f cm3 (ventana 19,5x13,5x3 = 0,79)" % (patch.Volume / 1000))
p = p.fuse(patch)
p = p.cut(box((-175.0, -196, 10.1), (-157.0, -183, 23.3)))

# --- 2. portafusible Ø12,3 ---
p = p.cut(cyl((-150.0, -196, 16.7), (-150.0, -182, 16.7), 6.15))

# --- 3. jack: tapar el oblicuo, restaurar superficie y perforar radial ---
p = p.fuse(cyl((-132.0, -193, 16.7), (-132.0, -183.5, 16.7), 4.02))
p = p.cut(box((-180, -200, -1), (-120, -182, 31)).cut(cyl((AX, AY, -1), (AX, AY, 31), 73.0)))
p = p.cut(box((-143, -200, 5.0), (-121, -182, 28.0)).common(cyl((AX, AY, -1), (AX, AY, 31), 70.0)))

ux, uy = 18.0, 73.0
n = math.hypot(ux, uy)
ux, uy = ux / n, uy / n
def at(r, off=0.0):
    return (AX + r * ux, AY + r * uy, 16.7 + off)
boss = cyl(at(64.5), at(70.2), 8.0)
p = p.fuse(boss)
p = p.cut(cyl(at(58.0), at(77.0), 4.15))
p = p.removeSplitter()
print(report(p, "panel DESPUES"))

# comprobaciones
print("  KCD1 ancho libre: material en x=-175,3 y -174,6 y -157,4 y -156,7")
for xx in (-175.3, -174.6, -157.4, -156.7):
    print("    x=%.1f  mat=%.3f" % (xx, probe_material(p, (xx, -190, 12), (xx, -187, 21), 0.3)))
print("  fusible Ø12,3: material en r=6,05 y r=6,35 (0 y >0)")
print("    r=6,05: %.3f   r=6,35: %.3f" % (
    probe_material(p, (-150 + 6.05, -196, 16.7), (-150 + 6.05, -183, 16.7), 0.1),
    probe_material(p, (-150 + 6.35, -196, 16.7), (-150 + 6.35, -183, 16.7), 0.1)))
print("  jack radial: agujero Ø8,3 desde r=58 a r=77")
print("    material en el eje (debe ser 0): %.4f" % probe_material(p, at(60), at(76), 4.0))
print("    refuerzo r 64..70 fuera del agujero: %.1f mm3" % probe_material(p, at(64.5), at(70.0), 7.5))

save(center_xy(to_bed(p)), "panel_trasero")
