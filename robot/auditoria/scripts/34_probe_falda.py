# -*- coding: utf-8 -*-
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

f = load("falda_inferior.step")
print("falda solids", len(f.Solids))
for i, s in enumerate(f.Solids):
    bb = s.BoundBox
    print("  #%d vol=%.2f bb x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f" % (
        i, s.Volume / 1000, bb.XMin, bb.XMax, bb.YMin, bb.YMax, bb.ZMin, bb.ZMax))

# seccion a z=15 para ver los arcos (centros y radios)
sl = f.slice(FreeCAD.Vector(0, 0, 1), 15.0)
comp = Part.makeCompound(sl)
print("wires z=15:", len(comp.Wires))
for w in comp.Wires:
    bb = w.BoundBox
    print("   wire len=%.1f bb x %.2f..%.2f y %.2f..%.2f" % (w.Length, bb.XMin, bb.XMax, bb.YMin, bb.YMax))
