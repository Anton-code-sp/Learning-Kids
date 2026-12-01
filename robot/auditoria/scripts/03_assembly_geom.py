# -*- coding: utf-8 -*-
"""Inventario de la geometria EN COORDENADAS DE ENSAMBLE (Piezas_imprimibles.FCStd, grupo Montaje).
Salida: out/assembly_geom.json
"""
import json, os, math
import FreeCAD, Part

PATH = r"C:\Learning kids\robot\mecanica\Piezas_imprimibles.FCStd"
OUT = r"C:\Learning kids\robot\auditoria\out"
doc = FreeCAD.openDocument(PATH)

def rnd(x, n=3):
    try: return round(float(x), n)
    except Exception: return None

def P(v): return [rnd(v.x), rnd(v.y), rnd(v.z)]

def cyl_info(f, s):
    c = f.Surface
    ax = c.Axis
    # centro proyectado: usar interseccion del eje con el plano medio del bbox
    bb = f.BoundBox
    # rango axial: proyectar bbox corners sobre el eje
    loc = c.Center
    ts = []
    for x in (bb.XMin, bb.XMax):
        for y in (bb.YMin, bb.YMax):
            for z in (bb.ZMin, bb.ZMax):
                v = FreeCAD.Vector(x,y,z) - loc
                ts.append(v.dot(ax))
    return {
        "r": rnd(c.Radius, 4), "d": rnd(2*c.Radius, 4),
        "axis": P(ax),
        "center_axis": P(loc),
        "t_min": rnd(min(ts), 3), "t_max": rnd(max(ts), 3),
        "largo": rnd(max(ts)-min(ts), 3),
        "area": rnd(f.Area, 2),
        "orient": str(f.Orientation),
        "bb": [rnd(bb.XMin), rnd(bb.YMin), rnd(bb.ZMin), rnd(bb.XMax), rnd(bb.YMax), rnd(bb.ZMax)],
    }

res = {}
grupo = doc.getObject("Montaje")
hijos = [o for o in grupo.Group] if grupo else []
print("hijos:", [o.Name for o in hijos])
for o in hijos:
    s = o.Shape
    bb = s.BoundBox
    d = {
        "label": o.Label, "name": o.Name,
        "volumen_cm3": rnd(s.Volume/1000, 3),
        "area_cm2": rnd(s.Area/100, 2),
        "bbox": [rnd(bb.XMin), rnd(bb.YMin), rnd(bb.ZMin), rnd(bb.XMax), rnd(bb.YMax), rnd(bb.ZMax)],
        "dim": [rnd(bb.XLength), rnd(bb.YLength), rnd(bb.ZLength)],
        "n_solids": len(s.Solids),
        "n_faces": len(s.Faces),
        "valido": bool(s.isValid()),
    }
    cyl, con, pla = [], [], []
    for i, f in enumerate(s.Faces):
        t = ""
        try: t = f.Surface.TypeId
        except Exception: pass
        if t == "Part::GeomCylinder":
            cyl.append(cyl_info(f, s))
        elif t == "Part::GeomCone":
            c = f.Surface
            con.append({"r": rnd(c.Radius,3), "semi_deg": rnd(math.degrees(c.SemiAngle),2),
                        "axis": P(c.Axis), "area": rnd(f.Area,2), "orient": str(f.Orientation),
                        "bb": [rnd(f.BoundBox.XMin), rnd(f.BoundBox.YMin), rnd(f.BoundBox.ZMin),
                               rnd(f.BoundBox.XMax), rnd(f.BoundBox.YMax), rnd(f.BoundBox.ZMax)]})
        elif t == "Part::GeomPlane":
            n = f.normalAt(0,0)
            pla.append({"n": P(n), "area": rnd(f.Area,1), "orient": str(f.Orientation),
                        "com": P(f.CenterOfMass),
                        "bb": [rnd(f.BoundBox.XMin), rnd(f.BoundBox.YMin), rnd(f.BoundBox.ZMin),
                               rnd(f.BoundBox.XMax), rnd(f.BoundBox.YMax), rnd(f.BoundBox.ZMax)]})
    d["cilindros"] = cyl; d["conos"] = con; d["planos"] = pla
    res[o.Name] = d
    print("OK", o.Name, d["dim"], "cyl", len(cyl))

with open(os.path.join(OUT, "assembly_geom.json"), "w", encoding="utf-8") as fh:
    json.dump(res, fh, indent=1, ensure_ascii=False)
print("FIN")
