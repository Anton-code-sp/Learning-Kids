# -*- coding: utf-8 -*-
"""Verificacion del ensamble corregido, en coordenadas de montaje.
Transformaciones medidas de los STEP originales (cama)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import *

def T(sh, fn):
    """Aplica una transformacion rigida punto a punto via matriz 3x4 (rx,ry,rz por eje)."""
    # fn(p) -> nuevo punto
    return sh

def rigid(sh, m):
    """m = ((a,b,c,d),(e,f,g,h),(i,j,k,l)) fila = (coef x,y,z, cte)"""
    c = sh.copy()
    mt = FreeCAD.Matrix(*[v for fila in m for v in fila] + [0, 0, 0, 1])
    c.transformShape(mt)
    c.Placement = FreeCAD.Placement()
    return c

def loadf(n):
    sh = Part.Shape(); sh.read(os.path.join(FIX, n + ".step")); return sh

# --- a coordenadas de montaje ---
# cuerpo: (x, y-1.13, z+78.75)
cuerpo = rigid(loadf("cuerpo"), ((1,0,0,0),(0,1,0,-1.13),(0,0,1,78.75)))
# cabeza delantera: (x-80, z-75, 272.4-y)
frente = rigid(loadf("cabeza_delantera"), ((1,0,0,-80),(0,0,1,-75),(0,-1,0,272.4)))
# cabeza trasera: (x, z, 202.4-y)
atras = rigid(loadf("cabeza_trasera"), ((1,0,0,0),(0,0,1,0),(0,-1,0,202.4)))
# cara: (x, z-197.8, -y-35.5)
cara = rigid(loadf("cara_pantalla"), ((1,0,0,0),(0,0,1,-197.8),(0,-1,0,-35.5)))
# oreja: (80.6-z, y+8, x+197.8)
oreja = rigid(loadf("oreja"), ((0,0,-1,80.6),(0,1,0,8),(1,0,0,197.8)))
# escudo: (x, z-197.8?? ) -> escudo del pecho a (35,-60,100)
escudo = rigid(loadf("escudo_led"), ((1,0,0,35),(0,0,1,100),(0,-1,0,-60)))
# falda: (x, y, z+46.3)  (z 46.3..76)
falda = rigid(loadf("falda_inferior"), ((1,0,0,0),(0,1,0,0),(0,0,1,46.3)))

def rep(n, s):
    b = s.BoundBox
    print("%-10s vol=%.3f bb x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f" % (
        n, s.Volume/1000, b.XMin, b.XMax, b.YMin, b.YMax, b.ZMin, b.ZMax))

for n, s in (("cuerpo", cuerpo), ("frente", frente), ("atras", atras), ("cara", cara),
             ("oreja", oreja), ("escudo", escudo), ("falda", falda)):
    rep(n, s)

def inter(a, b, a_name, b_name):
    v = a.common(b).Volume
    print("  INTERF %-8s x %-8s = %8.3f mm3 %s" % (a_name, b_name, v, "" if v < 1.0 else "<-- REVISAR"))
    return v

inter(frente, atras, "frente", "atras")
inter(frente, cuerpo, "frente", "cuerpo")
inter(atras, cuerpo, "atras", "cuerpo")
inter(cara, frente, "cara", "frente")
inter(oreja, atras, "oreja", "atras")
inter(escudo, cuerpo, "escudo", "cuerpo")
inter(falda, cuerpo, "falda", "cuerpo")

# paso de tornillos M3 (Ø3,0) por las uniones
print("--- tornillos (cilindro Ø3,0 a traves de la union; 0 = pasa)")
for (x, z) in ((-50.91, 146.89), (-50.91, 248.71), (50.91, 146.89), (50.91, 248.71)):
    rod = cyl((x, -30, z), (x, 30, z), 1.5)
    print("  mitad %6.2f,%6.2f: %.2f mm3" % (x, z, frente.common(rod).Volume + atras.common(rod).Volume))
for (x, y) in ((-25.981, -15), (25.981, -15), (0, 30)):
    rod = cyl((x, y, 125), (x, y, 140), 1.5)
    print("  cabeza-cuerpo %6.2f,%5.1f: %.2f mm3" % (x, y, frente.common(rod).Volume + cuerpo.common(rod).Volume))
for (x, z) in ((-50.23, 226.8), (50.23, 226.8), (0, 139.8)):
    rod = cyl((x, -50, z), (x, -30, z), 1.5)
    print("  cara %6.2f,%6.1f: %.2f mm3" % (x, z, cara.common(rod).Volume + frente.common(rod).Volume))
