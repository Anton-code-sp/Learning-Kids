# -*- coding: utf-8 -*-
"""Matriz de interferencias entre piezas del ensamble (volumen de interseccion en mm3)."""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
import trimesh
from geomlib import load, fmt, probe

OUT = r"C:\Learning kids\robot\auditoria\out"
PARES = [
 ("Cabeza_frente","Cabeza_atras"),
 ("Cara","Cabeza_frente"),
 ("Cabeza_frente","Cuerpo"),
 ("Cabeza_atras","Cuerpo"),
 ("Escudo","Cuerpo"),
 ("Oreja_d","Cabeza_atras"),
 ("Oreja_d","Cabeza_frente"),
 ("Falda","Cuerpo"),
 ("Panel","Cuerpo"),
 ("Soporte_sensor","Cuerpo"),
 ("Falda","Panel"),
 ("Falda","Soporte_sensor"),
 ("Panel","Soporte_sensor"),
 ("Cara","Cabeza_atras"),
 ("Oreja_i","Cabeza_atras"),
]
res = {}
for a, b in PARES:
    A = load(a); B = load(b)
    try:
        I = A.intersection(B)
        v = float(I.volume)
        bb = np.round(I.bounds, 2).tolist() if len(I.vertices) else None
        n = len(I.split(only_watertight=False)) if len(I.vertices) else 0
    except Exception as e:
        v = None; bb = None; n = 0
    res[f"{a} ^ {b}"] = {"vol_mm3": round(v,2) if v is not None else None, "bbox": bb, "cuerpos": n}
    print("%-34s %10.2f mm3  bbox=%s  cuerpos=%d" % (a+" ^ "+b, v if v is not None else -1, bb, n))

# Placas: falda vs placas
pl = trimesh.load(os.path.join(OUT,"comp","Chasis_placas.stl"), force='mesh')
fal = load("Falda")
I = fal.intersection(pl)
print("Falda ^ Chasis_placas  %.2f mm3 bbox=%s" % (I.volume, np.round(I.bounds,2).tolist()))
res["Falda ^ Chasis_placas"] = {"vol_mm3": round(float(I.volume),2), "bbox": np.round(I.bounds,2).tolist()}
for pz in ["Panel","Soporte_sensor","Cuerpo"]:
    M = load(pz); I = M.intersection(pl)
    v = float(I.volume) if I.volume is not None else 0.0
    print("%s ^ Chasis_placas  %.2f mm3" % (pz, v))
    res[pz+" ^ Chasis_placas"] = {"vol_mm3": round(v,2)}

json.dump(res, open(os.path.join(OUT,"interferencias.json"),"w",encoding="utf-8"), indent=1, ensure_ascii=False)
print("FIN")
