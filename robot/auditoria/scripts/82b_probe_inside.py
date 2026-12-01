# -*- coding: utf-8 -*-
"""82b - Sonda del clasificador isInside y de puntos reales sobre caras."""
import FreeCAD as App
import Part
import Import
import os

SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"

doc = App.newDocument("d")
Import.insert(os.path.join(SRC, "escudo_led.step"), doc.Name)
for o in doc.Objects:
    print("OBJ", o.Name, o.TypeId, "faces", len(o.Shape.Faces) if hasattr(o, "Shape") else "-", flush=True)
sh = [o for o in doc.Objects if hasattr(o, "Shape") and o.Shape.Faces][0].Shape
solid = sh.Solids[0]
print("solids", len(sh.Solids), "vol", sh.Volume)
for p in [App.Vector(0, 0, 0), App.Vector(0, 0, 5), App.Vector(10, 0, 1),
          App.Vector(0, 0, 1), App.Vector(6.9, 0, 1), App.Vector(7.0, 0, 1),
          App.Vector(100, 100, 100)]:
    print(" p", p, "solid.isInside", solid.isInside(p, 1e-6, True),
          "shape.isInside", sh.isInside(p, 1e-6, True),
          "dist", round(sh.distToShape(Part.Vertex(p))[0], 3), flush=True)
f = sh.Faces[1]
u0, u1, v0, v1 = f.ParameterRange
pm = f.value((u0 + u1) / 2, (v0 + v1) / 2)
nm = f.normalAt((u0 + u1) / 2, (v0 + v1) / 2)
nm.normalize()
print("face1 param", f.ParameterRange, "pm", pm, "nm", nm, flush=True)
for k in (-0.2, -0.01, 0.01, 0.2):
    p = pm + nm * k
    print("  k=%+.2f p=%s inside=%s dist=%.4f" % (k, p, solid.isInside(p, 1e-6, True),
          sh.distToShape(Part.Vertex(p))[0]), flush=True)
