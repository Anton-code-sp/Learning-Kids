# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

def true_bbox(sh):
    vs, fs = sh.tessellate(0.05)
    return (min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs),
            max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs))

sh = Part.Shape(); sh.read(os.path.join(FIX, "cabeza_delantera.step"))
b = true_bbox(sh)
print("inicial", [round(v, 2) for v in b])
t = sh.translated(FreeCAD.Vector(0, 0, -b[2]))
print("translated bbox", [round(v, 2) for v in true_bbox(t)])
print("placement", t.Placement.Base, t.Placement.Rotation.Q)
c = t.copy()
m = c.Placement.toMatrix()
c.transformShape(m)
c.Placement = FreeCAD.Placement()
print("horneado bbox", [round(v, 2) for v in true_bbox(c)])
c.exportStl(os.path.join(FIX, "_test_head.stl"), 0.05)
print("ok")
