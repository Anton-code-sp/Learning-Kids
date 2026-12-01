# -*- coding: utf-8 -*-
"""Inventario de cilindros exactos desde STEP con FreeCAD (headless).
Version robusta: no fusiona (evita crashes), analiza cada objeto por separado.
Uso: freecadcmd.exe 02b_step_cilindros.py [pieza]
"""
import json, os, sys, math, traceback
import FreeCAD, Part, Import

BASE = r"C:\Learning kids\robot\mecanica\imprimibles"
OUT = r"C:\Learning kids\robot\auditoria\out"

TODAS = ["cabeza_delantera","cabeza_trasera","cara_pantalla","cuerpo","cuerpo_alto",
         "escudo_led","falda_inferior","oreja","panel_trasero","soporte_sensor"]

def rnd(x, n=4):
    try:
        return round(float(x), n)
    except Exception:
        return None

def vlist(v):
    return [rnd(v.x), rnd(v.y), rnd(v.z)]

def analiza_shape(s):
    d = {}
    d["valido"] = bool(s.isValid())
    d["volumen_cm3"] = rnd(s.Volume/1000.0, 3)
    d["area_cm2"] = rnd(s.Area/100.0, 3)
    bb = s.BoundBox
    d["bbox_min"] = [rnd(bb.XMin), rnd(bb.YMin), rnd(bb.ZMin)]
    d["bbox_max"] = [rnd(bb.XMax), rnd(bb.YMax), rnd(bb.ZMax)]
    d["bbox_dim"] = [rnd(bb.XLength), rnd(bb.YLength), rnd(bb.ZLength)]
    d["n_solids"] = len(s.Solids)
    d["n_faces"] = len(s.Faces)
    cyls, cones, planes = [], [], []
    for i, f in enumerate(s.Faces):
        try:
            t = f.Surface.TypeId
        except Exception:
            continue
        if t == "Part::GeomCylinder":
            c = f.Surface
            ax = c.Axis
            cyls.append({
                "face": i, "r": rnd(c.Radius, 4), "d": rnd(c.Radius*2, 4),
                "axis": [rnd(ax.x,4), rnd(ax.y,4), rnd(ax.z,4)],
                "loc": vlist(c.Center),
                "area": rnd(f.Area, 3),
                "com": vlist(f.CenterOfMass),
                "bb": [rnd(f.BoundBox.XMin), rnd(f.BoundBox.YMin), rnd(f.BoundBox.ZMin),
                       rnd(f.BoundBox.XMax), rnd(f.BoundBox.YMax), rnd(f.BoundBox.ZMax)],
                "orient": str(f.Orientation),
            })
        elif t == "Part::GeomCone":
            c = f.Surface
            cones.append({"face": i, "r": rnd(c.Radius,4),
                          "semiangle_deg": rnd(math.degrees(c.SemiAngle),3),
                          "axis": [rnd(c.Axis.x,4), rnd(c.Axis.y,4), rnd(c.Axis.z,4)],
                          "com": vlist(f.CenterOfMass),
                          "bb": [rnd(f.BoundBox.XMin), rnd(f.BoundBox.YMin), rnd(f.BoundBox.ZMin),
                                 rnd(f.BoundBox.XMax), rnd(f.BoundBox.YMax), rnd(f.BoundBox.ZMax)],
                          "orient": str(f.Orientation)})
        elif t == "Part::GeomPlane":
            n = f.normalAt(0,0)
            planes.append({"face": i, "area": rnd(f.Area,3),
                           "n": [rnd(n.x,3), rnd(n.y,3), rnd(n.z,3)],
                           "com": vlist(f.CenterOfMass)})
    d["cilindros"] = cyls
    d["conos"] = cones
    d["planos"] = planes
    return d

salida = os.path.join(OUT, "step_cilindros.json")
res = {}
if os.path.exists(salida):
    with open(salida, encoding="utf-8") as fh:
        try: res = json.load(fh)
        except Exception: res = {}

lista = [a for a in sys.argv[1:] if not a.lower().endswith((".py", ".pyc"))]
if not lista:
    lista = TODAS
for p in lista:
    path = os.path.join(BASE, p + ".step")
    if not os.path.exists(path):
        print("NO EXISTE", path); continue
    doc = None
    try:
        doc = FreeCAD.newDocument("d_" + p)
        Import.insert(path, doc.Name)
        doc.recompute()
        objetos = []
        for o in doc.Objects:
            try:
                if hasattr(o, "Shape") and o.Shape.Faces:
                    objetos.append({"nombre": o.Name, "label": o.Label, "shape": o.Shape})
            except Exception:
                pass
        if not objetos:
            print("SIN SHAPES", p); continue
        # Si hay varios objetos, el primero suele ser el contenedor
        info = []
        for o in objetos:
            try:
                dd = analiza_shape(o["shape"])
                dd["objeto"] = o["label"]
                info.append(dd)
            except Exception as e:
                print("  fallo objeto", o["label"], e)
        res[p] = info
        print("OK", p, "objetos", len(info), "faces", sum(x["n_faces"] for x in info),
              "vol", sum(x["volumen_cm3"] for x in info))
        sys.stdout.flush()
    except Exception as e:
        print("ERROR", p, repr(e))
        traceback.print_exc()
        sys.stdout.flush()
    finally:
        try:
            if doc: FreeCAD.closeDocument(doc.Name)
        except Exception: pass

with open(salida, "w", encoding="utf-8") as fh:
    json.dump(res, fh, indent=1, ensure_ascii=False)
print("FIN")
