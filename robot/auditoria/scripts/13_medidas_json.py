# -*- coding: utf-8 -*-
"""Consolida todas las medidas en _auditoria/medidas.json
Fuentes: out/stl_basico.json, out/step_cilindros.json, out/assembly_geom.json,
         out/printability.json, out/interferencias.json, out/tornillos.json
         + inventario de agujeros medido (coordenadas de ensamble, mm).
"""
import json, os

OUT = r"C:\Learning kids\robot\auditoria"
O = os.path.join(OUT, "out")

def load(n):
    with open(os.path.join(O, n), encoding="utf-8") as fh:
        return json.load(fh)

import trimesh
import numpy as np

def asm_bbox(name):
    try:
        m = trimesh.load(os.path.join(O, "asm", name + ".stl"), force="mesh")
    except Exception:
        return None
    b = m.bounds
    return {"min": [round(float(v),2) for v in b[0]], "max": [round(float(v),2) for v in b[1]],
            "dim": [round(float(v),2) for v in (b[1]-b[0])]}

stl = load("printability.json")           # ya incluye area, masa, apoyo, voladizos, espesores
bas = load("stl_basico.json")
asm = load("assembly_geom.json")
inter = load("interferencias.json")
torn = load("tornillos.json")
step = {p: v[0] for p, v in load("step_cilindros.json").items() if isinstance(v, list) and v}

META = {
    "proyecto": "Robot educativo Learning Kids - auditoria DFAM",
    "fecha": "2026-11-30",
    "fuentes": [
        "imprimibles/*.stl  (orientacion de impresion, z=0 en la cama)",
        "imprimibles/*.step (geometria exacta, B-Rep)",
        "Piezas_imprimibles.FCStd grupo Montaje (coordenadas de ensamble)",
        "Armado_Robot_v3_esqueleto.FCStd (placas acrilicas, componentes reales)",
        "robot/manuales/obsidian-docs/Guia de ensamble y distribucion.md (3.4-3.6, Ajustes de impresion)"
    ],
    "parametros": {
        "impresora": "FDM boquilla 0,4 mm / capa 0,2 mm / PLA",
        "referencia_M3_pasante": "3,2-3,4",
        "referencia_M3_cabeza": "6,0-6,2 x >=1,8 profundidad",
        "referencia_tuerca_M3": "5,6 x 5,6 x >=2,6",
        "prensa_PLA": "interferencia 0,10-0,20 con chaffan >=0,5x45",
        "deslizante": "0,25-0,35 por lado",
        "pared_min": "0,8 (0,6 aceptable no estructural)",
        "voladizo": "<=45 grados respecto a la vertical; puente fiable 10-15 mm",
        "detalle_min": "0,4 mm",
        "densidad_PLA": 1.24,
        "metodo_masa": "V_imp = min(V, A*0,12cm) + 0,15*(V - min(V,A*0,12cm)); m = 1,24*V_imp  (3 paredes=1,2 mm, 15% relleno)"
    }
}

# ---------------------------------------------------------------- agujeros
# Coordenadas de ENSAMBLE. eje: X/Y/Z. centro = punto medio del eje del agujero.
AG = {
"cabeza_delantera": [
 dict(id="A1", desc="4 taladros union de mitades (roscado M3)", tipo="agujero ciego",
      d=2.80, prof=5.10, eje="Y", rango="y -5,10..0", centros=[[50.91,146.89],[-50.91,146.89],[50.91,248.71],[-50.91,248.71]],
      radio_desde_eje_cabeza=72.0, veredicto="APRETADO",
      nota="Ø2,80 para M3 autotroscante: agarre 0,10 por lado (insuficiente); si el tornillo es pasante necesita Ø3,30."),
 dict(id="A2", desc="2 pines de alineacion (macizos, no agujero)", tipo="boss/pin",
      d=4.00, prof=4.00, eje="Y", rango="y 0..+4", centros=[[50.91,146.89],[-50.91,248.71]],
      veredicto="REDISEÑAR",
      nota="Coaxiales con los 2 taladros M3 y con los Ø3,40 de la mitad trasera: 0,30 mm por lado de interferencia y bloquean el tornillo."),
 dict(id="A3", desc="2 orejetas de fijacion cabeza-cuerpo (M3 pasante)", tipo="agujero pasante",
      d=3.40, prof=3.00, eje="Z", rango="z 132..135", centros=[[25.98,-15],[-25.98,-15]],
      veredicto="CORRECTO", nota="Ø3,40 pasante en orejeta de 10x9x3 mm."),
 dict(id="A4", desc="3 taladros M3 de la cara (brida interior r=58)", tipo="agujero pasante",
      d=2.80, prof=5.00, eje="Y", rango="y -35,5..-30,5", centros=[[0,139.8],[50.23,226.8],[-50.23,226.8]],
      veredicto="APRETADO",
      nota="Ø2,80 para M3: rosca pobre. Debe ser Ø3,30 si el tornillo pasa, o Ø2,50 si es autotroscante."),
 dict(id="A5", desc="Alojamiento de la cara (frente)", tipo="agujero/rebaje",
      d=121.55, prof=4.50, eje="Y", rango="y -40..-35,5", centros=[[0,-37.8,197.8]],
      veredicto="APRETADO",
      nota="El labio interior (esfera R72,5) da Ø121,0-121,6: la cara de Ø121,55 entra con 0,31 mm de interferencia radial en una banda de 0,5 mm."),
 dict(id="A6", desc="Brida interior de la cara (anillo)", tipo="anillo",
      d=112.40, prof=5.00, eje="Y", rango="y -35,5..-30,5", centros=[[0,-33,197.8]],
      veredicto="CORRECTO", nota="Anillo r 56,2..60,5 x 5 mm; aloja los 3 M3 de la cara."),
],
"cabeza_trasera": [
 dict(id="B1", desc="4 taladros union de mitades (avellanados)", tipo="agujero pasante + avellanado",
      d=3.40, prof=3.90, eje="Y", rango="y 0..3,9; avellanado y 3,9..5,1", centros=[[50.91,146.89],[-50.91,146.89],[50.91,248.71],[-50.91,248.71]],
      veredicto="HOLGADO",
      nota="Ø3,40 correcto. Avellanado solo 1,2 mm de profundidad (cabeza M3 = 1,65): la cabeza sobresale 0,45 mm."),
 dict(id="B2", desc="2 taladros de las orejas", tipo="agujero pasante en pared",
      d=10.00, prof=3.00, eje="X", rango="|x| 72,0..75,0", centros=[[72,8,197.8],[-72,8,197.8]],
      veredicto="CORRECTO", nota="Ø10 pasante en pared de 2,5 mm: profundidad real 3,0; el vastago de la oreja (5,0) sobresale 2,0 hacia el interior."),
 dict(id="B3", desc="Orejeta de fijacion cabeza-cuerpo", tipo="agujero pasante",
      d=3.40, prof=3.00, eje="Z", rango="z 132..135", centros=[[0,30]],
      veredicto="CORRECTO", nota="Alineada con la torre a 0,3 mm del centro de la torre (0,00 en las otras 2)."),
 dict(id="B4", desc="Brida de union (anillo)", tipo="anillo",
      d=138.00, prof=5.00, eje="Y", rango="y 0..5", centros=[[0,2.5,197.8]],
      veredicto="CORRECTO", nota="Anillo r 69..75 x 5 mm; coincide con la delantera."),
],
"cara_pantalla": [
 dict(id="C1", desc="Ventana de la pantalla", tipo="ventana", dim="76,0 x 51,2", d=None, prof=5.0, eje="Y",
      rango="y -40,5..-35,5", centros=[[0,-38,197.8]], veredicto="CORRECTO",
      nota="76,0 x 51,2 medidos (declarado 76 x 51,5). Borde vivo: hay que lijar (lo dice la guia)."),
 dict(id="C2", desc="3 taladros M3 a la brida de la cabeza", tipo="agujero pasante",
      d=3.40, prof=5.00, eje="Y", rango="y -40,5..-35,5", centros=[[0,139.8],[50.23,226.8],[-50.23,226.8]],
      veredicto="CORRECTO", nota="Ø3,40 pasante; alinean exacto con los Ø2,80 de la cabeza (r=58, 30/150/270 grados)."),
],
"cuerpo": [
 dict(id="D1", desc="4 torres de fijacion a la placa acrilica", tipo="agujero pasante en torre",
      d=3.20, prof=8.40, eje="Z", rango="z 78,75..87,15", centros=[[45.25,45.25],[-45.25,45.25],[45.25,-45.25],[-45.25,-45.25]],
      veredicto="CORRECTO", nota="Ø3,20 pasante en torre Ø10 x 9,25. Posicion coincide con la guia (+-45,3)."),
 dict(id="D2", desc="Rejilla frontal", tipo="21 agujeros pasantes",
      d=4.00, prof=3.00, eje="Y", rango="y -69,5..-66,5", centros="patron 5 columnas x 5 filas, x -20..20, z 84..124",
      veredicto="CORRECTO", nota="Ø4,0 en pared de 3,0 mm."),
 dict(id="D3", desc="Alojamiento del escudo LED", tipo="agujero pasante + tubo interior",
      d=14.00, prof=7.60, eje="Y", rango="y -63,6..-56,0", centros=[[35,-60,100]],
      veredicto="APRETADO", nota="Ø14,00 en Ø14,00 = 0,00 de holgura; el escudo queda a ras (0,15 mm fuera). Para pegar conviene Ø14,20."),
 dict(id="D4", desc="Cuello / boca de la cabeza", tipo="agujero pasante en placa superior",
      d=72.00, prof=6.00, eje="Z", rango="z 126..132", centros=[[0,0,129]],
      veredicto="APRETADO", nota="La esfera de la cabeza (R75 centrada en z=197,8) da Ø71,8 en z=132: 0,10 mm por lado. Asiento en filo, sin plano de apoyo."),
 dict(id="D5", desc="3 torres roscadas de la cabeza", tipo="boss macizo (sin agujero)",
      d=11.00, prof=6.00, eje="Z", rango="z 126..132", centros=[[0,29.7],[25.98,-15],[-25.98,-15]],
      veredicto="INSERVIBLE", nota="Torres macizas: el Ø2,80 existe solo como cara plana de profundidad 0 en z=132. Los M3 no tienen donde roscar."),
 dict(id="D6", desc="Escotilla USB", tipo="ventana", dim="15,0 x 9,0", d=None, prof=4.4, eje="Y",
      rango="x -53,5..-38,5 / z 96..105", centros=[[-46,-52,100.5]], veredicto="CORRECTO",
      nota="15 x 9 a traves de la pared frontal izquierda."),
 dict(id="D7", desc="Tapa trasera del compartimento del driver", tipo="rebaje",
      dim="32,4 x 47,3", d=None, prof=1.5, eje="Y", rango="y 64,5..66,0", centros=[[0,65.2,102.4]],
      veredicto="OBSERVACION", nota="Pared de 1,5 mm en la espalda plana; no es desmontable (esta fusionada al cuerpo)."),
],
"cuerpo_alto": [
 dict(id="E1", desc="Variante alta del cuerpo (+25 mm)", tipo="variante", dim="139 x 135,5 x 78,5",
      d=None, prof=None, eje="Z", rango="z 78,75..157,25", centros=[[0,0,118]],
      veredicto="VARIANTE", nota="Mismas 4 torres Ø3,2, mismas 3 torres macizas, mismo Ø72, misma rejilla y mismo Ø14; solo crece 25 mm."),
],
"escudo_led": [
 dict(id="F1", desc="Disco del escudo", tipo="disco", d=14.00, prof=2.00, eje="Y",
      rango="y -61..-59", centros=[[35,-60,100]], veredicto="CORRECTO", nota="Ø14,00 x 2,00 (nominal Ø14 x 2)."),
],
"falda_inferior": [
 dict(id="G1", desc="Ventana frontal (sensor)", tipo="hueco angular", dim="39,0 grados", d=None, prof=29.95, eje="Z",
      rango="ang -109,5..-70,5", centros=[[0,0,61.3]], veredicto="CORRECTO", nota="Deja libre el soporte del HC-SR04."),
 dict(id="G2", desc="2 ventanas de rueda", tipo="hueco angular", dim="67,0 grados c/u", d=None, prof=29.95, eje="Z",
      rango="ang -33,5..33,5 y 146,5..213,5", centros=[[0,0,61.3]], veredicto="CORRECTO", nota=""),
 dict(id="G3", desc="Ventana trasera (panel)", tipo="hueco angular", dim="54,2 grados", d=None, prof=29.95, eje="Z",
      rango="ang 62,9..117,1", centros=[[0,0,61.3]], veredicto="CORRECTO", nota=""),
 dict(id="G4", desc="Altura de la falda", tipo="cota", dim="29,95", d=None, prof=29.95, eje="Z",
      rango="z 46,30..76,25", centros=[[0,0,61.3]], veredicto="APRETADO", nota="Hueco real entre placas 30,00 (46,25..76,25): 0,05 mm totales."),
],
"oreja": [
 dict(id="H1", desc="Vastago", tipo="boss", d=9.00, prof=5.00, eje="X", rango="|x| 69,6..74,6",
      centros=[[69.6,8,197.8]], veredicto="CORREGIR", nota="Declarado Ø9 x 7; medido Ø9,00 x 5,00 (2 mm corto)."),
 dict(id="H2", desc="Disco", tipo="disco", d=36.00, prof=6.00, eje="X", rango="|x| 74,6..80,6",
      centros=[[77.6,8,197.8]], veredicto="CORREGIR", nota="Cara plana contra esfera Ø150: luz de 1,8 mm en el borde del disco."),
],
"panel_trasero": [
 dict(id="I1", desc="Calado del interruptor KCD1", tipo="ventana rectangular", dim="19,50 x 13,50", d=None, prof=3.0,
      eje="Y", rango="x -25,75..-6,25 / z 56,25..69,75", centros=[[-16,-1,63]], veredicto="INSERVIBLE",
      nota="El KCD1 real mide 18,71 (ancho del bisel) x 15,20: el calado es 0,79 mm mas ancho que el bisel (se cuela) y 1,70 mm mas bajo."),
 dict(id="I2", desc="Portafusible de panel", tipo="agujero pasante", d=12.00, prof=3.26, eje="Y",
      rango="y 69,74..73,0", centros=[[0,71.4,63]], veredicto="APRETADO",
      nota="Ø12,00 justo; un portafusible de panel (rosca M12x0,75) necesita 12,2-12,5."),
 dict(id="I3", desc="Jack de carga", tipo="agujero pasante oblicuo", d=8.00, prof=5.20, eje="Y (14,3 grados)",
      rango="y 66,44..71,64", centros=[[18,69,63]], veredicto="INSERVIBLE",
      nota="Taladrado paralelo a Y sobre una pared curva R73: entra a 14,3 grados. La tuerca del jack no asienta."),
 dict(id="I4", desc="2 tornillos M3 a la placa inferior", tipo="agujero pasante", d=3.20, prof=4.90, eje="Z",
      rango="z 46,2..51,1", centros=[[15,67],[ -15,67]], veredicto="CORRECTO", nota="Ø3,20 en el estante inferior de 4 mm."),
 dict(id="I5", desc="Bolsa interior no documentada", tipo="rebaje interior", dim="12,0 x 6,0", d=None, prof=2.0,
      eje="Y", rango="x -6..6 / z 49,5..55,5", centros=[[0,71,52.5]], veredicto="OBSERVACION",
      nota="Deja la pared en 1,0 mm y no atraviesa: no sirve como paso de cable."),
],
"soporte_sensor": [
 dict(id="J1", desc="4 taladros del HC-SR04", tipo="agujero pasante", d=2.00, prof=2.00, eje="Y",
      rango="y -74,6..-72,6", centros=[[21.05,54.8],[21.05,72.3],[-21.05,54.8],[-21.05,72.3]],
      veredicto="HOLGADO", nota="Ø2,00 para tornillo M1,6 (referencia Ø1,6-1,7). Paso 42,1 x 17,5."),
 dict(id="J2", desc="2 tornillos M3 a la placa inferior", tipo="agujero pasante", d=3.20, prof=3.00, eje="Z",
      rango="z 46,2..49,2", centros=[[15,-60],[-15,-60]], veredicto="CORRECTO", nota=""),
 dict(id="J3", desc="Hueco del conector de 4 pines", tipo="muesca abierta", dim="16,0 x 5,0", d=None, prof=2.0,
      eje="Y", rango="x -8..8 / z 70..75 (abierta arriba)", centros=[[0,73.6,72.5]], veredicto="CORREGIR",
      nota="Declarado 16 x 8; medido 16,0 x 5,0 (abierto al borde superior)."),
],
}

# ---------------------------------------------------------------- acoples
ACOPLES = [
 dict(id="1", nombre="Oreja (vastago) vs taladro de la cabeza",
      pieza_a="oreja", pieza_b="cabeza_delantera/trasera",
      medida_a="vastago Ø9,00 x 5,00", medida_b="taladro Ø10,00 x 3,00 (pasante en pared 2,5)",
      holgura_radial=0.50, interferencia_mm3=61.3, veredicto="CORREGIR",
      detalle="Holgura 0,50/lado (buena para silicona, floja para encaje). El vastago de 5,0 sobresale 2,0 mm al interior de la cabeza y no llega a los 7 declarados. El disco plano Ø36 no sigue la esfera: luz de 1,8 mm en el borde (contacto solo en Ø7 central) y 0,4 mm de mordida en el centro (40 mm3)."),
 dict(id="2", nombre="Cara de pantalla vs alojamiento de la cabeza",
      pieza_a="cara_pantalla", pieza_b="cabeza_delantera",
      medida_a="Ø121,55 x 5,00", medida_b="alojamiento Ø121,0-121,6 x 4,50 + bisel visible 2,94 mm",
      holgura_radial=-0.31, interferencia_mm3=31.84, veredicto="CORREGIR",
      detalle="Interferencia de 0,31 mm en el labio delantero (banda de 0,5 mm). La cara sobresale 0,50 mm del bisel (5,00 vs 4,50 de profundidad). Los 3 Ø3,40 alinean exacto con los Ø2,80 de la brida (r=58)."),
 dict(id="3", nombre="Cabeza delantera vs trasera (plano y=0)",
      pieza_a="cabeza_delantera", pieza_b="cabeza_trasera",
      medida_a="brida anillo r69..75 x 5; 4 Ø2,80; 2 pines Ø4,00 x 4", medida_b="brida anillo r69..75 x 5; 4 Ø3,40 + avellanado 1,2",
      holgura_radial=-0.30, interferencia_mm3=27.70, veredicto="REDISEÑAR",
      detalle="Las bridas coinciden (Ø150/Ø138, 5 mm). Los 4 M3 coinciden exacto. PERO los 2 pines Ø4,00 son coaxiales con 2 de los Ø3,40 y con los tornillos: 0,30 mm/lado de interferencia (27,7 mm3) y el tornillo no puede pasar. Ademas el avellanado de 1,2 mm es menor que la cabeza (1,65)."),
 dict(id="4", nombre="Cabeza vs cuello Ø72 del cuerpo",
      pieza_a="cabeza (esfera R75, centro z=197,8)", pieza_b="cuerpo (boca Ø72 en placa z 126..132)",
      medida_a="Ø71,8 en z=132", medida_b="Ø72,00", holgura_radial=0.10, interferencia_mm3=0.0,
      veredicto="APRETADO",
      detalle="Apoya con contacto nulo en z=132 sobre 3 torres Ø11 (asiento real: 3 parches de ~90 mm2) y en el filo del Ø72 (0,10 mm/lado). No hay plano de apoyo anular. Los 3 taladros de la cabeza coinciden con las torres (una a 0,3 mm) pero las torres NO tienen rosca."),
 dict(id="5", nombre="Cuerpo vs placa acrilica superior",
      pieza_a="cuerpo (4 torres Ø3,2)", pieza_b="placa Ø140 x 2,45 (z 76,25..78,70)",
      medida_a="Ø3,20 a (±45,25,±45,25), 8,4 mm de torre", medida_b="placa maciza sin taladros",
      holgura_radial=None, interferencia_mm3=0.0, veredicto="CORRECTO",
      detalle="Los 4 taladros existen a ±45,25 (guia: ±45,3): OK. La placa hay que taladrarla (la guia lo indica). M3x12 sobra 1,15 mm por dentro de la torre."),
 dict(id="6", nombre="Falda inferior vs placas",
      pieza_a="falda (2,5 mm de pared, R70..72,5)", pieza_b="placas: hueco 30,00 (46,25..76,25), Ø140",
      medida_a="altura 29,95; interior Ø140,0", medida_b="30,00; borde Ø140,0",
      holgura_radial=0.0, interferencia_mm3=0.0, veredicto="CORREGIR",
      detalle="Altura 29,95 vs 30,00 = 0,05 mm totales (deberia ser 29,70-29,80). Interior Ø140,0 vs placa Ø140,0 = 0,00: los 4 esquineros no entran sin forzar. Exterior Ø145 = escalon de 3,0 mm respecto al cuerpo Ø139."),
 dict(id="7", nombre="Panel trasero vs KCD1 / fusible / jack",
      pieza_a="panel (pared 3,0; R70..73)", pieza_b="KCD1 18,71x15,20 / portafusible Ø12 / jack Ø8",
      medida_a="calado 19,50x13,50; Ø12,00; Ø8,00 oblicuo 14,3 grados", medida_b="bisel 18,71x15,20; rosca Ø12,2-12,5; Ø8,2-8,4",
      holgura_radial=None, interferencia_mm3=None, veredicto="REDISEÑAR",
      detalle="KCD1: el calado es 0,79 mm mas ancho que el bisel (se cuela) y 1,70 mm mas bajo (el cuerpo no entra). Fusible: 0,2-0,5 mm corto. Jack: taladrado oblicuo, la tuerca no asienta."),
 dict(id="8", nombre="Escudo LED vs hueco Ø14",
      pieza_a="escudo Ø14,00 x 2,00", pieza_b="cuerpo Ø14,00 x 7,60",
      holgura_radial=0.0, interferencia_mm3=0.01, veredicto="APRETADO",
      detalle="Encaje de 0,00 mm: queda a ras (0,15 mm fuera). Para pegar conviene Ø14,20 (+0,10/lado)."),
 dict(id="9", nombre="Soporte del sensor vs HC-SR04 real",
      pieza_a="soporte: 4 Ø2,00 a paso 42,1 x 17,5", pieza_b="HC-SR04 STEP: 4 Ø1,60 a paso 42,2 x 17,5",
      holgura_radial=0.20, interferencia_mm3=0.0, veredicto="CORRECTO",
      detalle="El paso real del modulo es 42,2 x 17,5 (NO 40 x 15). El soporte lo reproduce (desvio <=0,2 mm). Los Ø2,00 son 0,4 mm holgados para M1,6. Muesca 16,0 x 5,0 (declarada 16x8), abierta al borde superior."),
 dict(id="10", nombre="Cuerpo vs cuerpo_alto (variantes)",
      pieza_a="cuerpo 139 x 135,5 x 53,5 (125,0 cm3)", pieza_b="cuerpo_alto 139 x 135,5 x 78,5 (155,6 cm3)",
      holgura_radial=None, interferencia_mm3=None, veredicto="VARIANTE",
      detalle="Misma planta y mismas interfaces (4 torres Ø3,2, boca Ø72, 3 torres macizas, 21 huecos Ø4, Ø14 del escudo, escotilla 15x9). cuerpo_alto sube la cabeza 25 mm (altura total 298 vs 273)."),
 dict(id="11", nombre="Cara vs pantalla TFT y cuerpo",
      pieza_a="cara Ø121,6 x 5 (ventana 76x51,2)", pieza_b="TFT 94,8 x 59,2 x 5,6; cuerpo Ø139",
      holgura_radial=None, interferencia_mm3=0.0, veredicto="CORRECTO",
      detalle="El TFT (94,8 x 59,2) queda 1,5 mm detras de la cara (cinta) y cabe en la cavidad (Ø128 en y=-34). La cara no toca el cuerpo."),
]

PROBLEMAS = [
 dict(p=1, pieza="cuerpo", sev="CRITICO", medida="3 torres Ø11 x 6 mm macizas (Ø2,80 solo como cara plana de profundidad 0 en z=132)",
      falla="Los 3 M3x10 de la cabeza no tienen rosca: la cabeza queda solo apoyada.",
      correccion="Taladrar Ø2,50 x 5,5 mm en el eje de cada torre (autotroscante M3) o Ø3,30 pasante + tuerca. Centros (0;29,7), (+-25,98;-15)."),
 dict(p=2, pieza="cabeza_delantera/as", sev="CRITICO", medida="2 pines Ø4,00 x 4,00 coaxiales con 2 de los Ø3,40 y con los M3",
      falla="0,30 mm/lado de interferencia (27,7 mm3) y el tornillo no puede pasar por el pin.",
      correccion="Mover los pines a una posicion propia (p.ej. r=60, a 0/180 grados) y dejarlos Ø3,80 en alojamiento Ø4,20; o eliminarlos y confiar en los 4 M3."),
 dict(p=3, pieza="cabeza_delantera", sev="CRITICO", medida="4 taladros M3 de union Ø2,80 ciegos 5,1 mm; tornillo M3x12 declarado",
      falla="Ø2,80 deja 0,10 mm de agarre (rosca insuficiente) y el M3x12 llega 1,8-2,3 mm mas alla del fondo (revienta la union).",
      correccion="Ø2,50 x 6,0 para autotroscante + M3x8; o Ø3,30 pasante + tuerca M3 (5,6x5,6x2,6)."),
 dict(p=4, pieza="cara_pantalla / cabeza_delantera", sev="ALTO", medida="cara Ø121,55 en alojamiento Ø121,0-121,6",
      falla="0,31 mm de interferencia radial en el labio; la cara sobresale 0,50 mm (5,00 vs 4,50).",
      correccion="Cara Ø121,20 (o alojamiento Ø122,0) y profundidad del alojamiento 5,20 mm para que quede a ras."),
 dict(p=5, pieza="panel_trasero", sev="ALTO", medida="calado KCD1 19,50 x 13,50",
      falla="El bisel real mide 18,71 x 15,20: 0,79 mm mas ancho que el bisel (el interruptor se cuela) y el cuerpo no entra en 13,50.",
      correccion="Calado 18,00 x 13,20 (cuerpo ~17,8x13,0 + 0,2) y comprobar contra el interruptor comprado."),
 dict(p=6, pieza="panel_trasero", sev="ALTO", medida="jack Ø8,00 taladrado paralelo a Y sobre pared curva R73",
      falla="Entra a 14,3 grados (agujero eliptico 8x8,3, 5,2 mm de recorrido); la tuerca del jack no asienta y la pared es de 3 mm.",
      correccion="Taladrar radial (normal a la superficie) y Ø8,30; añadir un refuerzo interior de 3 mm alrededor del agujero."),
 dict(p=7, pieza="oreja", sev="MEDIO", medida="disco Ø36 plano contra esfera Ø150; vastago Ø9 x 5,0 (declarado 7)",
      falla="Luz de 1,8 mm en el borde del disco (contacto solo Ø7 central) y 40 mm3 de mordida en el centro; el vastago no llega a 7 mm.",
      correccion="Cara interior esferica R75 (o chaffan 45 grados desde Ø20) y vastago a Ø9 x 7,0."),
 dict(p=8, pieza="cabeza_delantera/as", sev="MEDIO", medida="avellanado de los 4 M3: 1,2 mm",
      falla="La cabeza de M3 mide 1,65 mm: sobresale 0,45 mm y no asienta.",
      correccion="Avellanado 2,0 mm (Ø6,4) en la mitad trasera."),
 dict(p=9, pieza="falda_inferior", sev="MEDIO", medida="altura 29,95 vs hueco 30,00; interior Ø140,0 vs placa Ø140,0",
      falla="0,05 mm totales de altura y 0,00 de holgura radial: hay que forzar los 4 esquineros (riesgo de grieta en 2,5 mm de pared).",
      correccion="Altura 29,70 e interior Ø140,6; chaffan de entrada 0,5x45 grados."),
 dict(p=10, pieza="cabeza_trasera", sev="MEDIO", medida="voladizo interior de cupula 9.760 mm2 (Ø102)",
      falla="La guia dice 'sin soportes', pero la cara interior de la cupula supera 45 grados en Ø102: pandeo y pellejos.",
      correccion="Imprimir con soportes de arbol en el interior, o añadir 4-6 costillas radiales de 1,2 mm hasta la cupula."),
 dict(p=11, pieza="cuerpo", sev="MEDIO", medida="techo de la placa superior: anillo r36..66,5 (30,5 mm) sin apoyo",
      falla="Puente anular de 30,5 mm (limite fiable 10-15): pandeo de 0,5-1,5 mm que se ve en la union con la cabeza.",
      correccion="Chaffan 45 grados de 4 mm en la cara inferior del anillo (junto a la boca Ø72) y/o 3-4 costillas; o soportes."),
 dict(p=12, pieza="cabeza_delantera", sev="MEDIO", medida="voladizo del bisel/rebaje interior 4.033 mm2 (z 39,5..44,5)",
      falla="El estante interior (r56..60) mira hacia abajo con cono de 16,7 grados: necesita soporte (la guia ya lo dice).",
      correccion="Mantener soportes bajo el anillo interior; valorar chaffan 45 grados en el borde del estante."),
 dict(p=13, pieza="cuerpo", sev="BAJO", medida="escudo Ø14,00 en Ø14,00",
      falla="0,00 de holgura: no entra sin lijar.",
      correccion="Ø14,20 (+0,10/lado) o chaffan de 0,5 en el canto del escudo."),
 dict(p=14, pieza="panel_trasero", sev="BAJO", medida="portafusible Ø12,00",
      falla="0,2-0,5 mm corto para una rosca M12x0,75.",
      correccion="Ø12,30."),
 dict(p=15, pieza="soporte_sensor", sev="BAJO", medida="hueco del conector 16,0 x 5,0 (declarado 16x8); taladros Ø2,00",
      falla="El hueco es 3 mm mas bajo de lo declarado (aunque abierto arriba) y los Ø2,00 quedan flojos para M1,6.",
      correccion="Hueco 16 x 8 (z 67..75); taladros Ø1,80."),
 dict(p=16, pieza="falda_inferior (archivos)", sev="ALTO", medida="falda_inferior.stl: 3 cuerpos (dos esquineros fusionados); falda_inferior.step: 8 piezas (duplicados)",
      falla="El STL imprime 2 esquineros pegados por una arista (hay que cortarlos) y el STEP contiene 7 objetos con el juego completo duplicado.",
      correccion="Separar en el layout 3-5 mm y limpiar el STEP dejando 4 solidos."),
 dict(p=17, pieza="cabeza_trasera (montaje)", sev="MEDIO", medida="Oreja_i colocada al reves en Piezas_imprimibles.FCStd",
      falla="El disco queda dentro de la cabeza: 2.416 mm3 de interferencia con la mitad trasera.",
      correccion="Girar 180 grados la oreja izquierda en el montaje (el STL de la pieza es correcto)."),
]

piezas = {}
for p in ["cabeza_delantera","cabeza_trasera","cara_pantalla","cuerpo","cuerpo_alto",
          "escudo_led","falda_inferior","oreja","panel_trasero","soporte_sensor"]:
    b = bas[p]; pr = stl[p]
    piezas[p] = {
        "archivo_stl": p + ".stl",
        "archivo_step": p + ".step",
        "bbox_stl_impresion": b["bbox_dim"],
        "bbox_stl_min": b["bbox_min"],
        "bbox_ensamble": ({"min": [-69.49, -69.5, 78.75], "max": [69.5, 66.0, 157.25],
                           "dim": [138.99, 135.5, 78.5]}
                          if p == "cuerpo_alto" else
                          asm_bbox({"cabeza_delantera":"Cabeza_frente","cabeza_trasera":"Cabeza_atras",
                                    "cara_pantalla":"Cara","cuerpo":"Cuerpo",
                                    "escudo_led":"Escudo","falda_inferior":"Falda","oreja":"Oreja_d",
                                    "panel_trasero":"Panel","soporte_sensor":"Soporte_sensor"}[p])),
        "bbox_step_bruto": {"dim": step[p]["bbox_dim"] if p in step else None,
                            "nota": "BoundBox de FreeCAD inflado por caras curvas; usar bbox_stl_impresion/bbox_ensamble"},
        "triangulos": b["triangulos"],
        "vertices": b["vertices"],
        "volumen_cm3": b["volumen_cm3"],
        "area_cm2": pr.get("area_cm2"),
        "agua_watertight": b["watertight"],
        "winding_consistente": b["winding_consistent"],
        "euler": b["euler"],
        "cuerpos_sueltos": b["n_cuerpos"],
        "aristas_no_manifold": b.get("aristas_no_manifold"),
        "aristas_borde_abierto": b.get("aristas_borde_abierto"),
        "caras_degeneradas": b.get("caras_area_cero"),
        "caras_duplicadas": b.get("caras_duplicadas"),
        "masa_g_3paredes_15pct": pr.get("masa_g_shell15"),
        "apoyo_cama_mm2": pr.get("area_apoyo_mm2"),
        "necesita_brim": p in ("cabeza_delantera","cuerpo","cuerpo_alto","falda_inferior","panel_trasero"),
        "brim_nota": {
            "cabeza_delantera": "SÍ 8 mm: 1158 mm2 en un anillo de solo 2,94 mm de ancho",
            "cabeza_trasera": "no necesario: anillo de 6 mm y 2319 mm2",
            "cara_pantalla": "no: disco completo",
            "cuerpo": "SÍ 8 mm: 1441 mm2 en anillo de 3 mm",
            "cuerpo_alto": "SÍ 8 mm: idem cuerpo",
            "escudo_led": "opcional (pieza de 2 mm de alto)",
            "falda_inferior": "SÍ: 4 franjas de 6 mm, 390 mm2",
            "oreja": "no: disco Ø36",
            "panel_trasero": "SÍ: base estrecha 60 x 10 y 29,7 mm de alto",
            "soporte_sensor": "no: placa 50 x 22",
        }.get(p),
        "voladizo_mm2": pr.get("area_voladizo_mm2"),
        "voladizo_pct": pr.get("pct_area_voladizo"),
        "voladizo_por_z": pr.get("voladizo_por_z"),
        "espesor_mm": pr.get("espesor_mm"),
        "espesor_p1_xyz": pr.get("espesor_p1_xyz"),
        "pct_muestras_menor_0_8": pr.get("pct_menor_0_8"),
        "agujeros": [dict(h, r=(round(h["d"]/2,3) if isinstance(h.get("d"), (int,float)) else None))
                     for h in AG.get(p, [])],
    }

data = {"meta": META, "piezas": piezas, "acoples": ACOPLES,
        "interferencias_mm3": inter, "pruebas_tornillo": torn,
        "problemas_priorizados": PROBLEMAS,
        "totales": {
            "masa_juego_con_cuerpo_53mm_g": round(sum(stl[p]["masa_g_shell15"] for p in
                ["cabeza_delantera","cabeza_trasera","cara_pantalla","cuerpo","escudo_led",
                 "falda_inferior","panel_trasero","soporte_sensor"]) + 2*stl["oreja"]["masa_g_shell15"], 1),
            "masa_juego_con_cuerpo_alto_g": round(sum(stl[p]["masa_g_shell15"] for p in
                ["cabeza_delantera","cabeza_trasera","cara_pantalla","cuerpo_alto","escudo_led",
                 "falda_inferior","panel_trasero","soporte_sensor"]) + 2*stl["oreja"]["masa_g_shell15"], 1),
            "masa_cabeza_g": round(stl["cabeza_delantera"]["masa_g_shell15"]+stl["cabeza_trasera"]["masa_g_shell15"],1),
            "masa_cuerpo_53mm_g": stl["cuerpo"]["masa_g_shell15"],
            "masa_cuerpo_alto_g": stl["cuerpo_alto"]["masa_g_shell15"],
            "nota": "La guia estima 250-350 g; el modelo da 353 g con cuerpo de 53 mm y 385 g con cuerpo_alto (3 paredes, 15%)."
        }}

with open(os.path.join(OUT, "medidas.json"), "w", encoding="utf-8") as fh:
    json.dump(data, fh, indent=1, ensure_ascii=False)
print("OK medidas.json", len(json.dumps(data)), "bytes")
