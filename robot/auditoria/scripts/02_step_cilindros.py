# -*- coding: utf-8 -*-
"""Inventario de cilindros exactos desde STEP con FreeCAD (headless).

Uso: freecadcmd.exe 02_step_cilindros.py
Salida: out/step_cilindros.json
"""
import json, os, sys, math
import FreeCAD, Part, Import

BASE = r"C:\Learning kids\robot\mecanica\imprimibles"
OUT = r"C:\Learning kids\robot\auditoria\out"

PIEZAS = ["cabeza_delantera","cabeza_trasera","cara_pantalla","cuerpo","cuerpo_alto",
          "escudo_led","falda_inferior","oreja","panel_trasero","soporte_sensor"]

def rnd(x, n=4):
    try:
        return round(float(x), n)
    except Exception:
        return None

def vlist(v):
    return [rnd(v.x), rnd(v.y), rnd(v.z)]

def main():
    res = {}
    for p in PIEZAS:
        path = os.path.join(BASE, p + ".step")
        doc = FreeCAD.newDocument("d_" + p)
        try:
            Import.insert(path, doc.Name)
        except Exception as e:
            print("ERROR import", p, e)
            continue
        doc.recompute()
        # reunir todas las shapes
        shapes = [o.Shape for o in doc.Objects if hasattr(o, "Shape") and o.Shape.Faces]
        if not shapes:
            print("SIN SHAPES", p); continue
        s = shapes[0]
        if len(shapes) > 1:
            s = shapes[0].fuse(shapes[1:])
        d = {}
        d["archivo"] = path
        d["valido"] = bool(s.isValid())
        d["volumen_cm3"] = rnd(s.Volume/1000.0, 3)
        d["area_cm2"] = rnd(s.Area/100.0, 3)
        bb = s.BoundBox
        d["bbox_min"] = [rnd(bb.XMin), rnd(bb.YMin), rnd(bb.ZMin)]
        d["bbox_max"] = [rnd(bb.XMax), rnd(bb.YMax), rnd(bb.ZMax)]
        d["bbox_dim"] = [rnd(bb.XLength), rnd(bb.YLength), rnd(bb.ZLength)]
        d["n_solids"] = len(s.Solids)
        d["n_faces"] = len(s.Faces)
        d["n_edges"] = len(s.Edges)
        # Cilindros
        cyls = []
        cones = []
        for i, f in enumerate(s.Faces):
            t = f.Surface.TypeId
            if t == "Part::GeomCylinder":
                c = f.Surface
                ax = c.Axis
                cyls.append({
                    "face": i,
                    "r": rnd(c.Radius, 4),
                    "d": rnd(c.Radius*2, 4),
                    "axis": [rnd(ax.x,4), rnd(ax.y,4), rnd(ax.z,4)],
                    "loc": vlist(c.Center),
                    "area_f": rnd(f.Area, 3),
                    "com": vlist(f.CenterOfMass),
                    "bb": [rnd(f.BoundBox.XMin), rnd(f.BoundBox.YMin), rnd(f.BoundBox.ZMin),
                           rnd(f.BoundBox.XMax), rnd(f.BoundBox.YMax), rnd(f.BoundBox.ZMax)],
                    "inner": bool(f.Orientation == "Reversed"),
                })
            elif t == "Part::GeomCone":
                c = f.Surface
                cones.append({"face": i, "r": rnd(c.Radius,4), "semiangle_deg": rnd(math.degrees(c.SemiAngle),3),
                              "axis": [rnd(c.Axis.x,4), rnd(c.Axis.y,4), rnd(c.Axis.z,4)],
                              "com": vlist(f.CenterOfMass),
                              "bb": [rnd(f.BoundBox.XMin), rnd(f.BoundBox.YMin), rnd(f.BoundBox.ZMin),
                                     rnd(f.BoundBox.XMax), rnd(f.BoundBox.YMax), rnd(f.BoundBox.ZMax)],
                              "inner": bool(f.Orientation == "Reversed")})
        d["cilindros"] = cyls
        d["conos"] = cones
        # Planos grandes
        planes = []
        for i, f in enumerate(s.Faces):
            if f.Surface.TypeId == "Part::GeomPlane":
                n = f.normalAt(0,0)
                planes.append({"face": i, "area": rnd(f.Area,3),
                               "n": [rnd(n.x,3), rnd(n.y,3), rnd(n.z,3)],
                               "com": vlist(f.CenterOfMass)})
        d["planos"] = planes
        res[p] = d
        print("OK", p, "faces", len(s.Faces), "cyl", len(cyls), "vol", d["volumen_cm3"])
        FreeCAD.closeDocument(doc.Name)
    with open(os.path.join(OUT, "step_cilindros.json"), "w", encoding="utf-8") as fh:
        json.dump(res, fh, indent=1, ensure_ascii=False)
    print("FIN")

main()
