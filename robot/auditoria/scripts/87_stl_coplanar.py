# -*- coding: utf-8 -*-
"""87 - STL: caras coplanares solapadas, triangulos degenerados, vertices
duplicados y grosor de pared por rayos interiores.
Escribe out/stl_audit.json
"""
import os, json, math
import numpy as np
import trimesh
from shapely.geometry import Polygon
from shapely.ops import unary_union

TMP = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"
OUT = r"C:\Learning kids\robot\auditoria\out"
PARTS = ["cabeza_delantera", "cabeza_trasera", "cara_pantalla", "cuerpo",
         "cuerpo_alto", "escudo_led", "falda_inferior", "oreja",
         "panel_trasero", "soporte_sensor"]


def coplanar(mesh, tol=0.01):
    n = mesh.face_normals
    c = mesh.triangles_center
    d = (n * c).sum(1)
    idx = {}
    for i in range(len(n)):
        key = (round(float(n[i, 0]), 2), round(float(n[i, 1]), 2),
               round(float(n[i, 2]), 2), round(float(d[i]) / tol))
        idx.setdefault(key, []).append(i)
    bad = []
    for key, tris in idx.items():
        if len(tris) < 2:
            continue
        # proyeccion al plano dominante
        ax = int(np.argmax(np.abs(n[tris[0]])))
        u, v = [(1, 2), (0, 2), (0, 1)][ax]
        polys = []
        for t in tris:
            pts = mesh.triangles[t][:, [u, v]]
            p = Polygon(pts)
            if p.area > 1e-9:
                polys.append(p)
        if len(polys) < 2:
            continue
        tot = sum(p.area for p in polys)
        uni = unary_union(polys).area
        ov = tot - uni
        if ov > 0.01:
            bad.append({"n": [round(float(x), 3) for x in n[tris[0]]],
                        "d": round(float(d[tris[0]]), 3), "ntri": len(tris),
                        "sum": round(tot, 3), "union": round(uni, 3),
                        "solape": round(ov, 3)})
    bad.sort(key=lambda x: -x["solape"])
    return bad


def wall(mesh, nsamp=6000):
    pts, fid = trimesh.sample.sample_surface(mesh, nsamp)[:2]
    nrm = mesh.face_normals[fid]
    o = pts - nrm * 0.02
    locs, iray, itri = mesh.ray.intersects_location(o, -nrm, multiple_hits=False)
    if len(locs) == 0:
        return None
    # descartar impactos rasantes: la normal de salida debe oponerse a la de entrada
    oh = o[iray]
    nh = nrm[iray]
    dot = np.abs((nh * mesh.face_normals[itri]).sum(1))
    keep = dot > 0.7
    oh, iray, itri = oh[keep], iray[keep], itri[keep]
    locs = locs[keep]
    dist = np.linalg.norm(locs - oh, axis=1) + 0.02
    vals = np.sort(dist)
    k = max(0, int(0.9 * len(vals)))
    thin = []
    for j in np.argsort(dist)[:12]:
        thin.append({"p": [round(float(x), 2) for x in pts[iray[j]]],
                     "e": round(float(dist[j]), 3)})
    return {"min": round(float(vals[0]), 3), "p1": round(float(vals[int(0.01 * len(vals))]), 3),
            "p5": round(float(vals[int(0.05 * len(vals))]), 3),
            "mediana": round(float(vals[len(vals) // 2]), 3),
            "p95": round(float(vals[int(0.95 * len(vals))]), 3),
            "n": int(len(vals)), "mas_finos": thin}


def main():
    res = {}
    for p in PARTS:
        m = trimesh.load(os.path.join(TMP, p + ".stl"), force="mesh")
        area = m.area_faces
        degen = int((area < 1e-6).sum())
        dupv = len(m.vertices) - len(np.unique(np.round(m.vertices, 4), axis=0))
        cop = coplanar(m)
        w = wall(m)
        res[p] = {"tri": len(m.faces), "vert": len(m.vertices),
                  "degen": degen, "vert_dup": int(dupv),
                  "watertight": bool(m.is_watertight),
                  "cuerpos": len(m.split(only_watertight=False)),
                  "coplanar": cop[:20], "coplanar_total": round(sum(c["solape"] for c in cop), 3),
                  "pared": w}
        print("%-17s tri=%6d degen=%d dupv=%d coplanares=%d solape=%.2f pared_min=%.2f" % (
            p, len(m.faces), degen, dupv, len(cop), res[p]["coplanar_total"],
            w["min"] if w else -1), flush=True)
    with open(os.path.join(OUT, "stl_audit.json"), "w", encoding="utf-8") as fh:
        json.dump(res, fh, indent=1, ensure_ascii=False)
    print("ESCRITO")


main()
