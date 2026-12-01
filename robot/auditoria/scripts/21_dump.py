# -*- coding: utf-8 -*-
"""Volcado geometrico de los STEP de imprimibles + grupos del FCStd.
Escribe JSON con cilindros/conos/planos exactos."""
import os, json, math
import FreeCAD, Part

SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc\src"
OUT = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc\work\dump.json"

def r3(v):
    return round(float(v), 3)

def cyls(shape, label):
    res = []
    for f in shape.Faces:
        s = f.Surface
        t = s.__class__.__name__
        if not f.isValid():
            continue
        if t == "Cylinder":
            ax = s.Axis
            # rango axial
            pts = [r3(v.Point.z) for v in f.Vertexes] if abs(ax.z) > 0.99 else None
            res.append({
                "kind": "cyl", "r": r3(s.Radius),
                "axis": [r3(ax.x), r3(ax.y), r3(ax.z)],
                "center": [r3(s.Center.x), r3(s.Center.y), r3(s.Center.z)],
                "area": r3(f.Area),
                "rev": bool(f.Orientation == "Reversed"),
                "bb": [r3(v) for v in (f.BoundBox.XMin, f.BoundBox.YMin, f.BoundBox.ZMin,
                                        f.BoundBox.XMax, f.BoundBox.YMax, f.BoundBox.ZMax)],
            })
        elif t == "Cone":
            res.append({
                "kind": "cone",
                "r1": r3(getattr(s, "Radius1", getattr(s, "Radius", 0))),
                "r2": r3(getattr(s, "Radius2", getattr(s, "Radius", 0))),
                "axis": [r3(s.Axis.x), r3(s.Axis.y), r3(s.Axis.z)],
                "center": [r3(s.Center.x), r3(s.Center.y), r3(s.Center.z)],
                "area": r3(f.Area),
                "bb": [r3(v) for v in (f.BoundBox.XMin, f.BoundBox.YMin, f.BoundBox.ZMin,
                                        f.BoundBox.XMax, f.BoundBox.YMax, f.BoundBox.ZMax)],
            })
    return res

def planes(shape):
    res = []
    for f in shape.Faces:
        if f.Surface.__class__.__name__ == "Plane" and f.Area > 5:
            n = f.normalAt(0, 0)
            c = f.CenterOfMass
            res.append({"area": r3(f.Area), "n": [r3(n.x), r3(n.y), r3(n.z)],
                        "c": [r3(c.x), r3(c.y), r3(c.z)]})
    res.sort(key=lambda d: -d["area"])
    return res[:14]

def solid_info(shape, name):
    bb = shape.BoundBox
    return {
        "name": name, "vol": r3(shape.Volume / 1000.0),
        "bb": [r3(bb.XMin), r3(bb.YMin), r3(bb.ZMin), r3(bb.XMax), r3(bb.YMax), r3(bb.ZMax)],
        "dims": [r3(bb.XLength), r3(bb.YLength), r3(bb.ZLength)],
        "solids": len(shape.Solids), "valid": shape.isValid(),
        "cyls": cyls(shape, name), "planes": planes(shape),
    }

data = {}

# STEP sueltos
for fn in sorted(os.listdir(SRC)):
    if not fn.lower().endswith(".step"):
        continue
    p = os.path.join(SRC, fn)
    sh = Part.Shape()
    sh.read(p)
    key = fn.replace(".step", "")
    data[key] = solid_info(sh, key)
    print("STEP", key, "solids", len(sh.Solids), "vol", round(sh.Volume / 1000, 2), "dims", data[key]["dims"])

# FCStd: grupos
doc = FreeCAD.openDocument(os.path.join(SRC, "piezas.FCStd"))
for gname in ("Montaje", "Cama"):
    g = doc.getObject(gname)
    if not g:
        continue
    data["FC_" + gname] = {}
    for o in g.Group:
        sh = o.Shape.copy()
        sh.transformShape(o.Placement.toMatrix())
        d = solid_info(sh, o.Name)
        d["label"] = o.Label
        data["FC_" + gname][o.Name] = d
        print("FC", gname, o.Name, o.Label, "dims", d["dims"], "vol", d["vol"])

with open(OUT, "w", encoding="utf-8") as fh:
    json.dump(data, fh, ensure_ascii=False, indent=1)
print("WROTE", OUT)
