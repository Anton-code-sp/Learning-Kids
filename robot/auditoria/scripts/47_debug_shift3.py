# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

def tb(sh, tag):
    vs, fs = sh.tessellate(0.05)
    print("%-22s z=%.2f..%.2f  place=%s" % (tag, min(v.z for v in vs), max(v.z for v in vs), sh.Placement.Base))

sh = Part.Shape(); sh.read(os.path.join(FIX, "cabeza_delantera.step"))
m = FreeCAD.Matrix(); m.move(FreeCAD.Vector(0, 0, -35))

a = sh.copy(); a.transformShape(m); tb(a, "transform + sin reset")
b = sh.copy(); b.transformShape(m); b.Placement = FreeCAD.Placement(); tb(b, "transform + reset")
d = sh.copy(); d.transformShape(m); d.Placement.Base = FreeCAD.Vector(0, 0, 0); tb(d, "transform + base0")
e = sh.copy(); e.transformShape(m); e.Placement.Base = FreeCAD.Vector(0, 0, 0)
print("e bounds", [round(v, 2) for v in e.BoundBox])
# exportar y releer
for k, s in (("a", a), ("b", b)):
    p = os.path.join(FIX, "_t_%s.step" % k)
    s.exportStep(p)
    r = Part.Shape(); r.read(p)
    tb(r, "releido " + k)
