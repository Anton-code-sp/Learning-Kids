import FreeCAD, Part
p = r"C:\Learning kids\robot\mecanica\Armado_Robot_v3_esqueleto.FCStd"
doc = FreeCAD.openDocument(p)
o = doc.getObject("Chasis_placas")
s = o.Shape
print("solids", len(s.Solids), "vol", s.Volume)
for i, sol in enumerate(s.Solids):
    bb = sol.BoundBox
    print("  solid",i,"vol %.0f"%sol.Volume,"bb %.2f,%.2f,%.2f..%.2f,%.2f,%.2f"%(bb.XMin,bb.YMin,bb.ZMin,bb.XMax,bb.YMax,bb.ZMax))
    for f in sol.Faces:
        if f.Surface.TypeId == "Part::GeomCylinder":
            c=f.Surface
            print("     cyl r=%.3f D=%.3f bb z %.2f..%.2f"%(c.Radius,2*c.Radius,f.BoundBox.ZMin,f.BoundBox.ZMax))
print("--- separadores")
o2 = doc.getObject("Chasis_separadores")
for i, sol in enumerate(o2.Shape.Solids):
    bb=sol.BoundBox
    print("  sep",i,"bb %.2f,%.2f,%.2f..%.2f,%.2f,%.2f"%(bb.XMin,bb.YMin,bb.ZMin,bb.XMax,bb.YMax,bb.ZMax))
print("--- interruptor KCD1")
k = doc.getObject("Interruptor")
bb=k.Shape.BoundBox
print("  bb %.2f,%.2f,%.2f..%.2f,%.2f,%.2f"%(bb.XMin,bb.YMin,bb.ZMin,bb.XMax,bb.YMax,bb.ZMax))
for f in k.Shape.Faces:
    if f.Surface.TypeId=="Part::GeomCylinder":
        pass
print("--- HC_SR04")
h = doc.getObject("HC_SR04")
bb=h.Shape.BoundBox
print("  bb %.2f,%.2f,%.2f..%.2f,%.2f,%.2f"%(bb.XMin,bb.YMin,bb.ZMin,bb.XMax,bb.YMax,bb.ZMax))
for f in h.Shape.Faces:
    if f.Surface.TypeId=="Part::GeomCylinder":
        c=f.Surface
        if c.Radius < 1.2:
            print("    agujero r=%.3f D=%.3f axis=%s bb %.2f,%.2f,%.2f..%.2f,%.2f,%.2f"%(c.Radius,2*c.Radius,c.Axis,f.BoundBox.XMin,f.BoundBox.YMin,f.BoundBox.ZMin,f.BoundBox.XMax,f.BoundBox.YMax,f.BoundBox.ZMax))
print("--- Pantalla")
pa=doc.getObject("Pantalla")
bb=pa.Shape.BoundBox
print("  bb %.2f,%.2f,%.2f..%.2f,%.2f,%.2f"%(bb.XMin,bb.YMin,bb.ZMin,bb.XMax,bb.YMax,bb.ZMax))
