# -*- coding: utf-8 -*-
"""Utilidades de cirugia B-Rep para las piezas imprimibles."""
import os, math
import FreeCAD, Part

SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc\src"
FIX = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc\fixed"
os.makedirs(FIX, exist_ok=True)


def load(fn):
    sh = Part.Shape()
    sh.read(os.path.join(SRC, fn))
    return sh


def V(x, y, z):
    return FreeCAD.Vector(x, y, z)


def cyl(p1, p2, r):
    v = FreeCAD.Vector(*p2) - FreeCAD.Vector(*p1)
    return Part.makeCylinder(r, v.Length, FreeCAD.Vector(*p1), v.normalize())


def cone(p1, p2, r1, r2):
    v = FreeCAD.Vector(*p2) - FreeCAD.Vector(*p1)
    return Part.makeCone(r1, r2, v.Length, FreeCAD.Vector(*p1), v.normalize())


def box(p1, p2):
    """Caja axis-aligned entre dos esquinas."""
    x1, y1, z1 = p1
    x2, y2, z2 = p2
    return Part.makeBox(abs(x2 - x1), abs(y2 - y1), abs(z2 - z1),
                        FreeCAD.Vector(min(x1, x2), min(y1, y2), min(z1, z2)))


def ring(p1, p2, r_in, r_out):
    return cyl(p1, p2, r_out).cut(cyl(p1, p2, r_in))


def bottom(shape):
    return round(shape.BoundBox.ZMin, 4)


def to_bed(shape):
    """Apoya la pieza en z=0 conservando x,y."""
    dz = shape.BoundBox.ZMin
    if abs(dz) > 1e-6:
        shape = shape.translated(FreeCAD.Vector(0, 0, -dz))
    return shape


def center_xy(shape, keep=(0.0, 0.0)):
    bb = shape.BoundBox
    dx = (bb.XMin + bb.XMax) / 2 - keep[0]
    dy = (bb.YMin + bb.YMax) / 2 - keep[1]
    return shape.translated(FreeCAD.Vector(-dx, -dy, 0))


def report(shape, name=""):
    bb = shape.BoundBox
    return ("%s: vol=%.3f cm3 solids=%d valid=%s dims=%.2f x %.2f x %.2f z=%.2f..%.2f" % (
        name, shape.Volume / 1000.0, len(shape.Solids), shape.isValid(),
        bb.XLength, bb.YLength, bb.ZLength, bb.ZMin, bb.ZMax))


def save(shape, name):
    out = os.path.join(FIX, name)
    shape.exportStep(out + ".step")
    shape.exportStl(out + ".stl")
    print("SAVED", out)
    return out


def probe_material(shape, p1, p2, r):
    return shape.common(cyl(p1, p2, r)).Volume
