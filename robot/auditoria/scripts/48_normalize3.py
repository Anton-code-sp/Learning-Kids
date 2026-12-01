# -*- coding: utf-8 -*-
"""Normalizacion final verificada: mide por teselado, traslada con translated(), reexporta."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

names = ["cuerpo", "cuerpo_alto", "cabeza_delantera", "cabeza_trasera", "cara_pantalla",
         "oreja", "escudo_led", "falda_inferior", "panel_trasero", "soporte_sensor"]

def true_bbox(sh):
    vs, fs = sh.tessellate(0.05)
    return [min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs),
            max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs)]

for n in names:
    sh = Part.Shape(); sh.read(os.path.join(FIX, n + ".step"))
    sh = Part.Shape(); sh.read(os.path.join(FIX, n + ".step"))
    b = true_bbox(sh)
    dx, dy, dz = -(b[0] + b[3]) / 2.0, -(b[1] + b[4]) / 2.0, -b[2]
    if max(abs(dx), abs(dy), abs(dz)) > 1e-6:
        sh = sh.translated(FreeCAD.Vector(dx, dy, dz))
    b = true_bbox(sh)
    sh.exportStep(os.path.join(FIX, n + ".step"))
    sh.exportStl(os.path.join(FIX, n + ".stl"), 0.05)
    print("%-18s move=(%.2f,%.2f,%.2f) dims %.2f x %.2f x %.2f z=%.2f..%.2f solids=%d valid=%s" % (
        n, dx, dy, dz, b[3]-b[0], b[4]-b[1], b[5]-b[2], b[2], b[5], len(sh.Solids), sh.isValid()))
