# -*- coding: utf-8 -*-
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

fa = load("falda_inferior.step")
print("falda solids", len(fa.Solids))
for i, s in enumerate(fa.Solids):
    bb = s.BoundBox
    print("  #%d vol=%.2f x %.2f..%.2f" % (i, s.Volume / 1000, bb.XMin, bb.XMax))
    if bb.XLength > 60:
        fused = s

print("material a lo largo del hueco (y=0,z=15):")
for xx in [x * 0.5 for x in range(-96, -80)]:
    v = probe_material(fa, (xx, 0, 14.5), (xx, 0, 15.5), 0.15)
    if v > 0.0005:
        print("   x=%.1f mat=%.4f" % (xx, v))
print("material en los extremos y=+-3 (z=15):")
for yy in (-3.0, -2.5, 0.0, 2.5, 3.0):
    row = []
    for xx in [x * 0.5 for x in range(-94, -88)]:
        v = probe_material(fa, (xx, yy, 14.5), (xx, yy, 15.5), 0.15)
        row.append("1" if v > 0.0005 else ".")
    print("   y=%5.1f  x -47..-44: %s" % (yy, "".join(row)))
