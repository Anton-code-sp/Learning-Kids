# -*- coding: utf-8 -*-
"""Cortes 2D (PNG) con proyeccion controlada.
Uso: python 05_cortes.py <salida.png> <piezas coma> <plano...>
Plano: x=0 / y=0 / z=131  -> u,v = los otros dos ejes en orden x->(y,z), y->(x,z), z->(x,y)
"""
import sys, os
import numpy as np
import trimesh
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

BASE = r"C:\Learning kids\robot\auditoria\out"
ASM = os.path.join(BASE, "asm")
COL = {"Cuerpo":"#4c72b0","Cabeza_frente":"#dd8452","Cabeza_atras":"#55a868",
       "Cara":"#c44e52","Oreja_d":"#8172b3","Oreja_i":"#937860","Falda":"#da8bc3",
       "Escudo":"#111111","Panel":"#ccb974","Soporte_sensor":"#64b5cd"}
UVD = {"x": ((0,1,0),(0,0,1), "y","z"), "y": ((1,0,0),(0,0,1), "x","z"), "z": ((1,0,0),(0,1,0), "x","y")}

def load(n):
    return trimesh.load(os.path.join(ASM, n + ".stl"), force='mesh')

def cortes(piezas, planos, salida, titulo=""):
    ms = {n: load(n) for n in piezas}
    fig, axes = plt.subplots(1, len(planos), figsize=(7*len(planos), 7), squeeze=False)
    for ax, pl in zip(axes[0], planos):
        axname, val = pl.split("="); val = float(val)
        ax_id = {"x":0,"y":1,"z":2}[axname]
        u, v, lu, lv = UVD[axname]
        origin = np.zeros(3); origin[ax_id] = val
        normal = np.zeros(3); normal[ax_id] = 1
        for name, m in ms.items():
            try:
                sec = m.section(plane_origin=origin, plane_normal=normal)
            except Exception as e:
                print("  sec fail", name, e); continue
            if sec is None: continue
            pts = sec.vertices
            U = pts.dot(np.array(u)); V = pts.dot(np.array(v))
            for e in sec.entities:
                idx = e.points
                ax.plot(U[idx], V[idx], color=COL.get(name,"#888"), lw=1.4, solid_capstyle="round")
        ax.set_aspect("equal"); ax.grid(True, lw=0.3, alpha=0.5)
        ax.set_title(f"corte {pl} (mm)"); ax.set_xlabel(lu); ax.set_ylabel(lv)
        ax.axhline(0, color="k", lw=0.4); ax.axvline(0, color="k", lw=0.4)
    import matplotlib.patches as mpatches
    handles = [mpatches.Patch(color=COL.get(k,"#888"), label=k) for k in piezas]
    fig.legend(handles=handles, loc="lower center", ncol=len(piezas))
    fig.suptitle(titulo)
    fig.tight_layout(rect=[0,0.05,1,0.96])
    fig.savefig(salida, dpi=110)
    print("GUARDADO", salida)

if __name__ == "__main__":
    cortes(sys.argv[2].split(","), sys.argv[3:], sys.argv[1])
