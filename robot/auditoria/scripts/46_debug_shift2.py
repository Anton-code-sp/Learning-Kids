# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

def tb(sh, tag):
    vs, fs = sh.tessellate(0.05)
    z = (min(v.z for v in vs), max(v.z for v in vs))
    x = (min(v.x for v in vs), max(v.x for v in vs))
    print("%-14s z=%.2f..%.2f x=%.2f..%.2f  place=%s" % (tag, z[0], z[1], x[0], x[1], sh.Placement.Base))

sh = Part.Shape(); sh.read(os.path.join(FIX, "cabeza_delantera.step"))
tb(sh, "leido")
c = sh.copy()
tb(c, "copy")
m = FreeCAD.Matrix(); m.move(FreeCAD.Vector(0, 0, -35))
c.transformShape(m)
tb(c, "transformShape")
c2 = sh.transformed(m)
tb(c2, "transformed")
c3 = sh.copy(); c3.translate(FreeCAD.Vector(0, 0, -35))
tb(c3, "translate")
print("bounds malla:", [round(v, 2) for v in c3.BoundBox])
