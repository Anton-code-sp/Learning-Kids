# -*- coding: utf-8 -*-
import os, FreeCAD, Mesh, MeshPart, Part
OUT = r"C:\Learning kids\robot\auditoria\out\comp"
os.makedirs(OUT, exist_ok=True)
for name, path in [("KCD1_step", r"C:\Learning kids\robot\mecanica\componentes\KCD1-11-2P-On.step")]:
    doc = FreeCAD.newDocument("d")
    import Import
    Import.insert(path, doc.Name)
    doc.recompute()
    objs = [o for o in doc.Objects if hasattr(o, "Shape") and o.Shape.Faces]
    print(name, "objetos", len(objs))
    sh = objs[0].Shape
    bb = sh.BoundBox
    print(" bbox %.2f,%.2f,%.2f .. %.2f,%.2f,%.2f  dim %.2f x %.2f x %.2f" % (
        bb.XMin, bb.YMin, bb.ZMin, bb.XMax, bb.YMax, bb.ZMax, bb.XLength, bb.YLength, bb.ZLength))
    sol = Part.makeCompound([o.Shape for o in objs]) if len(objs) > 1 else sh
    m = MeshPart.meshFromShape(Shape=sol, LinearDeflection=0.05, AngularDeflection=0.3, Relative=False)
    m.write(os.path.join(OUT, name + ".stl"))
    print(" tris", m.CountFacets)
print("FIN")
