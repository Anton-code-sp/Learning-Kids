# -*- coding: utf-8 -*-
"""Exporta cada pieza del grupo Montaje a STL en coordenadas de ensamble.
Salida: out/asm/<Nombre>.stl
"""
import os, json
import FreeCAD, Mesh, MeshPart

PATH = r"C:\Learning kids\robot\mecanica\Piezas_imprimibles.FCStd"
OUT = r"C:\Learning kids\robot\auditoria\out\asm"
os.makedirs(OUT, exist_ok=True)
doc = FreeCAD.openDocument(PATH)
grupo = doc.getObject("Montaje")
for o in grupo.Group:
    m = doc.addObject("Mesh::Feature", "m_" + o.Name)
    m.Mesh = MeshPart.meshFromShape(Shape=o.Shape, LinearDeflection=0.05, AngularDeflection=0.2, Relative=False)
    print(o.Name, "tris", m.Mesh.CountFacets)
    m.Mesh.write(os.path.join(OUT, o.Name + ".stl"))
    doc.removeObject(m.Name)
print("FIN")
