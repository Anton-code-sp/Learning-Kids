# -*- coding: utf-8 -*-
import sys, os
import FreeCAD, Part, Import
BASE = r"C:\Learning kids\robot\mecanica\imprimibles"
p = "cabeza_delantera"
doc = FreeCAD.newDocument("x")
Import.insert(os.path.join(BASE, p + ".step"), doc.Name)
doc.recompute()
o = [x for x in doc.Objects if hasattr(x, "Shape") and x.Shape.Faces][0]
s = o.Shape
print("SHAPE bbox", s.BoundBox)
for i, sol in enumerate(s.Solids):
    bb = sol.BoundBox
    print("SOLID", i, "vol", round(sol.Volume, 2), "bb", round(bb.XMin,2), round(bb.YMin,2), round(bb.ZMin,2),
          round(bb.XMax,2), round(bb.YMax,2), round(bb.ZMax,2), "dim", round(bb.XLength,2), round(bb.YLength,2), round(bb.ZLength,2))
print("n faces", len(s.Faces), "n shells", len(s.Shells), "n solids", len(s.Solids))
for i, f in enumerate(s.Faces):
    bb = f.BoundBox
    try: st = f.Surface.TypeId
    except Exception: st = "?"
    print(i, st, "area", round(f.Area,1), "bb", round(bb.XMin,1), round(bb.YMin,1), round(bb.ZMin,1), round(bb.XMax,1), round(bb.YMax,1), round(bb.ZMax,1))
