# -*- coding: utf-8 -*-
"""Panel v2: parche con solape de 0,05 para evitar caras coincidentes (crack de malla)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

AX, AY = -150.0, -257.502
p = load("panel_trasero.step")
shell = cyl((AX, AY, -1), (AX, AY, 31), 73.05).cut(cyl((AX, AY, -1), (AX, AY, 31), 69.90))

patch = box((-177.6, -196, 8.3), (-154.4, -183, 25.2)).common(shell)
p = p.fuse(patch)
p = p.cut(box((-175.0, -196, 10.1), (-157.0, -183, 23.3)))
p = p.cut(cyl((-150.0, -196, 16.7), (-150.0, -182, 16.7), 6.15))

# jack
p = p.fuse(cyl((-132.0, -193, 16.7), (-132.0, -183.5, 16.7), 4.02))
p = p.cut(box((-180, -200, -1), (-120, -182, 31)).cut(cyl((AX, AY, -1), (AX, AY, 31), 73.0)))
p = p.cut(box((-143, -200, 5.0), (-121, -182, 28.0)).common(cyl((AX, AY, -1), (AX, AY, 31), 70.0)))
ux, uy = 18.0, 73.0
n = math.hypot(ux, uy); ux, uy = ux / n, uy / n
def at(r):
    return (AX + r * ux, AY + r * uy, 16.7)
p = p.fuse(cyl(at(64.5), at(70.2), 8.0))
p = p.cut(cyl(at(58.0), at(77.0), 4.15))
p = p.removeSplitter()

# limpieza: fusionar y comprobar que sea un solido cerrado
print(report(p, "panel v2"))
print("  ventana KCD1 18,0:", [round(probe_material(p, (xx, -190, 12), (xx, -187, 21), 0.3), 2) for xx in (-175.4, -174.7, -157.3, -156.6)])
print("  jack eje libre:", round(probe_material(p, at(60), at(76), 4.0), 4))

b = p.tessellate(0.05)
z = [v.z for v in b[0]]
p2 = p.translated(FreeCAD.Vector(0, 0, 0))
p2.exportStep(os.path.join(FIX, "panel_trasero.step"))
p2.exportStl(os.path.join(FIX, "panel_trasero.stl"), 0.05)
print("EXPORTADO")
