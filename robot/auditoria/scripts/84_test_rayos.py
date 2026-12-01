# -*- coding: utf-8 -*-
"""84 - Validacion del metodo de rayos sobre un agujero conocido."""
import numpy as np, trimesh, os, time

TMP = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"
m = trimesh.load(os.path.join(TMP, "cabeza_trasera.stl"), force="mesh")

# agujero union 45 (el de (-50.9223,55.5117)), r=1.70, z 0..6.1, flange r 69..75 c=(0,4.6)
ax = np.array([-50.9223, 55.5117, 0.0])
a = np.array([0.0, 0.0, 1.0])
u = np.array([1.0, 0, 0]); v = np.array([0, 1.0, 0])
angs = np.linspace(0, 2*np.pi, 32, endpoint=False)
dirs = np.array([np.cos(t)*u + np.sin(t)*v for t in angs])
for z in [0.3, 2.0, 3.5, 4.2, 4.95]:
    q = ax + a*z + 1.76*dirs
    t0 = time.time()
    ins = m.contains(q)
    locs, iray, itri = m.ray.intersects_location(q[ins], dirs[ins], multiple_hits=False)
    d = np.linalg.norm(locs - q[ins][iray], axis=1) if len(locs) else np.array([])
    print("z=%.2f dentro=%d/%d margen_min=%.3f margen_med=%.3f (%.2fs)" % (
        z, ins.sum(), len(q), d.min()+0.06 if len(d) else -1,
        np.median(d)+0.06 if len(d) else -1, time.time()-t0), flush=True)
