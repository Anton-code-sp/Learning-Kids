# -*- coding: utf-8 -*-
"""Utilidades de medida geometrica sobre los STL de ensamble."""
import os, json, math
import numpy as np
import trimesh

ASM = r"C:\Learning kids\robot\auditoria\out\asm"
_cache = {}

def load(name):
    if name not in _cache:
        _cache[name] = trimesh.load(os.path.join(ASM, name + ".stl"), force='mesh')
    return _cache[name]

def probe(mesh, origin, direction, tmax=200.0, offsets=None):
    """Devuelve intervalos [t0,t1] de MATERIAL a lo largo de la recta origin + t*dir.
    offsets: lista de desplazamientos laterales (ya en mm, perpendiculares a dir) para promediar."""
    o = np.asarray(origin, float); d = np.asarray(direction, float); d = d/np.linalg.norm(d)
    if offsets is None: offsets = [np.zeros(3)]
    results = []
    for off in offsets:
        pts, idx, _ = mesh.ray.intersects_location(ray_origins=[o + off], ray_directions=[d],
                                                  multiple_hits=True)
        if len(pts) == 0:
            results.append([]); continue
        t = np.sort([(p - o - off).dot(d) for p in pts])
        t = [x for x in t if 1e-6 <= x <= tmax]
        iv = []
        for i in range(0, len(t)-1, 2):
            iv.append((t[i], t[i+1]))
        results.append(iv)
    return results

def first_material(mesh, origin, direction, tmax=200.0):
    r = probe(mesh, origin, direction, tmax)
    return r[0][0][0] if r[0] else None

def lateral_offsets(direction, radii):
    d = np.asarray(direction, float); d /= np.linalg.norm(d)
    a = np.array([1.0,0,0])
    if abs(d.dot(a)) > 0.9: a = np.array([0,1.0,0])
    u = np.cross(d, a); u /= np.linalg.norm(u)
    v = np.cross(d, u)
    out = [np.zeros(3)]
    for r in radii:
        for th in (0, 90, 180, 270):
            ang = math.radians(th)
            out.append(r*(math.cos(ang)*u + math.sin(ang)*v))
    return out

def fmt(iv):
    return ", ".join("[%.2f..%.2f] L=%.2f" % (a,b,b-a) for a,b in iv) if iv else "LIBRE"

def vol_inter(a, b):
    try:
        return float(a.intersection(b).volume)
    except Exception as e:
        return None
