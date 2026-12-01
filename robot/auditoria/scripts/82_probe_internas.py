# -*- coding: utf-8 -*-
"""82 - Sonda: comprobar el test de caras internas y volcar el detalle BOP."""
import FreeCAD as App
import Part
import Import
import os, json

SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"
OUT = r"C:\Learning kids\robot\auditoria\out"

for name, fi in [("escudo_led", 1), ("cabeza_trasera", 9), ("cuerpo", 2)]:
    doc = App.newDocument("d")
    Import.insert(os.path.join(SRC, name + ".step"), doc.Name)
    sh = [o for o in doc.Objects if hasattr(o, "Shape") and o.Shape.Faces][0].Shape
    solid = sh.Solids[0]
    f = sh.Faces[fi]
    c = f.CenterOfMass
    u0, u1, v0, v1 = f.ParameterRange
    n = f.normalAt((u0 + u1) / 2, (v0 + v1) / 2)
    n.normalize()
    print("==", name, "face", fi, f.Surface.TypeId, "c", c, "n", n, flush=True)
    for k in (-0.2, -0.06, -0.01, 0.01, 0.06, 0.2):
        p = c + n * k
        r = []
        for cf in (True, False):
            try:
                r.append(solid.isInside(p, 1e-6, cf))
            except Exception as e:
                r.append("EXC")
        print("  k=%+.2f inside(checkFace T/F)=%s  dist=%.4f" % (k, r, sh.distToShape(Part.Vertex(p))[0]),
              flush=True)
    try:
        print("  check:", str(sh.check(True))[:3000], flush=True)
    except Exception as e:
        print("  check EXC:", str(e)[:3000], flush=True)
    App.closeDocument(doc.Name)
