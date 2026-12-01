# -*- coding: utf-8 -*-
"""81 - Integridad B-Rep: caras internas/duplicadas, errores BOP, caras y
aristas degeneradas, inventario de agujeros (cilindros) y conos.
Escribe _auditoria/out/integridad.json y out/features.json
"""
import FreeCAD as App
import Part
import Import
import json, os, math
from collections import defaultdict

SRC = r"C:\Users\luisa\AppData\Local\Temp\opencode\fc2"
OUT = r"C:\Learning kids\robot\auditoria\out"
PARTS = ["cabeza_delantera", "cabeza_trasera", "cara_pantalla", "cuerpo",
         "cuerpo_alto", "escudo_led", "falda_inferior", "oreja",
         "panel_trasero", "soporte_sensor"]


def rnd(v, n=4):
    return round(float(v), n)


def canon_axis(ax, pt):
    a = App.Vector(ax.x, ax.y, ax.z)
    a.normalize()
    for comp in (a.x, a.y, a.z):
        if abs(comp) > 1e-6:
            if comp < 0:
                a = App.Vector(-a.x, -a.y, -a.z)
            break
    p = App.Vector(pt.x, pt.y, pt.z)
    p = p - a * p.dot(a)
    return a, p


def face_point_normal(f):
    """Punto y normal validos sobre la cara (evita el centro de masa de un cilindro completo)."""
    u0, u1, v0, v1 = f.ParameterRange
    for fu, fv in ((0.5, 0.5), (0.25, 0.5), (0.75, 0.5), (0.5, 0.25), (0.5, 0.75)):
        try:
            p = f.valueAt(u0 + (u1 - u0) * fu, v0 + (v1 - v0) * fv)
            n = f.normalAt(u0 + (u1 - u0) * fu, v0 + (v1 - v0) * fv)
            if n.Length > 1e-9:
                n.normalize()
                return p, n
        except Exception:
            continue
    return f.CenterOfMass, App.Vector(0, 0, 1)


def face_sig(f):
    bb = f.BoundBox
    t = f.Surface.TypeId
    extra = ""
    try:
        if t in ("Part::GeomCylinder", "Part::GeomSphere", "Part::GeomCone"):
            extra = "r=%.3f" % f.Surface.Radius
        elif t == "Part::GeomPlane":
            n = f.Surface.Axis
            extra = "n=%.2f,%.2f,%.2f" % (n.x, n.y, n.z)
    except Exception:
        pass
    return (t, extra, round(bb.XMin, 2), round(bb.YMin, 2), round(bb.ZMin, 2),
            round(bb.XMax, 2), round(bb.YMax, 2), round(bb.ZMax, 2),
            round(f.Area, 1))


def main():
    integ, feats = {}, {}
    for name in PARTS:
        doc = App.newDocument("d_" + name)
        Import.insert(os.path.join(SRC, name + ".step"), doc.Name)
        sh = [o for o in doc.Objects if hasattr(o, "Shape") and o.Shape.Faces][0].Shape
        solid = sh.Solids[0]
        rec = {"faces": len(sh.Faces), "solids": len(sh.Solids), "shells": len(sh.Shells),
               "volume": rnd(sh.Volume, 2), "internal": [], "duplicated": [],
               "sliver_faces": [], "short_edges": 0, "bad_faces": []}

        # caras internas: punto sobre la cara, ±0,06 mm ambos dentro del solido
        for i, f in enumerate(sh.Faces):
            p, n = face_point_normal(f)
            in1 = solid.isInside(p + n * 0.06, 1e-6, True)
            in2 = solid.isInside(p - n * 0.06, 1e-6, True)
            if in1 and in2:
                rec["internal"].append({"face": i, "type": f.Surface.TypeId.split("::")[-1],
                                        "area": rnd(f.Area, 2),
                                        "pt": [rnd(p.x), rnd(p.y), rnd(p.z)]})

        # caras duplicadas
        sigs = defaultdict(list)
        for i, f in enumerate(sh.Faces):
            sigs[face_sig(f)].append(i)
        for s, idxs in sigs.items():
            if len(idxs) > 1:
                rec["duplicated"].append({"faces": idxs, "sig": s})

        # caras y aristas degeneradas
        for i, f in enumerate(sh.Faces):
            if f.Area < 1e-4:
                rec["sliver_faces"].append({"face": i, "area": rnd(f.Area, 8)})
        rec["short_edges"] = sum(1 for e in sh.Edges if e.Length < 1e-3)

        # BOP
        try:
            err = sh.check(True)
            rec["bop_raw"] = str(err) if err else ""
        except Exception as e:
            rec["bop_raw"] = str(e)
        rec["bop_edges"] = rec["bop_raw"].count("Error in Edge")
        rec["bop_faces"] = rec["bop_raw"].count("Error in Face")

        # ---- features cilindricas ----
        groups = []
        for f in sh.Faces:
            if f.Surface.TypeId != "Part::GeomCylinder":
                continue
            s = f.Surface
            a, p = canon_axis(s.Axis, s.Center)
            pm, nm = face_point_normal(f)
            rel = pm - p
            radial = rel - a * rel.dot(a)
            conc = radial.Length > 1e-6 and nm.dot(radial) < 0
            proj = [(v.Point - p).dot(a) for v in f.Vertexes]
            groups.append({"r": s.Radius, "a": a, "p": p, "conc": conc,
                           "t0": min(proj) if proj else 0.0,
                           "t1": max(proj) if proj else 0.0,
                           "area": f.Area, "nfaces": 1})
        merged = []
        for g in groups:
            found = None
            for m in merged:
                if (abs(m["r"] - g["r"]) < 0.02 and
                        abs(abs(m["a"].dot(g["a"])) - 1) < 1e-3 and
                        (g["p"] - m["p"]).Length < 0.05 and m["conc"] == g["conc"]):
                    found = m
                    break
            if found:
                found["t0"] = min(found["t0"], g["t0"])
                found["t1"] = max(found["t1"], g["t1"])
                found["area"] += g["area"]
                found["nfaces"] += 1
            else:
                merged.append(dict(g))
        cyl_out = []
        for m in merged:
            cyl_out.append({"r": rnd(m["r"], 3),
                            "a": [rnd(m["a"].x), rnd(m["a"].y), rnd(m["a"].z)],
                            "p": [rnd(m["p"].x), rnd(m["p"].y), rnd(m["p"].z)],
                            "conc": bool(m["conc"]), "t0": rnd(m["t0"]), "t1": rnd(m["t1"]),
                            "area": rnd(m["area"], 1), "nfaces": m["nfaces"]})
        # conos
        cones = []
        for f in sh.Faces:
            if f.Surface.TypeId != "Part::GeomCone":
                continue
            s = f.Surface
            a, p = canon_axis(s.Axis, s.Center)
            pm, nm = face_point_normal(f)
            rel = pm - p
            radial = rel - a * rel.dot(a)
            conc = radial.Length > 1e-6 and nm.dot(radial) < 0
            proj = [(v.Point - p).dot(a) for v in f.Vertexes]
            cones.append({"rref": rnd(s.Radius, 3), "angle": rnd(math.degrees(s.SemiAngle), 2),
                          "a": [rnd(a.x), rnd(a.y), rnd(a.z)],
                          "p": [rnd(p.x), rnd(p.y), rnd(p.z)],
                          "t0": rnd(min(proj)) if proj else 0, "t1": rnd(max(proj)) if proj else 0,
                          "conc": bool(conc), "area": rnd(f.Area, 1)})
        feats[name] = {"cyl": cyl_out, "cones": cones}
        integ[name] = rec
        print("OK %-17s internas=%d duplicadas=%d slivers=%d aristas_cortas=%d BOPedge=%d BOPface=%d"
              % (name, len(rec["internal"]), len(rec["duplicated"]),
                 len(rec["sliver_faces"]), rec["short_edges"],
                 rec["bop_edges"], rec["bop_faces"]), flush=True)
        App.closeDocument(doc.Name)

    with open(os.path.join(OUT, "integridad.json"), "w", encoding="utf-8") as fh:
        json.dump(integ, fh, indent=1, ensure_ascii=False)
    with open(os.path.join(OUT, "features.json"), "w", encoding="utf-8") as fh:
        json.dump(feats, fh, indent=1, ensure_ascii=False)
    print("ESCRITO")


main()
