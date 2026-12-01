# -*- coding: utf-8 -*-
"""10c - Cortes verticales (XZ / YZ) para inspeccion."""
import os
import numpy as np
import trimesh
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from shapely.geometry import Polygon

TMP = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"
OUT = r"C:\Learning kids\robot\auditoria\out\cortes"
os.makedirs(OUT, exist_ok=True)

CASES = [
    ("cabeza_trasera", (0, 1, 0), 4.6, [3.0, 8.0, 13.0]),
    ("cabeza_trasera", (1, 0, 0), 0.0, [8.0, 40.0, 60.0]),
    ("cabeza_delantera", (0, 1, 0), 4.6, [6.0, 20.0, 37.5]),
    ("cuerpo", (0, 1, 0), 0.0, [21.0, 40.0, 50.0]),
    ("panel_trasero", (1, 0, 0), 0.0, [3.0, 16.7, 25.0]),
    ("soporte_sensor", (1, 0, 0), 0.0, [10.0, 25.0]),
]

def polys_from(sec, axis):
    out = []
    for loop in sec.discrete:
        if len(loop) < 3:
            continue
        if axis == "x":
            pts = loop[:, 1:]
        elif axis == "y":
            pts = loop[:, [0, 2]]
        else:
            pts = loop[:, :2]
        p = Polygon(pts)
        if p.is_valid and p.area > 1e-5:
            out.append(p)
    return out

for name, n, off, others in CASES:
    m = trimesh.load(os.path.join(TMP, name + ".stl"), force="mesh")
    n = np.array(n, float)
    origin = np.array([0, 0, 0], float) + n * off
    # eje dominante perpendicular: si n=Y -> XZ ; n=X -> YZ
    axis = "y" if abs(n[1]) > 0.5 else "x"
    fig, axes = plt.subplots(1, len(others), figsize=(5 * len(others), 4.5))
    for ax, o in zip(np.atleast_1d(axes), others):
        origin2 = origin.copy()
        if axis == "y":
            origin2[2] = o
        else:
            origin2[0] = o
        sec = m.section(plane_origin=origin2, plane_normal=n)
        if sec is None:
            ax.set_title("sin corte")
            continue
        for p in polys_from(sec, axis):
            ax.fill(*p.exterior.xy, color="#8ecae6", alpha=0.8, lw=0.6, edgecolor="#023047")
            for it in p.interiors:
                ax.fill(*it.xy, color="white", lw=0.6, edgecolor="#d62828")
        ax.set_aspect("equal")
        ax.set_title("%s corte %s=%.1f" % (name, axis.upper(), o), fontsize=9)
        ax.grid(True, lw=0.2, alpha=0.4)
    fig.tight_layout()
    fig.savefig(os.path.join(OUT, "v_%s_%s.png" % (name, axis)), dpi=110)
    plt.close(fig)
    print("OK", name, axis)
