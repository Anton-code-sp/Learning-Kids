# -*- coding: utf-8 -*-
"""Analisis basico de STL: bbox, triangulos, volumen, estanqueidad, cuerpos, aristas."""
import json, os, sys, math
import numpy as np
import trimesh

BASE = r"C:\Learning kids\robot\mecanica\imprimibles"
OUT = r"C:\Learning kids\robot\auditoria\out"

PIEZAS = ["cabeza_delantera","cabeza_trasera","cara_pantalla","cuerpo","cuerpo_alto",
          "escudo_led","falda_inferior","oreja","panel_trasero","soporte_sensor"]

def rnd(x, n=3):
    return None if x is None else round(float(x), n)

res = {}
for p in PIEZAS:
    f = os.path.join(BASE, p + ".stl")
    m = trimesh.load(f, force='mesh', process=True)
    # Cuerpos sueltos
    parts = m.split(only_watertight=False)
    d = {}
    d["archivo"] = f
    d["triangulos"] = int(len(m.faces))
    d["vertices"] = int(len(m.vertices))
    d["bbox_min"] = [rnd(v) for v in m.bounds[0]]
    d["bbox_max"] = [rnd(v) for v in m.bounds[1]]
    d["bbox_dim"] = [rnd(v) for v in (m.bounds[1]-m.bounds[0])]
    d["watertight"] = bool(m.is_watertight)
    d["winding_consistent"] = bool(m.is_winding_consistent)
    d["euler"] = int(m.euler_number)
    d["n_cuerpos"] = int(len(parts))
    d["volumen_cm3"] = rnd(abs(m.volume)/1000.0, 2)
    d["area_cm2"] = rnd(m.area/100.0, 2)
    # aristas no manifold
    try:
        e = m.edges_sorted
        # contar aristas usadas != 2 veces
        uniq, cnt = np.unique(e, axis=0, return_counts=True)
        d["aristas_total"] = int(len(uniq))
        d["aristas_no_manifold"] = int(np.sum(cnt > 2))
        d["aristas_borde_abierto"] = int(np.sum(cnt == 1))
    except Exception as ex:
        d["aristas_error"] = str(ex)
    # caras degeneradas
    try:
        d["caras_degeneradas"] = int(len(trimesh.geometry.triangles_area(m.triangles) [0] if False else []))
    except Exception:
        d["caras_degeneradas"] = None
    # area de cada triangulo
    tris = m.triangles
    a = np.linalg.norm(np.cross(tris[:,1]-tris[:,0], tris[:,2]-tris[:,0]), axis=1)/2.0
    d["caras_area_cero"] = int(np.sum(a < 1e-9))
    d["caras_area_menor_0_01mm2"] = int(np.sum(a < 0.01))
    # caras duplicadas: mismo conjunto de vertices ordenado
    try:
        fs = np.sort(m.faces, axis=1)
        uq, cnt2 = np.unique(fs, axis=0, return_counts=True)
        d["caras_duplicadas"] = int(np.sum(cnt2 > 1))
    except Exception as ex:
        d["caras_duplicadas"] = None
    # cuerpos: info de cada uno
    cinfo = []
    for i, c in enumerate(parts):
        cinfo.append({"i": i, "vol_cm3": rnd(abs(c.volume)/1000.0, 3),
                      "bbox_dim": [rnd(v) for v in (c.bounds[1]-c.bounds[0])],
                      "watertight": bool(c.is_watertight),
                      "vol_neg": bool(c.volume < 0)})
    d["cuerpos"] = cinfo
    res[p] = d
    print(f"[OK] {p}: tris={d['triangulos']} vol={d['volumen_cm3']}cm3 wt={d['watertight']} cuerpos={d['n_cuerpos']} euler={d['euler']}")

with open(os.path.join(OUT, "stl_basico.json"), "w", encoding="utf-8") as fh:
    json.dump(res, fh, indent=1, ensure_ascii=False)
print("FIN")
