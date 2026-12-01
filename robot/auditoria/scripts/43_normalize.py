# -*- coding: utf-8 -*-
"""Normaliza cada pieza usando el bbox REAL (teselado, no Bnd_Box inflado),
la apoya en z=0, la centra y reexporta STEP y STL con la transformacion horneada."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

names = ["cuerpo", "cuerpo_alto", "cabeza_delantera", "cabeza_trasera", "cara_pantalla",
         "oreja", "escudo_led", "falda_inferior", "panel_trasero", "soporte_sensor"]

def true_bbox(sh):
    vs, fs = sh.tessellate(0.05)
    xs = [v.x for v in vs]; ys = [v.y for v in vs]; zs = [v.z for v in vs]
    return (min(xs), min(ys), min(zs), max(xs), max(ys), max(zs))

for n in names:
    sh = Part.Shape(); sh.read(os.path.join(FIX, n + ".step"))
    b = true_bbox(sh)
    dx, dy, dz = -(b[0] + b[3]) / 2.0, -(b[1] + b[4]) / 2.0, -b[2]
    sh = sh.translated(FreeCAD.Vector(dx, dy, dz))
    # hornear la transformacion en la geometria (exportStl ignora el Placement)
    m = sh.Placement.toMatrix()
    sh2 = sh.copy()
    sh2.transformShape(m)
    sh2.Placement = FreeCAD.Placement()
    b2 = true_bbox(sh2)
    print("%-18s antes z=%.2f..%.2f  ->  dims %.2f x %.2f x %.2f  z=%.2f..%.2f  solids=%d valid=%s" % (
        n, b[2], b[5], b2[3] - b2[0], b2[4] - b2[1], b2[5] - b2[2], b2[2], b2[5],
        len(sh2.Solids), sh2.isValid()))
    sh2.exportStep(os.path.join(FIX, n + ".step"))
    sh2.exportStl(os.path.join(FIX, n + ".stl"), 0.05)
