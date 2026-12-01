# -*- coding: utf-8 -*-
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

OX, OY = -150.0, -30.0
o = load("oreja.step")
print("base", o.BoundBox)
c1 = cyl((OX, OY, 5.9), (OX, OY, 13.0), 4.5)
print("stem", c1.BoundBox)
c2 = cone((OX, OY, 12.6), (OX, OY, 13.0), 4.5, 3.6)
print("cone", c2.BoundBox)
ball = Part.makeSphere(75.0, FreeCAD.Vector(OX, OY - 8.0, 80.6))
print("ball", ball.BoundBox)
big = cyl((OX, OY, 5.9), (OX, OY, 10.0), 17.9)
print("big", big.BoundBox)
lens = big.cut(ball)
print("lens", lens.BoundBox, "vol", lens.Volume / 1000, "solids", len(lens.Solids))
o2 = o.fuse(c1)
print("o+stem", o2.BoundBox, len(o2.Solids))
o3 = o2.fuse(c2)
print("o+cone", o3.BoundBox, len(o3.Solids))
o4 = o3.fuse(lens)
print("o+lens", o4.BoundBox, len(o4.Solids))
