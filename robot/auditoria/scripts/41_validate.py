# -*- coding: utf-8 -*-
"""Validacion final: recarga los STEP corregidos, comprueba y reexporta STL."""
import sys, os, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

names = ["cuerpo", "cuerpo_alto", "cabeza_delantera", "cabeza_trasera", "cara_pantalla",
         "oreja", "escudo_led", "falda_inferior", "panel_trasero", "soporte_sensor"]
for n in names:
    f = os.path.join(FIX, n + ".step")
    sh = Part.Shape(); sh.read(f)
    bb = sh.BoundBox
    ok = sh.isValid() and len(sh.Solids) >= 1
    stl = os.path.join(FIX, n + ".stl")
    sh.exportStl(stl)
    print("%-18s %s solids=%d vol=%.3f dims=%.2fx%.2fx%.2f zmin=%.2f stl=%d KB" % (
        n, "OK " if ok else "MAL", len(sh.Solids), sh.Volume / 1000, bb.XLength, bb.YLength, bb.ZLength,
        bb.ZMin, os.path.getsize(stl) // 1024))
