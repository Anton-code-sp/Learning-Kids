# -*- coding: utf-8 -*-
"""80 - Volcado geometrico de los STEP corregidos.
Por cada pieza: validez B-Rep, solidos, caras, conchas, bbox, volumen,
caras cilindricas (radio, eje, punto, extension, concava/convexa) y
caras planas (normal, offset, area, bbox).
Escribe _auditoria/out/step_geom.json
"""
import FreeCAD as App
import Part
import Import
import json, os, math, sys

SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"
OUT = r"C:\Learning kids\robot\auditoria\out"
PARTS = ["cabeza_delantera", "cabeza_trasera", "cara_pantalla", "cuerpo",
         "cuerpo_alto", "escudo_led", "falda_inferior", "oreja",
         "panel_trasero", "soporte_sensor"]


def rnd(v, n=4):
    return round(float(v), n)


def cyl_info(face, sh):
    s = face.Surface
    ax = s.Axis
    ax.normalize()
    c = s.Center  # punto del eje
    bb = face.BoundBox
    # punto medio de la cara para decidir concava/convexa
    try:
        u0, u1, v0, v1 = face.ParameterRange
        p = face.value((u0 + u1) / 2.0, (v0 + v1) / 2.0)
        n = face.normalAt((u0 + u1) / 2.0, (v0 + v1) / 2.0)
    except Exception:
        p = face.CenterOfMass
        n = face.normalAt(0, 0)
    rel = p - c
    radial = rel - ax * rel.dot(ax)
    if radial.Length < 1e-9:
        radial = App.Vector(1, 0, 0)
    radial.normalize()
    concave = n.dot(radial) < 0  # normal hacia el eje -> agujero
    return {
        "r": rnd(s.Radius),
        "axis": [rnd(ax.x), rnd(ax.y), rnd(ax.z)],
        "axis_point": [rnd(c.x), rnd(c.y), rnd(c.z)],
        "pt": [rnd(p.x), rnd(p.y), rnd(p.z)],
        "concave": bool(concave),
        "area": rnd(face.Area, 2),
        "bbox": [[rnd(v) for v in (bb.XMin, bb.YMin, bb.ZMin)],
                 [rnd(v) for v in (bb.XMax, bb.YMax, bb.ZMax)]],
    }


def plane_info(face):
    s = face.Surface
    n = s.Axis
    n.normalize()
    p = face.CenterOfMass
    bb = face.BoundBox
    return {
        "n": [rnd(n.x), rnd(n.y), rnd(n.z)],
        "d": rnd(n.dot(p)),
        "area": rnd(face.Area, 2),
        "bbox": [[rnd(v) for v in (bb.XMin, bb.YMin, bb.ZMin)],
                 [rnd(v) for v in (bb.XMax, bb.YMax, bb.ZMax)]],
    }


def main():
    out = {}
    for name in PARTS:
        path = os.path.join(SRC, name + ".step")
        doc = App.newDocument("d_" + name)
        Import.insert(path, doc.Name)
        objs = [o for o in doc.Objects if hasattr(o, "Shape") and o.Shape.Faces]
        sh = objs[0].Shape
        bb = sh.BoundBox
        rec = {
            "valid": bool(sh.isValid()),
            "solids": len(sh.Solids),
            "shells": len(sh.Shells),
            "faces": len(sh.Faces),
            "edges": len(sh.Edges),
            "volume": rnd(sh.Volume, 2),
            "area": rnd(sh.Area, 2),
            "bbox": [[rnd(v) for v in (bb.XMin, bb.YMin, bb.ZMin)],
                     [rnd(v) for v in (bb.XMax, bb.YMax, bb.ZMax)]],
            "cyl": [], "planes": [],
        }
        # check geometrico completo (incluye BOP)
        try:
            err = sh.check(True)
            rec["check_bop"] = str(err)[:4000] if err else ""
        except Exception as e:
            rec["check_bop"] = "EXC " + str(e)
        for f in sh.Faces:
            t = f.Surface.TypeId
            if t == "Part::GeomCylinder":
                rec["cyl"].append(cyl_info(f, sh))
            elif t == "Part::GeomPlane":
                rec["planes"].append(plane_info(f))
        rec["surface_types"] = {}
        for f in sh.Faces:
            t = f.Surface.TypeId.split("::")[-1]
            rec["surface_types"][t] = rec["surface_types"].get(t, 0) + 1
        out[name] = rec
        print("OK", name, "valid", rec["valid"], "solids", rec["solids"],
              "faces", rec["faces"], "shells", rec["shells"],
              "cyl", len(rec["cyl"]), flush=True)
        App.closeDocument(doc.Name)
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "step_geom.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=1)
    print("ESCRITO", flush=True)


main()
