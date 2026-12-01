# -*- coding: utf-8 -*-
"""88 - Costuras: aristas entre caras tangentes o coplanares (las 'lineas de
corte' que muestra FreeCAD) y errores BOP. Escribe out/costuras.json
"""
import FreeCAD as App
import Part
import Import
import json, os, math

SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"
OUT = r"C:\Learning kids\robot\auditoria\out"
PARTS = ["cabeza_delantera", "cabeza_trasera", "cara_pantalla", "cuerpo",
         "cuerpo_alto", "escudo_led", "falda_inferior", "oreja",
         "panel_trasero", "soporte_sensor"]


def rnd(v, n=3):
    return round(float(v), n)


def main():
    out = {}
    for name in PARTS:
        doc = App.newDocument("d_" + name)
        Import.insert(os.path.join(SRC, name + ".step"), doc.Name)
        sh = [o for o in doc.Objects if hasattr(o, "Shape") and o.Shape.Faces][0].Shape
        rec = {"edges": len(sh.Edges), "smooth": 0, "smooth_len": 0.0,
               "coplanar": 0, "coplanar_len": 0.0, "sharp": 0, "top": []}
        for ei, e in enumerate(sh.Edges):
            try:
                faces = sh.ancestorsOfType(e, Part.Face)
            except Exception:
                faces = []
            faces = [f for f in faces if f is not None]
            if len(faces) != 2:
                continue
            f1, f2 = faces[0], faces[1]
            i1 = next((k for k, ff in enumerate(sh.Faces) if ff.isSame(f1)), -1)
            i2 = next((k for k, ff in enumerate(sh.Faces) if ff.isSame(f2)), -1)
            tmid = e.FirstParameter + 0.5 * (e.LastParameter - e.FirstParameter)
            try:
                p = e.valueAt(tmid)
                n1 = f1.normalAt(*f1.Surface.parameter(p))
                n2 = f2.normalAt(*f2.Surface.parameter(p))
                if n1.Length < 1e-9 or n2.Length < 1e-9:
                    continue
                n1.normalize(); n2.normalize()
                ang = math.degrees(math.acos(max(-1, min(1, n1.dot(n2)))))
            except Exception:
                continue
            L = e.Length
            if abs(ang) < 0.05:
                rec["coplanar"] += 1; rec["coplanar_len"] += L
                cat = "coplanar"
            elif ang < 5.0:
                rec["smooth"] += 1; rec["smooth_len"] += L
                cat = "tangente"
            else:
                rec["sharp"] += 1
                continue
            bb = e.BoundBox
            rec["top"].append({"e": ei, "tipo": cat, "ang": rnd(ang, 2), "L": rnd(L, 2),
                               "c": [rnd((bb.XMin + bb.XMax) / 2), rnd((bb.YMin + bb.YMax) / 2),
                                     rnd((bb.ZMin + bb.ZMax) / 2)],
                               "f": [i1, i2],
                               "sf": [f1.Surface.TypeId.split("::")[-1],
                                      f2.Surface.TypeId.split("::")[-1]]})
        rec["top"].sort(key=lambda x: -x["L"])
        rec["top"] = rec["top"][:15]
        rec["smooth_len"] = rnd(rec["smooth_len"], 1)
        rec["coplanar_len"] = rnd(rec["coplanar_len"], 1)
        try:
            err = sh.check(True)
            rec["bop"] = str(err) if err else ""
        except Exception as e:
            rec["bop"] = str(e)
        rec["bop_n"] = rec["bop"].count("Error in Edge")
        out[name] = rec
        print("OK %-17s aristas=%4d tangentes=%3d (%.0f mm) coplanares=%3d (%.0f mm) BOP=%d" % (
            name, rec["edges"], rec["smooth"], rec["smooth_len"], rec["coplanar"],
            rec["coplanar_len"], rec["bop_n"]), flush=True)
        App.closeDocument(doc.Name)
    with open(os.path.join(OUT, "costuras.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=1, ensure_ascii=False)
    print("ESCRITO")


main()
