# -*- coding: utf-8 -*-
"""Voladizos (excluyendo apoyo en cama) y espesores refinados."""
import os, json, math
import numpy as np
import trimesh
BASE = r"C:\Learning kids\robot\mecanica\imprimibles"
OUT = r"C:\Learning kids\robot\auditoria\out"
PIEZAS = json.load(open(os.path.join(OUT,"printability.json"),encoding="utf-8")).keys()
np.random.seed(11)
res = json.load(open(os.path.join(OUT,"printability.json"),encoding="utf-8"))
for p in list(PIEZAS):
    m = trimesh.load(os.path.join(BASE, p + ".stl"), force='mesh', process=True)
    zmin = m.bounds[0][2]
    n = m.face_normals; a = m.area_faces
    zb = m.triangles[:,:,2].mean(axis=1)
    thr = -math.cos(math.radians(45))
    ov = (n[:,2] < thr) & (zb > zmin + 0.3)
    d = res[p]
    d["area_voladizo_mm2"] = round(float(a[ov].sum()),1)
    d["pct_area_voladizo"] = round(float(100*a[ov].sum()/a.sum()),2)
    if ov.any():
        h = d["z_max"]-zmin
        hist=[]
        for i in range(5):
            lo=zmin+h*i/5; hi=zmin+h*(i+1)/5
            hist.append(round(float(a[ov][(zb[ov]>=lo)&(zb[ov]<hi)].sum()),1))
        d["voladizo_por_z"]=hist
        d["voladizo_z_min"]=round(float(zb[ov].min()),1); d["voladizo_z_max"]=round(float(zb[ov].max()),1)
        big = n[:,2] < -0.98
        d["area_techo_plano_mm2"]=round(float(a[big].sum()),1)
        d["techo_z"]=round(float(zb[big].mean()),1) if big.any() else None
        # area proyectada en XY de los voladizos
        tri = m.triangles[ov]
        e1=tri[:,1,:2]-tri[:,0,:2]; e2=tri[:,2,:2]-tri[:,0,:2]
        d["area_proyectada_xy_voladizo_mm2"]=round(float(np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum()/2),1)
    else:
        d["voladizo_por_z"]=[0]*5
    # espesores refinados: descartar impactos < 0.15 (aristas)
    pts, fidx = trimesh.sample.sample_surface(m, 3000)
    nrm = m.face_normals[fidx]
    th=[]; loc=[]
    for i in range(len(pts)):
        best=None
        for s in (1.0,-1.0):
            o=pts[i]+nrm[i]*2e-4*s
            locs,_,_ = m.ray.intersects_location(ray_origins=[o], ray_directions=[nrm[i]*s], multiple_hits=False)
            if len(locs):
                t=float(np.linalg.norm(locs[0]-o))
                if best is None or t<best: best=t
        if best is not None and 0.15 < best < 40:
            th.append(best); loc.append(pts[i])
    th=np.array(th); loc=np.array(loc)
    if len(th):
        d["espesor_mm"]={"min":round(float(th.min()),2),"p1":round(float(np.percentile(th,1)),2),
                         "p5":round(float(np.percentile(th,5)),2),"p10":round(float(np.percentile(th,10)),2),
                         "mediana":round(float(np.median(th)),2),"n":int(len(th))}
        i=int(np.argmin(np.abs(th-np.percentile(th,1))))
        d["espesor_p1_xyz"]=[round(float(v),2) for v in loc[i]]
        d["pct_menor_0_8"]=round(float(100*(th<0.8).mean()),2)
        d["pct_menor_0_6"]=round(float(100*(th<0.6).mean()),2)
    print("%-16s voladizo=%7.1f mm2 (%.1f%%) z[%.1f..%.1f] p5=%.2f p10=%.2f <0.8:%.1f%%" % (
        p, d["area_voladizo_mm2"], d["pct_area_voladizo"], d.get("voladizo_z_min",0), d.get("voladizo_z_max",0),
        d["espesor_mm"]["p5"], d["espesor_mm"]["p10"], d.get("pct_menor_0_8",-1)))

json.dump(res, open(os.path.join(OUT,"printability.json"),"w",encoding="utf-8"), indent=1, ensure_ascii=False)
print("FIN")
