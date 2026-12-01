# -*- coding: utf-8 -*-
"""Normaliza con matriz horneada en la geometria (sin Placement)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

names = ["cuerpo", "cuerpo_alto", "cabeza_delantera", "cabeza_trasera", "cara_pantalla",
         "oreja", "escudo_led", "falda_inferior", "panel_trasero", "soporte_sensor"]

def true_bbox(sh):
    vs, fs = sh.tessellate(0.05)
    return [min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs),
            max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs)]

def bake(sh, dx, dy, dz):
    c = sh.copy()
    m = FreeCAD.Matrix()
    m.move(FreeCAD.Vector(dx, dy, dz))
    c.transformShape(m)
    c.Placement = FreeCAD.Placement()
    return c

for n in names:
    sh = Part.Shape(); sh.read(os.path.join(FIX, n + ".step"))
    # si quedo con Placement, primero lo horneo
    if sh.Placement.Base.Length > 1e-9:
        sh = bake(sh, *sh.Placement.Base)
    b = true_bbox(sh)
    sh = bake(sh, -(b[0] + b[3]) / 2.0, -(b[1] + b[4]) / 2.0, -b[2])
    b2 = true_bbox(sh)
    print("%-18s dims %.2f x %.2f x %.2f  z=%.2f..%.2f  solids=%d valid=%s" % (
        n, b2[3] - b2[0], b2[4] - b2[1], b2[5] - b2[2], b2[2], b2[5], len(sh.Solids), sh.isValid()))
    sh.exportStep(os.path.join(FIX, n + ".step"))
    sh.exportStl(os.path.join(FIX, n + ".stl"), 0.05)
