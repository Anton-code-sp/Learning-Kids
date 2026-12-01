# -*- coding: utf-8 -*-
"""Lista objetos, placements y geometria de un FCStd."""
import sys, os
import FreeCAD, Part

path = r"C:\Learning kids\robot\mecanica\Piezas_imprimibles.FCStd"
doc = FreeCAD.openDocument(path)
print("DOC", doc.Name, "objs", len(doc.Objects))
for o in doc.Objects:
    try:
        sh = getattr(o, "Shape", None)
        if sh is None: 
            print("OBJ", o.Name, o.TypeId, "sin shape")
            continue
        bb = sh.BoundBox
        pl = o.Placement
        print("OBJ|%s|%s|vol=%.2f|bb=%.2f,%.2f,%.2f..%.2f,%.2f,%.2f|pl_pos=%.3f,%.3f,%.3f|rot=%s|vis=%s|parent=%s" % (
            o.Name, o.Label, sh.Volume/1000.0,
            bb.XMin, bb.YMin, bb.ZMin, bb.XMax, bb.YMax, bb.ZMax,
            pl.Base.x, pl.Base.y, pl.Base.z, pl.Rotation.Q, o.ViewObject.Visibility if hasattr(o,'ViewObject') and o.ViewObject else '?',
            o.InList[0].Name if o.InList else '-'))
    except Exception as e:
        print("ERR", o.Name, e)
