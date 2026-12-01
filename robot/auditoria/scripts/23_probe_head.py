# -*- coding: utf-8 -*-
import os, FreeCAD, Part
SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc\src"

def load(fn):
    sh = Part.Shape(); sh.read(os.path.join(SRC, fn)); return sh

h = load("cabeza_delantera.step")
print("front vol", h.Volume/1000, "bb", h.BoundBox)
box = Part.makeBox(400, 400, 35, FreeCAD.Vector(-100, -100, 0))
low = h.common(box)
print("front below z35 vol", low.Volume/1000, "solids", len(low.Solids))
high = h.cut(box)
print("front above z35 vol", high.Volume/1000, "solids", len(high.Solids))

# secciones
for z in (0.2, 5, 20, 34, 36, 40, 50, 60, 70, 74, 78):
    sec = h.section(FreeCAD.Vector(0, 0, z))
    try:
        ar = sum(f.Area for f in sec.Faces)
        print("  z=%.1f area=%.1f wires=%d" % (z, ar, len(sec.Wires)))
    except Exception as e:
        print("  z", z, "err", e)
