# -*- coding: utf-8 -*-
"""89 - Consolida los datos medidos en bordes.json (datos crudos + tabla final).
Lee out/{step_geom,integridad,costuras,stl_audit,wires,bordes_rayos}.json
y aplica la tabla de elementos con el margen medido y la fuente.
"""
import json, os

OUT = r"C:\Learning kids\robot\auditoria"
AUD = os.path.join(OUT, "out")
DST = os.path.join(OUT, "bordes.json")

step = json.load(open(os.path.join(AUD, "step_geom.json"), encoding="utf-8"))
inte = json.load(open(os.path.join(AUD, "integridad.json"), encoding="utf-8"))
cost = json.load(open(os.path.join(AUD, "costuras.json"), encoding="utf-8"))
stl = json.load(open(os.path.join(AUD, "stl_audit.json"), encoding="utf-8"))
rays = json.load(open(os.path.join(AUD, "bordes_rayos.json"), encoding="utf-8"))
wires = json.load(open(os.path.join(AUD, "wires.json"), encoding="utf-8"))


def veredicto(m):
    if m is None:
        return "PELIGRO"
    if m < 0.8:
        return "PELIGRO"
    if m <= 1.2:
        return "JUSTO"
    return "OK"


# ---------------------------------------------------------------- elementos
# margen = ligamento minimo medido (mm). n = numero de elementos identicos.
EL = [
    dict(id="A1", pieza="cabeza_delantera", elemento="4 taladros M3 de union de mitades",
         detalle="Ø2,50 ciegos/roscados a r=72; brida r 69..75 (6,0 mm), z 35..40",
         medida="Ø2,50; r=72,0; 4 uds", margen=1.73, n=4, fuente="wires cara 23 + rayos A1",
         nota="Union atornillada de las dos mitades; entra el M3 autotroscante.",
         correccion="Sin cambio. Si se pasa a M3 pasante Ø3,3 el margen baja a 1,35: sigue OK."),
    dict(id="B1", pieza="cabeza_trasera", elemento="4 taladros M3 de union de mitades",
         detalle="Ø3,40 pasante a r=72 sobre brida r 69..75, z 0..5",
         medida="Ø3,40; r=72,0; 4 uds", margen=1.30, n=4, fuente="wires cara 2",
         nota="Correcto para paso de M3, pero es el taladro que alimenta el avellanado B2.",
         correccion="Sin cambio en el taladro; corregir solo el avellanado (B2)."),
    dict(id="B2", pieza="cabeza_trasera", elemento="4 avellanados Ø6,8 x 2,0",
         detalle="Cono 1,7->3,4 a r=72 sobre brida de 6,0 mm (r 69..75), z 3,9..5,1",
         medida="Ø6,80 (R3,40); sobresale 0,4 mm por cada lado", margen=0.00, n=4,
         fuente="rayos B2 (8/32 direcciones en aire) + BOP caras 6,8,13,16",
         nota="Abierto al exterior y al interior: 0,4 mm fuera del OD (75,4>75) y 0,4 dentro del ID (68,6<69). "
              "El 25% del contorno del avellanado no tiene material. La cabeza M3 no tiene asiento.",
         correccion="Eliminar el avellanado en esta brida. Opcion A (minima): suprimirlo y atornillar desde el interior "
                     "con arandela; Opcion B (recomendada): mover la union a 4 orejetas interiores de 12x10x3 a r=62 "
                     "con avellanado Ø6,2x1,8 (margen 1,9/3,1) y taladro Ø3,4 coincidente en la otra mitad."),
    dict(id="A2", pieza="cabeza_delantera", elemento="2 contra-taladros Ø4,3 x 0,8 (cabeza M3)",
         detalle="A r=72 sobre la misma brida de 6,0 mm, z 39,2..40",
         medida="Ø4,30; r=72,0; 2 uds", margen=0.847, n=2, fuente="rayos A2 + wires caras 18/20/23",
         nota="Casi tangente a los dos cantos de la brida (0,85 por lado).",
         correccion="Bajar a Ø4,0 x 0,8 (margen 1,0) y bisel de entrada 0,4x45°, o llevar los 2 tornillos al mismo "
                     "esquema de orejetas interiores que B2."),
    dict(id="B3", pieza="cabeza_trasera", elemento="2 alojamientos de pin Ø4,2 x 3,8",
         detalle="A r=72 (60°/240°), z 0..3,8, sobre la brida",
         medida="Ø4,20; r=72,0; 2 uds", margen=0.889, n=2, fuente="rayos B3 + wires cara 2",
         nota="0,89 mm a los dos cantos; el pin es Ø3,8 (juego radial 0,2).",
         correccion="Reducir a Ø4,0 (juego 0,1/lado) y mover a r=71,4: margen 1,5/1,5. Si se mantiene r=72, "
                     "dejar Ø4,0 y bisel 0,4."),
    dict(id="A3", pieza="cabeza_delantera", elemento="3 taladros M3 de la cara (brida interior r=58)",
         detalle="Ø2,50 roscados a r=58; borde interior del alojamiento de la cara r=56,2 a z=4,5 (r=56,4 a z=9,5)",
         medida="Ø2,50; r=58,0; 3 uds", margen=0.38, n=3, fuente="wires cara 8 (0,380) y 71 (0,550)",
         nota="El taladro se funde con el borde del alojamiento de la pantalla: quedan 0,38 mm de brida y solo "
              "en la parte baja del rebaje (0,55 arriba). Es el punto mas debil roscado de la pieza.",
         correccion="Llevar el alojamiento de la cara de Ø112,4 a Ø109,5 (r 56,2->54,75) y el circulo de tornillos "
                     "de r=58 a r=57,5: margen 1,50 en la cabeza y 1,40 en la cara (ver C1). Alternativa si la "
                     "pantalla necesita Ø112,4: 3 lobulos interiores de 4 mm que lleven el borde a r=54,5 solo "
                     "detras de cada tornillo (margen 2,0)."),
    dict(id="A4", pieza="cabeza_delantera", elemento="2 M3 cabeza-cuerpo Ø3,4 (orejetas)",
         detalle="Orejetas 10x9x3 en y=67,4..70,4, z=25,0", medida="Ø3,40; 2 uds",
         margen=2.55, n=2, fuente="wires caras 64/66 (2,55) + rayos A4",
         nota="Bien centrado en la orejeta.", correccion="Sin cambio."),
    dict(id="B5", pieza="cabeza_trasera", elemento="1 M3 cabeza-cuerpo Ø3,4 (orejeta trasera)",
         detalle="Orejeta 10x9x3 en y=67,4..70,4, z=29,5", medida="Ø3,40; 1 ud",
         margen=2.30, n=1, fuente="wires caras 45/49 (2,30)",
         nota="Bien centrado.", correccion="Sin cambio."),
    dict(id="C1", pieza="cara_pantalla", elemento="3 taladros M3 a la brida de la cabeza",
         detalle="Ø3,40 a r=58 sobre disco Ø121,2 (borde a 60,6)", medida="Ø3,40; r=58,0; 3 uds",
         margen=0.881, n=3, fuente="wires caras 0/9 (0,900) + rayos C1 (0,881)",
         nota="Queda 0,88 mm de disco entre el taladro y el canto. Al atornillar, el disco se estrella.",
         correccion="Mover el circulo de tornillos a r=57,5 (margen 1,40) junto con A3, o reducir el taladro a "
                     "Ø3,2 (margen 1,0)."),
    dict(id="C2", pieza="cara_pantalla", elemento="Ventana de pantalla 76,0 x 51,2",
         detalle="Centrada; disco Ø121,2", medida="76,0 x 51,2; 1 ud", margen=10.954, n=1,
         fuente="wires cara 0 (w2, 10,954)", nota="Holgada al canto del disco.",
         correccion="Sin cambio."),
    dict(id="OR1", pieza="oreja", elemento="Vastago Ø9 x 7,1 en alojamiento Ø10 x 3,0 (+X)",
         detalle="Eje X en (y=4,6, z=8,0); alojamiento ciego de 3,0 mm", medida="Ø10,0 x 3,0; vastago Ø9,0 x 7,1",
         margen=0.00, n=1, fuente="rayos B4.1 (9/32 en aire) + seccion x=74,5 + STEP cara 11",
         nota="Dos fallos: (1) el borde superior del Ø10 es tangente a la cara interior de la cupula "
              "(z=13,0 en x=73): 0,00 de material, la cascara queda rasgada; (2) el vastago mide 7,1 y el "
              "alojamiento 3,0: 4,1 mm de interferencia, la oreja no asienta.",
         correccion="Alojamiento a Ø10 x 4,5 con boss interior Ø16 x 3,0 que deje 2,0 mm de pared detras; "
                     "vastago a Ø9 x 4,4. Bajar el eje 1,0 mm (z=7,0) o fresar el alojamiento radial (normal a "
                     "la esfera) para que el borde deje de ser tangente."),
    dict(id="OR2", pieza="oreja", elemento="Alojamiento Ø10 de la oreja izquierda (-X)",
         detalle="Eje X en (y=4,6, z=8,0); la pared esta maciza", medida="no existe", margen=0.00, n=1,
         fuente="seccion x=-73,5 / -74,5 + caras 33/53 parciales",
         nota="A x=-73,5 el material es continuo de z=0 a 17,1: no hay taladro. La oreja izquierda no se puede montar.",
         correccion="Mecanizar el alojamiento simetrico al +X (misma operacion y misma correccion OR1)."),
    dict(id="D1", pieza="cuerpo", elemento="4 M3 de la placa acrilica Ø3,2",
         detalle="Torres Ø10 en (±45,25, ±43,5/47,0), z 0..8,4", medida="Ø3,20; 4 uds",
         margen=3.40, n=4, fuente="wires cara 6 (3,40) + rayos D1 (3,398)",
         nota="Torre sobrada.", correccion="Sin cambio."),
    dict(id="D1b", pieza="cuerpo_alto", elemento="4 M3 de la placa acrilica Ø3,2",
         detalle="Mismas torres, z 0..8,4", medida="Ø3,20; 4 uds", margen=3.40, n=4,
         fuente="wires cara 3 + rayos E1", nota="Igual que cuerpo.", correccion="Sin cambio."),
    dict(id="D2", pieza="cuerpo", elemento="3 M3 cabeza-cuerpo Ø2,5 (torres r=32)",
         detalle="Torres Ø11 en el cuello Ø72, z 47,75..52,85", medida="Ø2,50; 3 uds",
         margen=4.248, n=3, fuente="rayos D2 + wires cara 20", nota="Torre sobrada.",
         correccion="Sin cambio."),
    dict(id="D2b", pieza="cuerpo_alto", elemento="3 M3 cabeza-cuerpo Ø2,5 (torres r=32)",
         detalle="Torres Ø11, z 73,0..78,1", medida="Ø2,50; 3 uds", margen=4.248, n=3,
         fuente="rayos E2", nota="Igual que cuerpo.", correccion="Sin cambio."),
    dict(id="D3", pieza="cuerpo", elemento="Rejilla frontal: 21 taladros Ø4",
         detalle="5 columnas x 5 filas recortadas; paso 9,0; pared 3,1", medida="Ø4,0; 21 uds",
         margen=5.00, n=21, fuente="wires cara 43/72: 5,00 entre agujeros; fila superior a 2,0 del "
         "rincón interior (no es superficie libre, material arriba)",
         nota="Ligamento entre agujeros 5,0; a los cantos libres >=5,25. La fila superior queda a 2,0 del "
              "rincón interior de la pared (z=45,25), que no es un borde libre: hay placa por encima.",
         correccion="Sin cambio."),
    dict(id="D3b", pieza="cuerpo_alto", elemento="Rejilla frontal: 21 taladros Ø4",
         detalle="Idem cuerpo", medida="Ø4,0; 21 uds", margen=5.00, n=21,
         fuente="wires cara 2/39", nota="Idem.", correccion="Sin cambio."),
    dict(id="D4", pieza="cuerpo", elemento="Alojamiento del escudo LED Ø14",
         detalle="Eje Y en (x=35, z=21,25); pared 3,0 + tubo interior", medida="Ø14,0; 1 ud",
         margen=8.994, n=1, fuente="wires cara 43 (w2, 8,994)",
         nota="Lejos de la rejilla. El escudo Ø13,8 entra con 0,10/lado.", correccion="Sin cambio."),
    dict(id="D5", pieza="cuerpo", elemento="Escotilla USB 15,0 x 9,0",
         detalle="x -53,5..-38,5 / z 17,25..26,25; pared 4,4", medida="15,0 x 9,0; 1 ud",
         margen=17.25, n=1, fuente="wires cara 43 (w1, 17,25)",
         nota="Margen grande. El corte recto en pared curva deja las esquinas del hueco a inglete (canto agudo), "
              "pero no compromete el ligamento.", correccion="Sin cambio; bisel 0,5 en las 4 paredes del hueco."),
    dict(id="P1", pieza="panel_trasero", elemento="2 M3 a la placa inferior Ø3,2",
         detalle="Estante inferior de 4,9 mm, x=±15", medida="Ø3,20; 2 uds", margen=2.741, n=2,
         fuente="wires cara 25 (2,741)", nota="Bien.", correccion="Sin cambio."),
    dict(id="P2", pieza="panel_trasero", elemento="Portafusible Ø12,3",
         detalle="Eje Y en (x=0, z=16,7); pared 3,26", medida="Ø12,30; 1 ud", margen=0.853, n=1,
         fuente="wires cara 3 (w2-w3, 0,853)",
         nota="Solo 0,85 mm entre el borde del fusible y el calado KCD1 (x=-7,0). El puente se rompe al apretar "
              "la tuerca del fusible o al pulsar el interruptor.",
         correccion="Mover el fusible a x=-2,5 (+2,5) o el KCD1 a x=-18,5 (-2,5); con 1,0 mm mas el puente "
                     "queda en 1,85. Alternativa: rebajar el KCD1 a 17,0 de ancho (1,5 mm)."),
    dict(id="P3", pieza="panel_trasero", elemento="Jack de carga Ø8,3 (radial)",
         detalle="Eje (0,239;0,971;0) en (15,54,-3,83,16,7); tubo de refuerzo", medida="Ø8,30; 1 ud",
         margen=7.335, n=1, fuente="wires cara 3 (w1, 7,335) y 37",
         nota="Lejos del KCD1 y del canto. Buen refuerzo.", correccion="Sin cambio."),
    dict(id="P4", pieza="panel_trasero", elemento="Calado KCD1 18,0 x 13,2",
         detalle="x -25,0..-7,0 / z 10,1..23,3; pared 3,0", medida="18,0 x 13,2; 1 ud", margen=0.853, n=1,
         fuente="wires caras 3/36 (0,853) + 5,398 al canto",
         nota="0,85 al fusible; 5,4 al canto del panel. El lado critico es el fusible.",
         correccion="Igual que P2: separar 1,0-1,5 mm el fusible y el interruptor."),
    dict(id="S1", pieza="soporte_sensor", elemento="4 taladros Ø2 del HC-SR04",
         detalle="Eje Y en (±21,05, z=8,5/26); pletina de 2,0", medida="Ø2,00; 4 uds",
         margen=1.700, n=4, fuente="wires caras 2/21: 1,700 (z=26) y 2,950 (z=8,5)",
         nota="Los 2 superiores quedan a 1,7 del canto (28,7).", correccion="Sin cambio; si se puede, bajar el "
         "par superior a z=25,5 (2,2)."),
    dict(id="S2", pieza="soporte_sensor", elemento="2 M3 a la placa Ø3,2",
         detalle="z 0..3 en el estante", medida="Ø3,20; 2 uds", margen=5.400, n=2,
         fuente="wires caras 15/18 (5,400)", nota="Sobrado.", correccion="Sin cambio."),
    dict(id="S3", pieza="soporte_sensor", elemento="Muesca del conector 16 x 8 (abierta)",
         detalle="x -8..8, z 20,7..28,7; pletina 2,0", medida="16,0 x 8,0; 1 ud", margen=17.00, n=1,
         fuente="secciones + geometria (50,0 de ancho)", nota="17 mm a cada canto; no compite con los Ø2.",
         correccion="Sin cambio."),
    dict(id="F1", pieza="falda_inferior", elemento="Pared de las 4 esquinas",
         detalle="Anillo r 70,35..72,50 en 4 sectores; alto 29,7", medida="pared 2,15; 4 uds",
         margen=2.150, n=4, fuente="stl_audit pared p5=2,13 + STEP r 70,35/72,5",
         nota="Pared correcta; el minimo local (0,71) es el canto vertical de los extremos.",
         correccion="Sin cambio en la pared."),
    dict(id="F2", pieza="falda_inferior", elemento="Chaflan superior exterior 1,0 x 45°",
         detalle="Canto restante en el borde superior", medida="chaflan 1,0; canto 1,15",
         margen=1.150, n=4, fuente="STEP: r 72,5 -> 71,5 a z 28,7..29,7; interior 70,35",
         nota="Quedan 1,15 mm de canto (3 perímetros). Es el limite.",
         correccion="Bajar el chaflan a 0,8 x 45°: canto 1,35. No afecta al encaje."),
    dict(id="E1", pieza="escudo_led", elemento="Disco Ø13,8 x 2,0 en alojamiento Ø14,0",
         detalle="Sin mecanizado propio; se pega", medida="Ø13,80 x 2,0", margen=None, n=1,
         fuente="STEP/STL: 0,10 de holgura radial por lado", nota="Holgura correcta para pegar; el borde "
         "del alojamiento en el cuerpo mide 9,0 al agujero de rejilla mas proximo (D4).",
         correccion="Sin cambio."),
]

for e in EL:
    e["veredicto"] = "OK" if e["margen"] is None else veredicto(e["margen"])
    e["margen_txt"] = ("n/a" if e["margen"] is None else ("%.3f" % e["margen"]))

# ---------------------------------------------------------------- paredes
LECT = {
    "cabeza_delantera": "cascara 2,50 (p5 2,48); el 0,06 es el filo del recorte de la cara",
    "cabeza_trasera": "cascara 2,50 (p5 2,48); el 0,04 es el filo del recorte superior",
    "cara_pantalla": "4,50 uniforme",
    "cuerpo": "3,00 nominal (p5 1,66: fondo del compartimento trasero 1,5); el 0,28 es el canto de la ventana USB",
    "cuerpo_alto": "3,00 nominal; el 0,16 es el canto de la ventana USB",
    "escudo_led": "2,00",
    "falda_inferior": "2,15 (p5 2,13); el 0,71 es el canto de los extremos",
    "oreja": "disco 6,00; el 0,21 es el filo del asiento esferico R75 (real)",
    "panel_trasero": "3,00 nominal, 2,26 minimo sobre el estante; el 0,74 es el ancho de un escalon, no una pared",
    "soporte_sensor": "2,00 / 3,00",
}
paredes = []
for p, v in stl.items():
    w = v["pared"]
    paredes.append({
        "pieza": p, "min_bruto": w["min"], "p1": w["p1"], "p5": w["p5"],
        "mediana": w["mediana"], "p95": w["p95"], "n": w["n"],
        "mas_finos": w["mas_finos"][:6],
        "lectura": LECT.get(p, "pared real" if w["min"] >= 0.5 else "filo de corte"),
    })

# ---------------------------------------------------------------- integridad
BOPF = {"cabeza_delantera": 6, "cabeza_trasera": 13, "cuerpo": 26,
        "cuerpo_alto": 26, "oreja": 2, "panel_trasero": 6,
        "cara_pantalla": 0, "escudo_led": 0, "falda_inferior": 0, "soporte_sensor": 0}
integridad = {}
for p in step:
    s = step[p]; i = inte.get(p, {}); c = cost.get(p, {}); v = stl.get(p, {})
    integridad[p] = {
        "valido": s["valid"], "solidos": s["solids"], "conchas": s["shells"],
        "caras": s["faces"], "aristas": s["edges"], "volumen": s["volume"],
        "caras_enterradas": len(i.get("internal", [])),
        "caras_duplicadas": len(i.get("duplicated", [])),
        "caras_sliver": len(i.get("sliver_faces", [])),
        "bop_aristas": c.get("bop_n", 0), "bop_caras": BOPF.get(p, 0),
        "costuras_coplanares": c.get("coplanar", 0), "costuras_mm": c.get("coplanar_len", 0),
        "stl_coplanares_solapadas": len(v.get("coplanar", [])),
        "stl_solape_mm2": v.get("coplanar_total", 0),
        "stl_degeneradas": v.get("degen", 0), "stl_vert_dup": v.get("vert_dup", 0),
        "watertight": v.get("watertight", None), "cuerpos_stl": v.get("cuerpos", None),
        "caras_enterradas_detalle": i.get("internal", []),
        "bop_raw": c.get("bop", ""),
    }
    # caras con BOP detectadas aparte (88b) se anotan en el informe

resumen = {
    "elementos": len(EL),
    "peligro": sum(1 for e in EL if e["veredicto"] == "PELIGRO"),
    "justo": sum(1 for e in EL if e["veredicto"] == "JUSTO"),
    "ok": sum(1 for e in EL if e["veredicto"] == "OK"),
    "peligro_uds": sum(e["n"] for e in EL if e["veredicto"] == "PELIGRO"),
    "justo_uds": sum(e["n"] for e in EL if e["veredicto"] == "JUSTO"),
    "ok_uds": sum(e["n"] for e in EL if e["veredicto"] == "OK"),
}

doc = {
    "meta": {
        "proyecto": "Robot educativo Learning Kids - auditoria de bordes DFAM (2a pasada)",
        "fecha": "2026-11-30",
        "fuente": "STEP y STL en robot/mecanica/imprimibles; FreeCAD 1.1.4 --safe-mode; trimesh 5.2.2",
        "criterio": {"PELIGRO": "<0,80 mm", "JUSTO": "0,80-1,20 mm", "OK": ">=1,20 mm"},
        "nota": "margen = espesor minimo de material entre el borde del elemento y la superficie libre "
                "mas cercana (no distancia entre centros). Medido sobre la piel (distancias entre contornos "
                "de la misma cara) y por rayos interiores; se toma el minimo de ambos.",
    },
    "resumen": resumen,
    "elementos": EL,
    "paredes": paredes,
    "integridad": integridad,
}

os.makedirs(OUT, exist_ok=True)
with open(DST, "w", encoding="utf-8") as fh:
    json.dump(doc, fh, indent=1, ensure_ascii=False)
print("ESCRITO", DST, resumen)
for p, v in integridad.items():
    print("%-17s valid=%s sol=%d sh=%d faces=%d enterradas=%d dup=%d BOP=%d/%d copl=%d" % (
        p, v["valido"], v["solidos"], v["conchas"], v["caras"], v["caras_enterradas"],
        v["caras_duplicadas"], v["bop_aristas"], v["bop_caras"],
        v["stl_coplanares_solapadas"]))
