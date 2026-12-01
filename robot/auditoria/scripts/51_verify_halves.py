# -*- coding: utf-8 -*-
"""Prueba de acople real entre las dos mitades de la cabeza (traslacion pura)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

def loadf(n):
    sh = Part.Shape(); sh.read(os.path.join(FIX, n + ".step")); return sh

f = loadf("cabeza_delantera")
r = loadf("cabeza_trasera").translated(FreeCAD.Vector(0, 150, 75))
print("frente bb", [round(v, 2) for v in (f.BoundBox.XMin, f.BoundBox.YMin, f.BoundBox.ZMin,
                                          f.BoundBox.XMax, f.BoundBox.YMax, f.BoundBox.ZMax)])
print("atras  bb", [round(v, 2) for v in (r.BoundBox.XMin, r.BoundBox.YMin, r.BoundBox.ZMin,
                                          r.BoundBox.XMax, r.BoundBox.YMax, r.BoundBox.ZMax)])
i = f.common(r)
print("INTERFERENCIA mitades = %.3f mm3 (0 = encajan)" % i.Volume)

# pines: cilindro de prueba Ø4,2 (alojamiento) y paso de tornillo M3
print("pines nuevos (deben quedar dentro del alojamiento trasero):")
for (x, y) in ((116.0, 136.95), (44.0, 12.25)):
    print("  pin %.1f,%.1f  material trasero en Ø4,0 desde z=75,1 a 78,4: %.3f" % (
        x, y, r.common(cyl((x, y, 75.1), (x, y, 78.4), 2.0)).Volume))
print("tornillos de union (Ø3,0 debe pasar de lado a lado):")
for (x, y) in ((29.088, 23.688), (130.912, 125.512), (130.912, 23.688), (29.088, 125.512)):
    v = f.common(cyl((x, y, 68, ), (x, y, 79.5, ), 1.5)).Volume + r.common(cyl((x, y, 68), (x, y, 79.5), 1.5)).Volume
    print("  %6.2f,%6.2f  material en el eje = %.3f mm3" % (x, y, v))
