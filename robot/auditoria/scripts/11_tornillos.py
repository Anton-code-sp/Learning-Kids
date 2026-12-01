# -*- coding: utf-8 -*-
"""Pruebas de tornillo: cilindro de prueba a lo largo del eje de cada tornillo,
interseccion con cada pieza -> mm3 de material que bloquea.
Salida: out/tornillos.json
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
import trimesh
from geomlib import load, probe, fmt

OUT = r"C:\Learning kids\robot\auditoria\out"

def rod(p0, p1, d=3.0, seg=48):
    p0 = np.asarray(p0, float); p1 = np.asarray(p1, float)
    v = p1 - p0; L = np.linalg.norm(v); u = v/L
    a = np.array([0,1.0,0]) if abs(u[1]) < 0.9 else np.array([1.0,0,0])
    e1 = np.cross(u, a); e1 /= np.linalg.norm(e1); e2 = np.cross(u, e1)
    th = np.linspace(0, 2*np.pi, seg, endpoint=False)
    ring = np.outer(np.cos(th), e1) + np.outer(np.sin(th), e2)
    verts = np.vstack([p0 + ring*d/2, p1 + ring*d/2, p0, p1])
    faces = []
    n = seg
    for i in range(n):
        j = (i+1) % n
        faces.append([i, j, n+j]); faces.append([i, n+j, n+i])
        faces.append([2*n, j, i])
        faces.append([2*n+1, n+i, n+j])
    return trimesh.Trimesh(vertices=verts, faces=np.array(faces), process=True)

PIEZAS = ["Cuerpo","Cabeza_frente","Cabeza_atras","Cara","Oreja_d","Falda","Escudo",
          "Panel","Soporte_sensor","Chasis_placas"]

TORNILLOS = [
  # nombre, p0, p1, diametro
  ("A1 union cabezas (+50.9,+z146.9)", (50.91, 8, 146.89), (50.91, -8, 146.89), 3.0),
  ("A2 union cabezas (-50.9,+z146.9)", (-50.91, 8, 146.89), (-50.91, -8, 146.89), 3.0),
  ("A3 union cabezas (+50.9,+z248.7)", (50.91, 8, 248.71), (50.91, -8, 248.71), 3.0),
  ("A4 union cabezas (-50.9,+z248.7)", (-50.91, 8, 248.71), (-50.91, -8, 248.71), 3.0),
  ("B1 cabeza-cuerpo (0,30)", (0, 29.7, 142), (0, 29.7, 118), 3.0),
  ("B2 cabeza-cuerpo (+26,-15)", (25.98, -15, 142), (25.98, -15, 118), 3.0),
  ("B3 cabeza-cuerpo (-26,-15)", (-25.98, -15, 142), (-25.98, -15, 118), 3.0),
  ("C1 cara (0,z139.8)", (0, -47, 139.8), (0, -27, 139.8), 3.0),
  ("C2 cara (+50.2,z226.8)", (50.23, -47, 226.8), (50.23, -27, 226.8), 3.0),
  ("C3 cara (-50.2,z226.8)", (-50.23, -47, 226.8), (-50.23, -27, 226.8), 3.0),
  ("D1 cuerpo-placa (+45,+45)", (45.25, 45.25, 70), (45.25, 45.25, 94), 3.0),
  ("D2 cuerpo-placa (-45,+45)", (-45.25, 45.25, 70), (-45.25, 45.25, 94), 3.0),
  ("D3 cuerpo-placa (+45,-45)", (45.25, -45.25, 70), (45.25, -45.25, 94), 3.0),
  ("D4 cuerpo-placa (-45,-45)", (-45.25, -45.25, 70), (-45.25, -45.25, 94), 3.0),
  ("E1 panel (+15)", (15, 67, 40), (15, 67, 56), 3.0),
  ("E2 panel (-15)", (-15, 67, 40), (-15, 67, 56), 3.0),
  ("F1 soporte (+15)", (15, -60, 40), (15, -60, 56), 3.0),
  ("F2 soporte (-15)", (-15, -60, 40), (-15, -60, 56), 3.0),
  ("G1 sensor (+21,z54.8)", (21.05, -80, 54.8), (21.05, -68, 54.8), 1.6),
  ("G2 sensor (-21,z54.8)", (-21.05, -80, 54.8), (-21.05, -68, 54.8), 1.6),
  ("G3 sensor (+21,z72.3)", (21.05, -80, 72.3), (21.05, -68, 72.3), 1.6),
  ("G4 sensor (-21,z72.3)", (-21.05, -80, 72.3), (-21.05, -68, 72.3), 1.6),
]

res = {}
for nombre, p0, p1, d in TORNILLOS:
    r = rod(p0, p1, d)
    fila = {"diametro_prueba": d, "p0": list(p0), "p1": list(p1), "piezas": {}}
    for pz in PIEZAS:
        try: m = load(pz)
        except Exception: continue
        bb = m.bounds
        # descarte rapido
        if (min(p0[0],p1[0]) > bb[1][0] or max(p0[0],p1[0]) < bb[0][0] or
            min(p0[1],p1[1]) > bb[1][1] or max(p0[1],p1[1]) < bb[0][1] or
            min(p0[2],p1[2]) > bb[1][2] or max(p0[2],p1[2]) < bb[0][2]):
            continue
        try:
            iv = r.intersection(m).volume
        except Exception:
            iv = None
        if iv and iv > 0.01:
            fila["piezas"][pz] = round(float(iv), 2)
    res[nombre] = fila
    print("%-34s %s" % (nombre, fila["piezas"]))

json.dump(res, open(os.path.join(OUT, "tornillos.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("FIN")
