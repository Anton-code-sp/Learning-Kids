# -*- coding: utf-8 -*-
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

f = load("cabeza_delantera.step")
r = load("cabeza_trasera.step")
AXF = (80.0, 74.6)
AXR = (80.0, -75.4)
print("front bb", f.BoundBox)
print("rear  bb", r.BoundBox)

print("--- barrido delantera, anillo r=72, z 74.2..75.0")
for deg in range(0, 360, 10):
    a = math.radians(deg)
    x = AXF[0] + 72 * math.cos(a)
    y = AXF[1] + 72 * math.sin(a)
    if not (f.BoundBox.XMin - 1 <= x <= f.BoundBox.XMax + 1 and f.BoundBox.YMin - 1 <= y <= f.BoundBox.YMax + 1):
        print("  %3d sin bbox" % deg); continue
    v = probe_material(f, (x, y, 74.2), (x, y, 75.0), 1.9)
    print("  %3d (%6.2f,%6.2f) mat=%6.2f" % (deg, x, y, v))

print("--- barrido trasera, anillo r=72, z 0.0..1.0 (mirror y->-0.8-y)")
for deg in range(0, 360, 10):
    a = math.radians(deg)
    xf = AXF[0] + 72 * math.cos(a)
    yf = AXF[1] + 72 * math.sin(a)
    x, y = xf, -0.8 - yf          # punto correspondiente en el sistema de la trasera
    if not (r.BoundBox.XMin - 1 <= x <= r.BoundBox.XMax + 1 and r.BoundBox.YMin - 1 <= y <= r.BoundBox.YMax + 1):
        print("  %3d sin bbox" % deg); continue
    v = probe_material(r, (x, y, 0.0), (x, y, 1.0), 1.9)
    print("  %3d (%6.2f,%6.2f) mat=%6.2f" % (deg, x, y, v))

# donde estan los agujeros de oreja traseros
for c in r.Faces:
    if c.Surface.__class__.__name__ == "Cylinder" and abs(c.Surface.Radius - 5.0) < 0.05:
        print("EAR HOLE r5 bb", [round(v, 2) for v in (c.BoundBox.XMin, c.BoundBox.YMin, c.BoundBox.ZMin, c.BoundBox.XMax, c.BoundBox.YMax, c.BoundBox.ZMax)])
for c in f.Faces:
    if c.Surface.__class__.__name__ == "Cylinder" and abs(c.Surface.Radius - 5.0) < 0.05:
        print("EAR front r5 bb", [round(v, 2) for v in (c.BoundBox.XMin, c.BoundBox.YMin, c.BoundBox.ZMin, c.BoundBox.XMax, c.BoundBox.YMax, c.BoundBox.ZMax)])
