# -*- coding: utf-8 -*-
"""83 - Sonda: ejes reales de las caras cilindricas y circulos de sus aristas."""
import FreeCAD as App
import Part
import Import
import os

SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"
for name in ["cabeza_trasera", "cabeza_delantera"]:
    doc = App.newDocument("d")
    Import.insert(os.path.join(SRC, name + ".step"), doc.Name)
    sh = [o for o in doc.Objects if hasattr(o, "Shape") and o.Shape.Faces][0].Shape
    print("=====", name, flush=True)
    for i, f in enumerate(sh.Faces):
        if f.Surface.TypeId != "Part::GeomCylinder":
            continue
        s = f.Surface
        if abs(s.Radius - 69) > 0.1 and abs(s.Radius - 75) > 0.1:
            continue
        print(" face %d r=%.3f axis=%s center=%s" % (i, s.Radius, s.Axis, s.Center), flush=True)
        for e in f.Edges:
            c = e.Curve
            if c.TypeId == "Part::GeomCircle":
                print("    circle r=%.3f center=%s axis=%s" % (c.Radius, c.Center, c.Axis), flush=True)
    App.closeDocument(doc.Name)
