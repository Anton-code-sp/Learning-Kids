# -*- coding: utf-8 -*-
"""Caracteriza el KCD1 por rebanadas: dimensiones de la seccion en cada profundidad."""
import FreeCAD, Part
p = r"C:\Learning kids\robot\mecanica\Armado_Robot_v3_esqueleto.FCStd"
doc = FreeCAD.openDocument(p)
o = doc.getObject("Interruptor")
s = o.Shape
bb = s.BoundBox
print("KCD1 bbox %.2f,%.2f,%.2f .. %.2f,%.2f,%.2f  dim %.2f x %.2f x %.2f" % (
    bb.XMin, bb.YMin, bb.ZMin, bb.XMax, bb.YMax, bb.ZMax, bb.XLength, bb.YLength, bb.ZLength))
print("vol", round(s.Volume, 2), "solids", len(s.Solids))
# rebanadas a lo largo de X (10.5)
for axis, name in [(0, "X"), (1, "Y"), (2, "Z")]:
    lo = [bb.XMin, bb.YMin, bb.ZMin][axis]; hi = [bb.XMax, bb.YMax, bb.ZMax][axis]
    print("--- rebanadas a lo largo de", name)
    n = 11
    for i in range(n):
        a = lo + (hi-lo)*i/n; b = lo + (hi-lo)*(i+1)/n
        box = Part.makeBox(200, 200, 200)
        # construir slab segun eje
        d = [0,0,0]
        d[axis] = 1
        base = Part.makeBox(bb.XLength+20, bb.YLength+20, bb.ZLength+20)
        base.translate(FreeCAD.Vector(bb.XMin-10, bb.YMin-10, bb.ZMin-10))
        # slab delgado
        if axis == 0:
            sl = Part.makeBox(b-a, bb.YLength+20, bb.ZLength+20); sl.translate(FreeCAD.Vector(a, bb.YMin-10, bb.ZMin-10))
        elif axis == 1:
            sl = Part.makeBox(bb.XLength+20, b-a, bb.ZLength+20); sl.translate(FreeCAD.Vector(bb.XMin-10, a, bb.ZMin-10))
        else:
            sl = Part.makeBox(bb.XLength+20, bb.YLength+20, b-a); sl.translate(FreeCAD.Vector(bb.XMin-10, bb.YMin-10, a))
        inter = s.common(sl)
        if inter.Volume < 1e-6:
            print("   %.2f..%.2f  VACIO" % (a,b)); continue
        ib = inter.BoundBox
        print("   %.2f..%.2f  dim %.2f x %.2f x %.2f  vol %.1f" % (a,b, ib.XLength, ib.YLength, ib.ZLength, inter.Volume))
