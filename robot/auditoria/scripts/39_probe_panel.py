# -*- coding: utf-8 -*-
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

p = load("panel_trasero.step")
print("panel", p.Volume / 1000)
print("--- perfil: area de material por plano y (todo el panel)")
for i in range(-197, -183):
    y = float(i)
    sl = box((-181, y, -1), (-119, y + 0.2, 31))
    v = p.common(sl).Volume
    print("   y=%d  area=%.1f mm2" % (i, v / 0.2))

def perfil(x, z, tag):
    print("--- %s x=%.1f z=%.1f" % (tag, x, z))
    anterior = None
    for i in range(-197, -183):
        y = float(i)
        sl = box((x - 0.4, y, z - 0.4), (x + 0.4, y + 0.2, z + 0.4))
        v = p.common(sl).Volume
        est = "MAT" if v > 0.0005 else "---"
        if est != anterior:
            print("     y=%d %s" % (i, est))
            anterior = est

perfil(-16.0, 16.7, "KCD1 centro")
perfil(-16.0, 10.0, "KCD1 borde inf")
perfil(-16.0, 23.0, "KCD1 borde sup")
perfil(-27.0, 16.7, "KCD1 costado izq")
perfil(0.0, 16.7, "fusible")
perfil(-132.0, 16.7, "jack")
