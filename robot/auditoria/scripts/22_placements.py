# -*- coding: utf-8 -*-
import os, FreeCAD
SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc\src"
doc = FreeCAD.openDocument(os.path.join(SRC, "piezas.FCStd"))
for gname in ("Montaje", "Cama"):
    g = doc.getObject(gname)
    print("=== GROUP", gname)
    for o in g.Group:
        p = o.Placement
        sh = o.Shape
        bb = sh.BoundBox
        print("%-16s pl=(%.2f,%.2f,%.2f) rot=(%.3f,%.3f,%.3f,%.3f) shapeBB=%.2f,%.2f,%.2f..%.2f,%.2f,%.2f" % (
            o.Name, p.Base.x, p.Base.y, p.Base.z, p.Rotation.Q[0], p.Rotation.Q[1], p.Rotation.Q[2], p.Rotation.Q[3],
            bb.XMin, bb.YMin, bb.ZMin, bb.XMax, bb.YMax, bb.ZMax))
