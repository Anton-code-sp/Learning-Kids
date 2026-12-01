# -*- coding: utf-8 -*-
"""Consulta exacta de caras planas en una region (para resolver agujeros 'fantasma')."""
import FreeCAD, Part
PATH = r"C:\Learning kids\robot\mecanica\Piezas_imprimibles.FCStd"
doc = FreeCAD.openDocument(PATH)
s = doc.getObject("Cuerpo").Shape
print("== Caras planas de Cuerpo con |n.z|>0.9 y z en 125..133, ordenadas")
rows = []
for i, f in enumerate(s.Faces):
    try:
        if f.Surface.TypeId != "Part::GeomPlane": continue
    except Exception: continue
    n = f.normalAt(0,0)
    if abs(n.z) < 0.9: continue
    bb = f.BoundBox
    if bb.ZMin < 125 or bb.ZMax > 133: continue
    rows.append((round(f.CenterOfMass.z,6), round(f.Area,4), i, round(bb.XMin,3), round(bb.YMin,3), round(bb.XMax,3), round(bb.YMax,3)))
for r in sorted(rows):
    print("  z=%.6f A=%.4f face%d x[%.3f..%.3f] y[%.3f..%.3f]" % (r[0], r[1], r[2], r[3], r[5], r[4], r[6]))
# volumen de una caja de prueba alrededor de la torre a 90 grados
import Part as P
box = P.makeBox(11, 12, 8)   #  x 11, y 12, z 8
box.translate(FreeCAD.Vector(-5.5, 24.0, 125.0))
inter = s.common(box)
print("Volumen caja torre 90 (11x12x8 desde 125):", round(inter.Volume,3), " de ", 11*12*8)
# rayos a lo largo del eje de la torre
for (x,y) in [(0,29.7),(25.98,-15),(-25.98,-15)]:
    for z0 in (140.0, 133.0, 131.9, 130.0):
        line = Part.LineSegment(FreeCAD.Vector(x,y,z0), FreeCAD.Vector(x,y,z0-30))
        try:
            hits = s.ancestorsOfType
        except Exception: pass
print("== interseccion con cilindro de prueba d3.0 en el eje de cada torre")
for (x,y) in [(0,29.7),(25.98,-15),(-25.98,-15)]:
    c = Part.makeCylinder(1.5, 20)
    c.translate(FreeCAD.Vector(x,y,124))
    inter = s.common(c)
    print("  torre (%.2f,%.2f): volumen solido en cilindro d3.0 z124..144 = %.3f mm3" % (x,y,inter.Volume))
