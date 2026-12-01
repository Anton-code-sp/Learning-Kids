# -*- coding: utf-8 -*-
"""Analisis de imprimibilidad por pieza (STL en orientacion de impresion):
 - area de apoyo, voladizos >45, espesor de pared (rayos +-normal), masa estimada.
Salida: out/printability.json
"""
import os, json, math
import numpy as np
import trimesh

BASE = r"C:\Learning kids\robot\mecanica\imprimibles"
OUT = r"C:\Learning kids\robot\auditoria\out"
PIEZAS = ["cabeza_delantera","cabeza_trasera","cara_pantalla","cuerpo","cuerpo_alto",
          "escudo_led","falda_inferior","oreja","panel_trasero","soporte_sensor"]
RHO = 1.24  # g/cm3 PLA
np.random.seed(7)
res = {}

def rnd(x, n=2):
    try: return round(float(x), n)
    except Exception: return None

for p in PIEZAS:
    m = trimesh.load(os.path.join(BASE, p + ".stl"), force='mesh', process=True)
    d = {"archivo": p + ".stl"}
    zmin = m.bounds[0][2]
    n = m.face_normals; a = m.area_faces
    d["z_min"] = rnd(zmin, 3); d["z_max"] = rnd(m.bounds[1][2], 3)
    # apoyo en cama
    bed = (n[:,2] < -0.9) & (np.abs(m.triangles[:,:,2] - zmin).max(axis=1) < 0.25)
    d["area_apoyo_mm2"] = rnd(a[bed].sum(), 1)
    # proyeccion del area de apoyo
    if bed.any():
        d["xy_apoyo"] = rnd((m.triangles[bed][:,:,:2].max(axis=1) - m.triangles[bed][:,:,:2].min(axis=1)).prod(axis=1).sum(), 1)
    else:
        d["xy_apoyo"] = 0.0
    # voladizos
    thr = -math.cos(math.radians(45))
    ov = n[:,2] < thr
    d["area_voladizo_mm2"] = rnd(a[ov].sum(), 1)
    d["pct_area_voladizo"] = rnd(100*a[ov].sum()/a.sum(), 2)
    # distribucion en z de los voladizos (5 clases)
    if ov.any():
        zc = m.triangles[ov].mean(axis=1)[:,2]
        h = d["z_max"] - zmin
        hist = []
        for i in range(5):
            lo = zmin + h*i/5; hi = zmin + h*(i+1)/5
            hist.append(rnd(a[ov][(zc>=lo)&(zc<hi)].sum(), 1))
        d["voladizo_por_z"] = hist
        # voladizo horizontal grande (normal casi -Z)
        big = n[:,2] < -0.95
        d["area_techo_plano_mm2"] = rnd(a[big].sum(), 1)
        d["techo_z"] = rnd(float(m.triangles[big].mean(axis=1)[:,2].mean()),2) if big.any() else None
    else:
        d["voladizo_por_z"] = [0]*5; d["area_techo_plano_mm2"] = 0.0; d["techo_z"] = None
    # espesor por rayos +-normal
    pts, fidx = trimesh.sample.sample_surface(m, min(4000, len(m.faces)*3))
    nrm = m.face_normals[fidx]
    thick = []
    loc = []
    for i in range(len(pts)):
        best = None
        for s in (1.0, -1.0):
            o = pts[i] + nrm[i]*1e-4*s
            locs, idx, _ = m.ray.intersects_location(ray_origins=[o], ray_directions=[nrm[i]*s], multiple_hits=False)
            if len(locs):
                t = float(np.linalg.norm(locs[0]-o))
                if best is None or t < best:
                    best = t
        if best is not None and best < 40:
            thick.append(best); loc.append(pts[i])
    thick = np.array(thick); loc = np.array(loc)
    if len(thick):
        d["espesor_mm"] = {"min": rnd(thick.min()), "p1": rnd(np.percentile(thick,1)),
                           "p5": rnd(np.percentile(thick,5)), "p10": rnd(np.percentile(thick,10)),
                           "mediana": rnd(np.median(thick)), "n": int(len(thick))}
        i = int(thick.argmin())
        d["espesor_min_xyz"] = [rnd(v) for v in loc[i]]
        # paredes < 0.8 mm y su area aproximada
        d["pct_muestras_menor_0_8"] = rnd(100*(thick < 0.8).mean(), 2)
        d["pct_muestras_menor_0_6"] = rnd(100*(thick < 0.6).mean(), 2)
    # masa: cascara + 25% del volumen solido
    vol = abs(m.volume)/1000.0
    d["volumen_cm3"] = rnd(vol)
    # Cascara: area * 2 paredes(0.4*2=0.8) + 4 capas solidas sup/inf (0.8*2) aprox
    area_cm2 = m.area/100.0
    shell_cm3 = area_cm2 * 0.08   # 0.8 mm de cascara por cara -> 0.08 cm
    solid_cm3 = vol*0.25
    masa = (max(shell_cm3, 0) * 0.6 + solid_cm3*0.55) * RHO   # metodo conservador
    d["masa_g_metodo"] = rnd((0.35*vol*RHO + 0.65*min(vol, area_cm2*0.09)*RHO), 1)
    d["masa_g_25pct"] = rnd(vol*0.55*RHO, 1)
    res[p] = d
    print("%-16s apoyo=%7.1f mm2  voladizo=%7.1f mm2 (%.1f%%)  esp_min=%.2f p5=%.2f  masa=%.1f g" % (
        p, d["area_apoyo_mm2"], d["area_voladizo_mm2"], d["pct_area_voladizo"],
        d["espesor_mm"]["min"] if d["espesor_mm"] else -1,
        d["espesor_mm"]["p5"] if d["espesor_mm"] else -1, d["masa_g_metodo"]))
    sys_flush = None

with open(os.path.join(OUT, "printability.json"), "w", encoding="utf-8") as fh:
    json.dump(res, fh, indent=1, ensure_ascii=False)
print("FIN")
