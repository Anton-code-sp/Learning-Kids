# -*- coding: utf-8 -*-
"""Exporta componentes clave a STL para medir con trimesh."""
import os, FreeCAD, Mesh, MeshPart
p = r"C:\Learning kids\robot\mecanica\Armado_Robot_v3_esqueleto.FCStd"
OUT = r"C:\Learning kids\robot\auditoria\out\comp"
os.makedirs(OUT, exist_ok=True)
doc = FreeCAD.openDocument(p)
for name in ["Interruptor", "HC_SR04", "Pantalla", "Chasis_placas", "Chasis_separadores", "Panel_trasero"]:
    o = doc.getObject(name)
    m = doc.addObject("Mesh::Feature", "m_" + name)
    m.Mesh = MeshPart.meshFromShape(Shape=o.Shape, LinearDeflection=0.08, AngularDeflection=0.3, Relative=False)
    m.Mesh.write(os.path.join(OUT, name + ".stl"))
    print(name, "tris", m.Mesh.CountFacets)
    doc.removeObject(m.Name)
print("FIN")
