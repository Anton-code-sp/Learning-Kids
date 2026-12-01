# -*- coding: utf-8 -*-
import os, FreeCAD, Part
SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc\src"

def load(fn):
    sh = Part.Shape(); sh.read(os.path.join(SRC, fn)); return sh

def cyl(p1, p2, r):
    v = FreeCAD.Vector(*p2) - FreeCAD.Vector(*p1)
    return Part.makeCylinder(r, v.Length, FreeCAD.Vector(*p1), v.normalize())

def slab(z, t=0.2):
    return Part.makeBox(400, 400, t, FreeCAD.Vector(-200, -200, z))

b = load("cuerpo.step")
print("VOL", round(b.Volume / 1000, 3))

for z in (40, 45, 47.0, 47.4, 50, 52.9):
    s = b.slice(FreeCAD.Vector(0, 0, 1), z)
    try:
        print("z=%.1f  edges=%d  wires=%d" % (z, len(s.Edges), len(s.Wires)))
        for w in s.Wires:
            print("    wire len=%.1f bb x %.1f..%.1f y %.1f..%.1f" % (
                w.Length, w.BoundBox.XMin, w.BoundBox.XMax, w.BoundBox.YMin, w.BoundBox.YMax))
    except Exception as e:
        print("z", z, "ERR", e)

for z0, z1 in ((43, 47), (47.5, 53)):
    c = cyl((-70, 66.131, z0), (-70, 66.131, z1), 35.4)
    print("probe r35.4 z %s..%s -> material %.2f mm3" % (z0, z1, b.common(c).Volume))

for (tx, ty) in ((-70.0, 96.131), (-95.981, 51.131), (-44.019, 51.131)):
    c = cyl((tx, ty, 44.0), (tx, ty, 47.4), 5.4)
    print("under tower %.2f,%.2f material %.2f" % (tx, ty, b.common(c).Volume))
    c2 = cyl((tx, ty, 46.0), (tx, ty, 53.6), 3.0)
    print("   probe 3.0 thru tower material %.2f mm3" % (b.common(c2).Volume))

ring_out = cyl((-70, 66.131, 47.0), (-70, 66.131, 53.5), 36.6)
ring_in = cyl((-70, 66.131, 47.0), (-70, 66.131, 53.5), 35.9)
ring = ring_out.cut(ring_in)
print("ring wall material %.2f" % b.common(ring).Volume)
