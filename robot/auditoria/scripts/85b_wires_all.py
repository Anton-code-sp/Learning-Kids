# -*- coding: utf-8 -*-
"""85b - Distancias entre contornos de una misma cara (sin umbral).
Para cada cara con >=2 wires: distancia minima de cada wire a todos los demas.
Da el ligamento real sobre la piel (borde de agujero -> superficie libre).
Escribe out/wires.json
"""
import FreeCAD as App
import Part
import Import
import json, os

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
        rec = []
        for fi, f in enumerate(sh.Faces):
            ws = f.Wires
            if len(ws) < 2:
                continue
            boxes = [w.BoundBox for w in ws]
            vols = [b.XLength * b.YLength * b.ZLength for b in boxes]
            iout = vols.index(max(vols))
            mins = []
            for i, wi in enumerate(ws):
                best = None
                for j, wj in enumerate(ws):
                    if i == j:
                        continue
                    try:
                        d = wi.distToShape(wj)
                    except Exception:
                        continue
                    if best is None or d[0] < best[0]:
                        best = (float(d[0]), j, d[1][0][0] if d[1] else None)
                if best is None:
                    continue
                bb = boxes[i]
                mins.append({"i": i, "outer": i == iout,
                             "bbox": [rnd(bb.XMin), rnd(bb.YMin), rnd(bb.ZMin),
                                      rnd(bb.XMax), rnd(bb.YMax), rnd(bb.ZMax)],
                             "center": [rnd((bb.XMin + bb.XMax) / 2),
                                        rnd((bb.YMin + bb.YMax) / 2),
                                        rnd((bb.ZMin + bb.ZMax) / 2)],
                             "len": rnd(wi.Length, 2), "dmin": rnd(best[0], 3),
                             "near": best[1],
                             "pt": [rnd(v) for v in best[2]] if best[2] else None})
            if not mins:
                continue
            rec.append({"face": fi, "surf": f.Surface.TypeId.split("::")[-1],
                        "area": rnd(f.Area, 2), "nwires": len(ws), "wires": mins})
        out[name] = rec
        print("OK %-17s caras con >=2 wires=%d" % (name, len(rec)), flush=True)
        App.closeDocument(doc.Name)
    with open(os.path.join(OUT, "wires.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=1, ensure_ascii=False)
    print("ESCRITO")


main()
