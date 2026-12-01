# -*- coding: utf-8 -*-
"""10b - Cortes horizontales en PNG para inspeccion visual (no modifica piezas)."""
import os, sys
import numpy as np
import trimesh
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from shapely.geometry import LineString, Polygon
from shapely.ops import polygonize, unary_union

TMP = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"
OUT = r"C:\Learning kids\robot\auditoria\out\cortes"
os.makedirs(OUT, exist_ok=True)

CASES = {
    "cabeza_trasera": [1.0, 3.0, 4.6, 6.0, 12.0, 40.0],
    "cabeza_delantera": [1.0, 6.0, 10.0, 30.0, 37.0, 39.5],
    "cuerpo": [1.0, 20.0, 40.0, 50.0, 52.9],
    "panel_trasero": [2.0, 8.0, 20.0, 28.0],
    "soporte_sensor": [1.0, 10.0, 20.0, 27.0],
    "oreja": [0.5, 6.0, 9.0, 12.5],
}

for name, zs in CASES.items():
    m = trimesh.load(os.path.join(TMP, name + ".stl"), force="mesh")
    fig, axes = plt.subplots(1, len(zs), figsize=(4 * len(zs), 4.2))
    if len(zs) == 1:
        axes = [axes]
    for ax, z in zip(axes, zs):
        sec = m.section(plane_origin=[0, 0, z], plane_normal=[0, 0, 1])
        if sec is None:
            ax.set_title("z=%.1f sin corte" % z)
            continue
        segs = sec.discrete
        polys = []
        for loop in segs:
            if len(loop) > 2:
                p = Polygon(loop[:, :2])
                if p.is_valid and p.area > 1e-6:
                    polys.append(p)
        for p in polys:
            ax.fill(*p.exterior.xy, color="#8ecae6", alpha=0.75, lw=0.6, edgecolor="#023047")
            for it in p.interiors:
                ax.fill(*it.xy, color="white", lw=0.6, edgecolor="#d62828")
        ax.set_aspect("equal")
        ax.set_title("%s z=%.1f  (%d poligonos)" % (name, z, len(polys)), fontsize=9)
        ax.grid(True, lw=0.2, alpha=0.4)
    fig.tight_layout()
    fig.savefig(os.path.join(OUT, name + ".png"), dpi=110)
    plt.close(fig)
    print("OK", name)
