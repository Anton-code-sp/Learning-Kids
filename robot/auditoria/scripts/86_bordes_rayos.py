# -*- coding: utf-8 -*-
"""86 - Margen al borde de cada agujero: rayos desde el borde hacia la
superficie libre, midiendo el ligamento de material.
Metodo: para cada elemento se muestrea su pared (cono o cilindro) a varias
profundidades; desde cada punto, 32 rayos en el plano perpendicular al eje.
Si el punto de arranque esta en aire -> el borde esta abierto (margen 0).
Si esta en material -> distancia al primer corte (superficie libre).
Escribe out/bordes_rayos.json
"""
import json, os, math
import numpy as np
import trimesh

TMP = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"
OUT = r"C:\Learning kids\robot\auditoria\out"
NDIR = 32

# ---------------------------------------------------------------- elementos
EL = []


def E(id, part, desc, a, pt, segs, nota=""):
    EL.append(dict(id=id, part=part, desc=desc, a=list(map(float, a)),
                   pt=list(map(float, pt)),
                   segs=[list(map(float, s)) for s in segs], nota=nota))


def perp_basis(a):
    a = np.asarray(a, float)
    a = a / np.linalg.norm(a)
    ref = np.array([0.0, 0, 1]) if abs(a[2]) < 0.9 else np.array([1.0, 0, 0])
    u = np.cross(a, ref); u /= np.linalg.norm(u)
    v = np.cross(a, u)
    return a, u, v


# --- cabeza_delantera (frente, brida z 35..40, cara abajo z 4.5..9.5)
for i, (x, y) in enumerate([(-50.912, 55.512), (50.912, 55.512),
                            (50.912, -46.312), (-50.912, -46.312)]):
    E("A1.%d" % (i + 1), "cabeza_delantera", "M3 union mitades Ø2,5 (r=72)", (0, 0, 1),
      (x, y, 0), [(34.9, 40, 1.25, 1.25)])
for i, (x, y) in enumerate([(-50.912, -46.312), (50.912, 55.512)]):
    E("A2.%d" % (i + 1), "cabeza_delantera", "Contra-taladro Ø4,3x0,8 (cabeza M3)", (0, 0, 1),
      (x, y, 0), [(39.2, 40, 2.15, 2.15)])
for i, (x, y) in enumerate([(0.0, 62.6), (50.229, -24.4), (-50.229, -24.4)]):
    E("A3.%d" % (i + 1), "cabeza_delantera", "M3 cara Ø2,5 (brida r=58)", (0, 0, 1),
      (x, y, 0), [(4.5, 9.5, 1.25, 1.25)])
for i, x in enumerate([25.9808, -25.9808]):
    E("A4.%d" % (i + 1), "cabeza_delantera", "M3 cabeza-cuerpo Ø3,4 (orejeta)", (0, 1, 0),
      (x, 0, 25.0412), [(67.4, 70.4, 1.7, 1.7)])

# --- cabeza_trasera (brida z 0..5, cupula z>5)
for i, (x, y) in enumerate([(-50.9223, 55.5117), (50.9011, 55.5117),
                            (50.9011, -46.3117), (-50.9223, -46.3117)]):
    E("B1.%d" % (i + 1), "cabeza_trasera", "M3 union mitades Ø3,4 (avellanado)", (0, 0, 1),
      (x, y, 0), [(0, 6.1, 1.7, 1.7)])
    E("B2.%d" % (i + 1), "cabeza_trasera", "Avellanado Ø6,8x2,0", (0, 0, 1),
      (x, y, 0), [(3.9, 5.1, 1.7, 3.4)])
for i, (x, y) in enumerate([(-36.01, -57.75), (35.99, 66.95)]):
    E("B3.%d" % (i + 1), "cabeza_trasera", "Alojamiento pin Ø4,2x3,8", (0, 0, 1),
      (x, y, 0), [(0, 3.8, 2.1, 2.1)])
E("B4.1", "cabeza_trasera", "Taladro oreja Ø10 (+X, pasante 3,0)", (1, 0, 0),
  (0, 4.6, 8.0), [(72.3, 74.75, 5.0, 5.0)])
E("B4.2", "cabeza_trasera", "Taladro oreja (-X, ¿existe?)", (-1, 0, 0),
  (0, 4.6, 8.0), [(72.3, 74.75, 5.0, 5.0)])

# --- cara_pantalla
for i, (x, y) in enumerate([(0.0, -58.0), (50.2295, 29.0), (-50.2295, 29.0)]):
    E("C1.%d" % (i + 1), "cara_pantalla", "M3 cara Ø3,4 en disco Ø121,2", (0, 0, 1),
      (x, y, 0), [(0, 4.5, 1.7, 1.7)])

# --- cuerpo / cuerpo_alto
for i, (x, y) in enumerate([(45.2498, -43.5), (-45.2502, 47.0),
                            (-45.2502, -43.5), (45.2498, 47.0)]):
    E("D1.%d" % (i + 1), "cuerpo", "M3 placa acrilica Ø3,2 en torre Ø10", (0, 0, 1),
      (x, y, 0), [(0, 8.4, 1.6, 1.6)])
    E("E1.%d" % (i + 1), "cuerpo_alto", "M3 placa acrilica Ø3,2 en torre Ø10", (0, 0, 1),
      (x, y, 0), [(0, 8.4, 1.6, 1.6)])
for i, (x, y) in enumerate([(-25.9812, -13.2502), (25.9808, -13.2502), (-0.0002, 31.75)]):
    E("D2.%d" % (i + 1), "cuerpo", "M3 cabeza-cuerpo Ø2,5 en torre r=32", (0, 0, 1),
      (x, y, 0), [(47.75, 52.85, 1.25, 1.25)])
    E("E2.%d" % (i + 1), "cuerpo_alto", "M3 cabeza-cuerpo Ø2,5 en torre r=32", (0, 0, 1),
      (x, y, 0), [(73.0, 78.1, 1.25, 1.25)])
GRILLE = []
for x in (-18.0, -9.0, 0.0, 9.0, 18.0):
    for z in (7.25, 16.25, 25.25, 34.25, 43.25):
        if abs(x) == 18.0 and z in (7.25, 43.25):
            continue
        GRILLE.append((x, z))
for i, (x, z) in enumerate(GRILLE):
    E("D3.%02d" % (i + 1), "cuerpo", "Rejilla Ø4 (x=%.0f z=%.1f)" % (x, z), (0, 1, 0),
      (x, 0, z), [(-67.75 if x == 0 else -67.16, -64.75 if x == 0 else -64.14, 2.0, 2.0)])
    E("E3.%02d" % (i + 1), "cuerpo_alto", "Rejilla Ø4 (x=%.0f z=%.1f)" % (x, z), (0, 1, 0),
      (x, 0, z), [(-67.75 if x == 0 else -67.16, -64.75 if x == 0 else -64.14, 2.0, 2.0)])
E("D4", "cuerpo", "Escudo LED Ø14", (0, 1, 0), (35, 0, 21.25), [(-58.29, -54.25, 7.0, 7.0)])
E("E4", "cuerpo_alto", "Escudo LED Ø14", (0, 1, 0), (35, 0, 21.25), [(-58.29, -54.25, 7.0, 7.0)])

# --- panel_trasero
for i, x in enumerate([15.0, -15.0]):
    E("P1.%d" % (i + 1), "panel_trasero", "M3 a placa inferior Ø3,2", (0, 0, 1),
      (x, 0.1456, 0), [(0, 4.9, 1.6, 1.6)])
E("P2", "panel_trasero", "Portafusible Ø12,3", (0, 1, 0), (0, 0, 16.7), [(2.91, 6.15, 6.15, 6.15)])
E("P3", "panel_trasero", "Jack Ø8,3 radial", (0.2394, 0.9709, 0.0), (15.54, -3.83, 16.7),
  [(-0.41, 7.97, 4.15, 4.15)])

# --- soporte_sensor
for i, (x, z) in enumerate([(-21.05, 8.5), (-21.05, 26.0), (21.05, 8.5), (21.05, 26.0)]):
    E("S1.%d" % (i + 1), "soporte_sensor", "Ø2 HC-SR04 (x=%.2f z=%.1f)" % (x, z), (0, 1, 0),
      (x, 0, z), [(-11.0, -9.0, 1.0, 1.0)])
for i, x in enumerate([15.0, -15.0]):
    E("S2.%d" % (i + 1), "soporte_sensor", "M3 a placa Ø3,2", (0, 0, 1),
      (x, 3.6, 0), [(0, 3.0, 1.6, 1.6)])


def measure(mesh, el):
    a, u, v = perp_basis(el["a"])
    pt = np.array(el["pt"], float)
    ang = np.linspace(0, 2 * np.pi, NDIR, endpoint=False)
    dirs = np.array([np.cos(t) * u + np.sin(t) * v for t in ang])
    samples = []
    for (t0, t1, r0, r1) in el["segs"]:
        L = abs(t1 - t0)
        for f in (0.12, 0.3, 0.5, 0.7, 0.88):
            t = t0 + (t1 - t0) * f
            r = r0 + (r1 - r0) * f
            c = pt + a * t
            q = c + (r + 0.06) * dirs
            samples.append((t, r, c, q))
    allq = np.vstack([s[3] for s in samples])
    inside = mesh.contains(allq)
    rec = []
    k = 0
    for (t, r, c, q) in samples:
        ins = inside[k:k + NDIR]; k += NDIR
        qq = q[ins]
        dd = dirs[ins]
        if len(qq):
            locs, iray, _ = mesh.ray.intersects_location(qq, dd, multiple_hits=False)
            if len(locs):
                dist = np.linalg.norm(locs - qq[iray], axis=1) + 0.06
            else:
                dist = np.full(len(qq), 9.99)
        else:
            dist = np.array([])
        worst = 0.0 if (~ins).any() else (dist.min() if len(dist) else 9.99)
        # direccion del minimo
        if (~ins).any():
            j = int(np.where(~ins)[0][0]); direc = dirs[j]; air = True
        elif len(dist):
            j = int(np.argmin(dist)); direc = dd[j]; air = False
        else:
            direc = np.zeros(3); air = True
        rec.append({"t": round(t, 3), "r": round(r, 3),
                    "z": [round(float(x), 2) for x in c],
                    "air": int((~ins).sum()),
                    "dmin": round(float(worst), 3),
                    "dir": [round(float(x), 3) for x in direc]})
    dmin = min(r["dmin"] for r in rec)
    worst = min(rec, key=lambda r: r["dmin"])
    n_peligro = sum(1 for r in rec if r["dmin"] < 0.8)
    return {"dmin": round(dmin, 3), "worst": worst, "n_peligro": n_peligro,
            "muestras": rec}


def main():
    meshes = {}
    res = []
    for el in EL:
        p = el["part"]
        if p not in meshes:
            meshes[p] = trimesh.load(os.path.join(TMP, p + ".stl"), force="mesh")
        r = measure(meshes[p], el)
        el2 = dict(el)
        el2.update(r)
        res.append(el2)
        print("%-7s %-46s min=%.3f  %s  aire=%d" % (
            el["id"], el["desc"][:46], r["dmin"], r["worst"]["z"], r["worst"]["air"]), flush=True)
    with open(os.path.join(OUT, "bordes_rayos.json"), "w", encoding="utf-8") as fh:
        json.dump(res, fh, indent=1, ensure_ascii=False)
    print("ESCRITO", len(res))


main()
