# -*- coding: utf-8 -*-
"""85 - Distancias entre contornos de una misma cara (metodo de superficie).
Para cada cara con mas de un wire, mide la distancia minima entre cada wire
interior (agujero/ventana) y el resto de wires de esa cara.
Esto da el ligamento real sobre la piel: borde de agujero -> superficie libre
mas cercana (otro agujero, canto o borde exterior de la cara).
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


def wbox(w):
    bb = w.BoundBox
    return [rnd(bb.XMin), rnd(bb.YMin), rnd(bb.ZMin),
            rnd(bb.XMax), rnd(bb.YMax), rnd(bb.ZMax)]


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
            # caja de cada wire (area del bbox) para ordenar
            boxes = [w.BoundBox for w in ws]
            vols = [b.XLength * b.YLength * b.ZLength for b in boxes]
            iout = vols.index(max(vols))
            pairs = []
            for i, wi in enumerate(ws):
                for j in range(i + 1, len(ws)):
                    try:
                        d = wi.distToShape(ws[j])
                        dist = float(d[0])
                    except Exception:
                        continue
                    if dist < 2.0:
                        pairs.append({"i": i, "j": j, "d": rnd(dist, 4),
                                      "pti": [rnd(v) for v in d[1][0][0]] if d[1] else None,
                                      "ptj": [rnd(v) for v in d[1][0][1]] if d[1] else None})
            if not pairs:
                continue
            wis = []
            for i, w in enumerate(ws):
                bb = boxes[i]
                wis.append({"i": i, "outer": i == iout,
                            "bbox": [rnd(bb.XMin), rnd(bb.YMin), rnd(bb.ZMin),
                                     rnd(bb.XMax), rnd(bb.YMax), rnd(bb.ZMax)],
                            "center": [rnd((bb.XMin + bb.XMax) / 2),
                                       rnd((bb.YMin + bb.YMax) / 2),
                                       rnd((bb.ZMin + bb.ZMax) / 2)],
                            "len": rnd(w.Length, 2)})
            rec.append({"face": fi, "surf": f.Surface.TypeId.split("::")[-1],
                        "area": rnd(f.Area, 2), "wires": wis, "pairs": pairs})
        out[name] = rec
        print("OK %-17s caras con huecos=%d" % (name, len(rec)), flush=True)
        App.closeDocument(doc.Name)
    with open(os.path.join(OUT, "wires.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=1, ensure_ascii=False)
    print("ESCRITO")


main()
