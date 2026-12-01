# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

names = ["cuerpo", "cuerpo_alto", "cabeza_delantera", "cabeza_trasera", "cara_pantalla",
         "oreja", "escudo_led", "falda_inferior", "panel_trasero", "soporte_sensor"]
for n in names:
    f = os.path.join(FIX, n + ".step")
    sh = Part.Shape(); sh.read(f)
    sh.exportStl(os.path.join(FIX, n + ".stl"), 0.05, 0.3)
    print("STL", n, os.path.getsize(os.path.join(FIX, n + ".stl")) // 1024, "KB")
