# -*- coding: utf-8 -*-
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

for name, ax, zz in (("cabeza_delantera", (80.0, 74.6), 74.5), ("cabeza_trasera", (80.0, -75.4), 0.5)):
    sh = load(name + ".step")
    sl = sh.slice(FreeCAD.Vector(0, 0, 1), zz)
    comp = Part.makeCompound(sl)
    print("=== %s  z=%.1f  wires=%d" % (name, zz, len(comp.Wires)))
    for w in comp.Wires:
        bb = w.BoundBox
        rmin = min(math.hypot(v.X - ax[0], v.Y - ax[1]) for v in w.Vertexes)
        rmax = max(math.hypot(v.X - ax[0], v.Y - ax[1]) for v in w.Vertexes)
        print("   wire len=%7.1f r=%.2f..%.2f  ang=%.0f..%.0f" % (
            w.Length, rmin, rmax,
            math.degrees(math.atan2(bb.YMin - ax[1], bb.XMin - ax[0])),
            math.degrees(math.atan2(bb.YMax - ax[1], bb.XMax - ax[0]))))

# espesor radial del anillo de union en varios angulos
f = load("cabeza_delantera.step")
for deg in (0, 30, 90, 180, 225, 270):
    a = math.radians(deg)
    seg = []
    for rr in [60 + i * 0.25 for i in range(65)]:
        x = 80 + rr * math.cos(a)
        y = 74.6 + rr * math.sin(a)
        v = probe_material(f, (x, y, 74.3), (x, y, 74.9), 0.12)
        seg.append((rr, v > 0.001))
    bands = []
    start = None
    for rr, ok in seg:
        if ok and start is None:
            start = rr
        if not ok and start is not None:
            bands.append((start, rr - 0.25)); start = None
    if start is not None:
        bands.append((start, seg[-1][0]))
    print("ang %3d bandas de material r: %s" % (deg, ["%.2f-%.2f" % b for b in bands]))
