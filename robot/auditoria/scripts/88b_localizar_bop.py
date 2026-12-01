# -*- coding: utf-8 -*-
"""88b - Localizar las caras/aristas con curvas invalidas (BOP) por sub-shape."""
import FreeCAD as App
import Part
import Import
import os, json

SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"
OUT = r"C:\Learning kids\robot\auditoria\out"

for name in ["cabeza_delantera", "cabeza_trasera", "cuerpo", "oreja", "panel_trasero"]:
    doc = App.newDocument("d")
    Import.insert(os.path.join(SRC, name + ".step"), doc.Name)
    sh = [o for o in doc.Objects if hasattr(o, "Shape") and o.Shape.Faces][0].Shape
    badf, bade = [], []
    for i, f in enumerate(sh.Faces):
        try:
            r = f.check(True)
        except Exception:
            badf.append(i)
    for i, e in enumerate(sh.Edges):
        try:
            r = e.check(True)
        except Exception:
            bade.append(i)
    print("==", name, "caras malas:", len(badf), badf[:30], "aristas malas:", len(bade),
          bade[:30], flush=True)
    # tipos y centros de las caras malas
    for i in badf[:12]:
        f = sh.Faces[i]
        c = f.CenterOfMass
        print("   face %d %s A=%.1f c=(%.1f,%.1f,%.1f)" % (
            i, f.Surface.TypeId.split("::")[-1], f.Area, c.x, c.y, c.z), flush=True)
    App.closeDocument(doc.Name)
