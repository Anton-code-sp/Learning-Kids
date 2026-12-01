# Auditoría de bordes y traslapes — 2.ª pasada
**Robot educativo Learning Kids · 30/11/2026 · FDM 0,4 / capa 0,2 / PLA**

Alcance: las 10 piezas de `robot/mecanica/imprimibles/` (STEP + STL), tal como están hoy. No se ha modificado ningún archivo de `imprimibles/`.
Criterio de margen: **PELIGRO < 0,80 mm · JUSTO 0,80–1,20 mm · OK ≥ 1,20 mm**. El margen es el **espesor mínimo de material entre el borde del elemento y la superficie libre más cercana**, no la distancia entre centros.

Método (dos medidas independientes que se contrastan):
1. **Sobre la piel**: para cada cara del B-Rep, distancia mínima entre el contorno de cada agujero/ventana y los demás contornos de esa misma cara (FreeCAD `distToShape`, script 85b). Es el ligamento real en la superficie.
2. **Rayos interiores**: desde la pared del agujero, 32 direcciones en el plano perpendicular al eje, a 5 profundidades; si el punto de arranque está en aire el borde está **abierto** (margen 0); si está en material, distancia al primer corte (script 86).
El valor de la tabla es el **mínimo de los dos**.

---

## 1. Veredicto rápido

| Síntoma | ¿Real? | Dónde |
|---|---|---|
| «Las formas parecen traslaparse / no estar completamente unidas / se cortan» | **Sí, pero es de B-Rep, no del STL.** No hay sólidos solapados ni caras duplicadas. Hay **260 errores de arista con `BOPAlgo_InvalidCurveOnSurface`** y **79 caras con curvas inválidas** en 6 piezas, más **7 caras enterradas** en las uniones booleanas y los cortes reales de los avellanados, los 3 M3 de la cara y los alojamientos de oreja. El STL es watertight y tiene **0 caras coplanares solapadas**, así que la impresión no sale con superficies abiertas. | cabeza delantera/trasera, cuerpo, oreja, panel |
| «Los huecos de las esquinas quedan muy a la orilla» | **Sí.** 9 puntos de mecanizado por debajo de 0,80 mm, **cinco de ellos con margen 0,00** (los 4 avellanados + la oreja derecha) y **uno inexistente** (oreja izquierda). Los 4 avellanados de la cabeza son el caso más claro: un Ø6,8 sobre una brida de 6,0 mm. | cabeza trasera (avellanados), cabeza delantera (3 M3 de la cara), orejas |

**Los dos síntomas son ciertos, pero por motivos distintos de los que parecen:** no son piezas montadas una sobre otra; son costuras de B-Rep (que FreeCAD dibuja como cortes) y tres mecanizados que realmente rompen la pieza.

---

## 2. Síntoma 1 — «traslapes / cortes»

### 2.1 Integridad B-Rep

| Pieza | Válido | Sólidos | Conchas | Caras | BOP aristas | Caras con BOP | Caras enterradas | Duplicadas | Slivers |
|---|---|---|---|---|---|---|---|---|---|
| cabeza_delantera | sí | 1 | 1 | 82 | 15 | 6 | 0 | 0 | 2 |
| cabeza_trasera | sí | 1 | 1 | 55 | 40 | 13 | 2 | 0 | 0 |
| cara_pantalla | sí | 1 | 1 | 10 | 0 | 0 | 0 | 0 | 0 |
| cuerpo | sí | 1 | 1 | 81 | 94 | 26 | 3 | 0 | 0 |
| cuerpo_alto | sí | 1 | 1 | 81 | 94 | 26 | 3 | 0 | 0 |
| escudo_led | sí | 1 | 1 | 3 | 0 | 0 | 0 | 0 | 0 |
| falda_inferior | sí | 1 | 1 | 10 | 0 | 0 | 0 | 0 | 0 |
| oreja | sí | 1 | 1 | 11 | 5 | 2 | 1 | 0 | 0 |
| panel_trasero | sí | 1 | 1 | 38 | 12 | 6 | 1 | 0 | 0 |
| soporte_sensor | sí | 1 | 1 | 22 | 0 | 0 | 0 | 0 | 0 |

`isValid()` = **True** en las 10. Todas son 1 sólido y 1 concha: **no hay caras internas que definan un volumen hueco**. El test de «material a ambos lados» sí encuentra **7 caras enterradas** (2 en la trasera, 3 en el cuerpo, 1 en la oreja, 1 en el panel), pero son **repisas de 0,00–0,06 mm bajo una superficie tangente**, no tabiques: no hay caras duplicadas (0) y la malla es 1 cuerpo cerrado. Son las que producen el efecto «pared que se corta» en las uniones esfera/brida y toro/plano.

Las **79 caras con curvas inválidas** no están repartidas: se concentran exactamente en los agujeros cortados sobre superficies curvas (script 88b):

| Pieza | Caras con `BOPAlgo_InvalidCurveOnSurface` |
|---|---|
| cabeza_delantera | 3 esferas de la cúpula + 2 esferas y 1 cilindro de las orejetas cabeza-cuerpo |
| cabeza_trasera | **los 4 conos de avellanado**, 2 cilindros y 2 esferas de las orejas, el cilindro exterior de la brida y la orejeta trasera |
| cuerpo / cuerpo_alto | los 2 toros de la tapa, el cilindro frontal y **los 21 cilindros de la rejilla + el del escudo** |
| oreja | cilindro del vástago + esfera del asiento R75 |
| panel_trasero | cilindro exterior, KCD1, portafusible y jack |

Eso es lo que ve el usuario: FreeCAD tesela esas caras con pcurvas inválidas y aparecen **grietas y líneas de corte** alrededor de cada agujero de la rejilla y de cada avellanado, aunque el sólido sea «válido» para `isValid()`.

### 2.2 Malla (STL): limpia

| Comprobación | Resultado en las 10 piezas |
|---|---|
| Watertight / 1 cuerpo | sí (falda: 1 archivo, 4 cuerpos) |
| Triángulos degenerados (área < 1e-6) | **0** |
| Vértices duplicados | **0** |
| **Caras coplanares solapadas** (misma normal, plano < 0,01 mm, área común) | **0 pares, 0,00 mm²** |
| Aristas no-manifold | 0 |

**Conclusión del apartado:** el STL no tiene superficies traslapadas; el aspecto de «corte» viene del B-Rep (curvas inválidas + repisas enterradas + los cortes reales del punto 2.4). Si se laminan los STL actuales, no hay geometría abierta.

### 2.3 Grosor de pared (rayos interiores, 6.000 muestras/pieza)

| Pieza | p1 | p5 | Mediana | Lectura |
|---|---|---|---|---|
| cabeza_delantera | 0,63 | **2,48** | 2,51 | cúpula 2,5; el p1 es el entorno de los 3 M3 de la cara (ligamento 0,38 medido aparte) |
| cabeza_trasera | 1,20 | **2,48** | 2,50 | cúpula 2,5 |
| cara_pantalla | 4,50 | 4,50 | 4,50 | disco macizo |
| cuerpo | 1,50 | **1,66** | 3,00 | 3,0 nominal; 1,5 en el fondo del compartimento trasero |
| cuerpo_alto | 1,50 | 1,50 | 3,00 | idem |
| escudo_led | 2,00 | 2,00 | 2,00 | disco |
| falda_inferior | 1,48 | **2,13** | 2,15 | pared 2,15; 0,71 en el canto de los extremos |
| oreja | 0,41 | 2,18 | 7,33 | **filo de 0,21 en el borde del asiento R75** (real) |
| panel_trasero | 0,86 | **2,64** | 3,20 | pared 3,0; 2,26 mínima sobre el estante; 0,74 = ancho de un escalón |
| soporte_sensor | 2,00 | 2,00 | 3,00 | pletina 2,0 |

Los mínimos brutos de 0,04–0,06 en las cabezas son el **filo del recorte** de la cara (donde la normal es tangente a la pared), no una pared de 0,05. Los dos puntos finos **reales** son el canto del asiento de la oreja (0,21) y el canto de los extremos de la falda (0,71).

### 2.4 Cortes reales (no efecto de dibujo)

1. **4 avellanados Ø6,8×2,0 de `cabeza_trasera`** a r=72 sobre brida r 69..75 (6,0 mm): el cono llega a 75,4 por fuera y 68,6 por dentro → **0,4 mm fuera por cada lado**, y **8 de 32 direcciones radiales no tienen material a 0,06 mm** (arco de ~90°); el cono emerge por el OD y por el ID. Confirmado con secciones y con `contains`.
2. **3 M3 de la cara en `cabeza_delantera`** a r=58 sobre el alojamiento r=56,2: **0,38 mm** de brida (0,55 arriba). El taladro se funde visualmente con el borde del alojamiento.
3. **Alojamiento de oreja +X**: Ø10 × 3,0 con el borde superior **tangente a la cara interior** de la cúpula (z=13,0 en x=73) → 0,00; y **el alojamiento −X no existe** (pared maciza).

---

## 3. Síntoma 2 — margen al borde de cada elemento

n = número de elementos idénticos. La «medida actual» es la del STEP de hoy.

| Pieza | Elemento (n) | Medida actual | Margen medido | Veredicto | Corrección propuesta |
|---|---|---|---|---|---|
| cabeza_delantera | 4 M3 unión mitades (4) | Ø2,50 a r=72; brida 6,0 | 1,73 | OK | sin cambio |
| cabeza_trasera | 4 M3 unión mitades (4) | Ø3,40 a r=72; brida 6,0 | 1,30 | OK | sin cambio en el taladro |
| **cabeza_trasera** | **4 avellanados Ø6,8×2,0 (4)** | **cono 1,7→3,4 a r=72, z 3,9..5,1** | **0,00 (abierto 8/32)** | **PELIGRO** | **eliminar; ver §5.1** |
| cabeza_delantera | 2 contra-taladros Ø4,3×0,8 (2) | r=72, z 39,2..40 | 0,847 | JUSTO | Ø4,0×0,8 → 1,0; o §5.1 |
| cabeza_trasera | 2 alojamientos de pin Ø4,2×3,8 (2) | r=72, z 0..3,8 | 0,889 | JUSTO | Ø4,0 y r=71,5 → 1,4 |
| **cabeza_delantera** | **3 M3 de la cara (3)** | **Ø2,50 a r=58; borde del alojamiento r=56,2** | **0,38** | **PELIGRO** | **cara a Ø109,5 + tornillos a r=57,5 → 1,50** |
| cabeza_delantera | 2 M3 cabeza-cuerpo (2) | Ø3,4 en orejeta 10×9×3 | 2,55 | OK | sin cambio |
| cabeza_trasera | 1 M3 cabeza-cuerpo (1) | Ø3,4 en orejeta 10×9×3 | 2,30 | OK | sin cambio |
| cara_pantalla | 3 M3 a la brida (3) | Ø3,40 a r=58; disco Ø121,2 | 0,881 | JUSTO | tornillos a r=57,5 → 1,40 |
| cara_pantalla | Ventana pantalla 76×51,2 (1) | centrada en Ø121,2 | 10,95 | OK | sin cambio |
| **oreja** | **Vástago Ø9×7,1 en alojamiento Ø10×3,0 (+X) (1)** | **borde tangente + 4,1 de interferencia** | **0,00** | **PELIGRO** | **ver §5.2** |
| **oreja** | **Alojamiento Ø10 (−X) (1)** | **no existe** | **n/a** | **PELIGRO** | **mecanizar simétrico** |
| cuerpo | 4 M3 placa acrílica (4) | Ø3,20 en torre Ø10 | 3,40 | OK | sin cambio |
| cuerpo_alto | 4 M3 placa acrílica (4) | idem | 3,40 | OK | sin cambio |
| cuerpo | 3 M3 cabeza-cuerpo (3) | Ø2,50 en torre Ø11, r=32 | 4,25 | OK | sin cambio |
| cuerpo_alto | 3 M3 cabeza-cuerpo (3) | idem, z 73..78,1 | 4,25 | OK | sin cambio |
| cuerpo | Rejilla 21 Ø4 (21) | paso 9,0; pared 3,1 | 5,00 | OK | sin cambio |
| cuerpo_alto | Rejilla 21 Ø4 (21) | idem | 5,00 | OK | sin cambio |
| cuerpo | Escudo LED Ø14 (1) | pared 3,0 + tubo | 8,99 | OK | sin cambio |
| cuerpo | Escotilla USB 15×9 (1) | pared 4,4 | 17,25 | OK | bisel 0,5 en las paredes |
| panel_trasero | 2 M3 a placa inferior (2) | Ø3,20, estante 4,9 | 2,74 | OK | sin cambio |
| panel_trasero | Portafusible Ø12,3 (1) | eje Y, z=16,7 | **0,853** | JUSTO | separar 1,0–1,5 del KCD1 |
| panel_trasero | Jack Ø8,3 radial (1) | eje inclinado 14° | 7,34 | OK | sin cambio |
| panel_trasero | Calado KCD1 18×13,2 (1) | x −25..−7, z 10,1..23,3 | **0,853** | JUSTO | separar del fusible; 5,4 al canto |
| soporte_sensor | 4 Ø2 HC-SR04 (4) | z=8,5 / 26,0; pletina 2,0 | 1,70 | OK | opcional bajar a z=25,5 |
| soporte_sensor | 2 M3 a placa (2) | Ø3,20 | 5,40 | OK | sin cambio |
| soporte_sensor | Muesca conector 16×8 (1) | abierta arriba | 17,00 | OK | sin cambio |
| falda_inferior | Pared 4 esquinas (4) | 2,15 | 2,15 | OK | sin cambio |
| falda_inferior | Chaflán superior 1,0×45° (4) | canto restante 1,15 | 1,15 | JUSTO | chaflán 0,8 → canto 1,35 |
| escudo_led | Disco Ø13,8×2 en Ø14 | 0,10 de holgura/lado | n/a | OK | sin cambio |

**Recuento:** **9 elementos en PELIGRO**, **13 en JUSTO**, 85 en OK. (Por tipos: 4 filas en PELIGRO, 6 en JUSTO.)

### 3.1 Paredes finas que no son «margen de agujero»

| Pieza | Punto | Espesor | Veredicto | Corrección |
|---|---|---|---|---|
| oreja | canto del asiento esférico R75 contra el OD Ø36 | **0,21** | **PELIGRO** | radio 0,5 o rebaje de 0,3 en el canto; imprime mal y se astilla |
| falda | canto vertical de los extremos de cada esquina | 0,71 | JUSTO | redondear 0,3 |
| panel | escalón inferior exterior (ancho del escalón) | 0,74 | observación | no es pared; el escalón queda apoyado en el estante |
| cuerpo | fondo del compartimento trasero | 1,50 | OK | — |

---

## 4. Los 5 peores

1. **4 avellanados Ø6,8 de `cabeza_trasera` — margen 0,00.** No caben en la brida: 0,4 mm fuera por cada lado y ~90° del contorno sin material. El tornillo de unión no tiene asiento y la brida se abre al apretar. *Es el candidato principal al «se cortan».*
2. **Alojamiento de oreja izquierda (−X) inexistente.** A x=−73,5 el material es macizo de z=0 a 17,1; no hay Ø10. La oreja izquierda no se puede montar. *Es el «no está completamente unida».*
3. **Alojamiento de oreja derecha (+X): borde tangente a la pared interior (0,00) + vástago 7,1 en hueco 3,0 (4,1 de interferencia).** La oreja no asienta y la cúpula queda rasgada en una línea. El Ø10 además corta 2 mm la brida (queda 3 mm debajo).
4. **3 M3 de la cara en `cabeza_delantera` — 0,38 mm.** Solo 3 líneas de material entre el taladro y el alojamiento Ø112,4; al apretar el tornillo se lleva el labio. La cara (`cara_pantalla`) tiene el mismo problema por el otro lado: 0,88 mm al canto del disco.
5. **Puente fusible–KCD1 en `panel_trasero` — 0,853 mm.** El portafusible Ø12,3 y el calado de 18 mm dejan una columna de 0,85 mm; se rompe al roscar la tuerca del fusible o al pulsar el interruptor. Empata con el anterior.

---

## 5. Correcciones, por riesgo

### 5.1 Unión de las dos mitades de la cabeza (P0)

El problema de raíz: **la brida mide 6,0 mm y una cabeza M3 mide 6,0–6,2**. Ningún avellanado de M3 cabe, a ningún radio. Dos salidas:

- **A (mínima, recomendada):** ensanchar la brida **hacia dentro 3,0 mm en cada uno de los 4 tornillos** (lóbulo de 10 mm de ancho, r 66..75) en *ambas* mitades; llevar los 4 tornillos de **r=72 a r=71**; sustituir el avellanado Ø6,8 por **alojamiento cilíndrico Ø4,3×0,8** (cabeza avellanada M3 + arandela) o por **cabeza Allen Ø5,5 sin avellanar**. Márgenes resultantes: **1,85 mm al OD** y **2,85 mm al ID** con Ø4,3; **1,25/3,45** con Ø5,5. Los 2 contra-taladros de la delantera pasan a r=71 con Ø4,3 → **1,85**.
- **B (si se puede mover la unión):** 4 orejetas interiores de 12×10×3 a **r=62**, avellanado Ø6,2×1,8 y taladro Ø3,4 → **1,9 mm al canto interior y 3,1 al exterior**. Es la solución más robusta, pero cambia el punto de unión.

No vale reducir el avellanado a Ø5,2: a r=72 sigue tocando el OD (72+2,6=74,6, margen 0,4) y la cabeza M3 no entra. **Hay que añadir material o mover los tornillos.**

### 5.2 Orejas (P0)

- **Alojamiento +X:** taladrar **normal a la esfera** (eje inclinado ~23° hacia abajo) en vez de horizontal, y **fondo 4,5 mm**; añadir **boss interior Ø16×3,0** sobre la pared para que quede ≥2,0 mm de material detrás del fondo. **Vástago a Ø9×4,4** (hoy 7,1: 4,1 de interferencia). Si se mantiene horizontal, bajar el eje a z=7,0 y añadir el boss: el borde superior deja de ser tangente.
- **Alojamiento −X:** repetir la misma operación. Hoy no existe; sin ella la oreja izquierda no se monta.
- **Canto del asiento R75:** radio 0,5 (hoy 0,21 de filo). Se astilla al desmoldar y al apoyar.

### 5.3 Cara de pantalla (P1)

- **Cabeza:** alojamiento de la cara **Ø112,4 → Ø109,5** (r 56,2 → 54,75) y círculo de 3 tornillos **r=58 → 57,5** → margen **1,50** (hoy 0,38).
- **Cara:** con el mismo círculo r=57,5, el margen al canto del disco sube a **1,40** (hoy 0,88). Si la pantalla exige Ø112,4, hacer **3 lóbulos interiores de 4 mm** detrás de cada tornillo (margen 2,0) en vez de abrir todo.
- No reducir el taladro por debajo de Ø3,2: el M3 no pasa.

### 5.4 Panel trasero (P1)

- Separar **fusible y KCD1 1,0–1,5 mm**: fusible de x=0 a x=−2,0, o KCD1 de 18,0 a 17,0 de ancho. Con 1,5 mm el puente pasa de 0,85 a **2,35**. Mantener el KCD1 a ≥5,0 del canto (hoy 5,4).

### 5.5 Pines y contra-taladros (P2)

- Pines: **Ø4,2 → Ø4,0** y **r=72 → 71,5** → 1,4/1,4 (hoy 0,89). El pin Ø3,8 mantiene 0,1 de juego por lado.
- Contra-taladros Ø4,3: **Ø4,0** → 1,0 (hoy 0,847). Si se aplica 5.1, quedan en 1,85.

### 5.6 Falda (P2)

- Chaflán **1,0 → 0,8×45°**: canto 1,15 → **1,35**. El encaje no cambia (el exterior sigue en Ø145).

### 5.7 B-Rep (para que FreeCAD deje de «cortar»)

- No es necesario para imprimir, pero sí para editar el modelo: las **79 caras con pcurvas inválidas** vienen de taladrar con ejes **no normales** a superficies curvas (rejilla, escudo, oreja, avellanados). Rehacer esos cortes con el eje **normal a la superficie** (o con un `Part::Cut` sobre un sólido auxiliar y luego `refine`) elimina las grietas de visualización.
- Las **7 caras enterradas** (repisas de 0,00–0,06 mm) desaparecen con `Part Refine` / `removeSplitter` después de cada unión, o separando 0,05 mm las primitivas tangentes antes de unir.

---

## 6. Notas que han salido al medir

1. **`falda_inferior`: el STEP y el STL no son el mismo juego.** El STEP contiene **una** esquina de 43 mm (2.687,7 mm³); el STL contiene **4** piezas (2 de 43 mm, 2.687 mm³, y 2 de 36,8 mm, 2.243 mm³). El STEP no sirve para regenerar la falda completa. El STL sí (4 cuerpos, watertight).
2. **`escudo_led`** no tiene mecanizado: Ø13,80 en alojamiento Ø14,00 → 0,10/lado, correcto para pegar.
3. **`cara_pantalla`**: los 3 M3 son Ø3,4 y la cabeza los tiene Ø2,5 (autotroscante). El tornillo pasa por la cara y rosca en la cabeza: correcto, pero el margen de la cara (0,88) es el que manda.
4. **Los 4 M3 de unión de la delantera son Ø2,5** (roscados) y los de la trasera Ø3,4 (pasantes). Coherente con atornillar desde la trasera, pero el avellanado de la trasera es el que no cabe.
5. **La rejilla** tiene 5,0 mm entre agujeros y ≥5,25 a los cantos libres; la fila superior está a 2,0 de un rincón interior (no de un borde libre): no es un riesgo.
6. **La ventana USB** tiene 17,25 mm al canto inferior; su corte recto en pared curva deja las esquinas a inglete, pero el ligamento no está comprometido.
7. **`cuerpo` y `cuerpo_alto` comparten los 26 fallos de B-Rep** (misma construcción): corregir uno y regenerar el otro.

---

## 7. Reproducir

Scripts nuevos en `_auditoria/scripts/` (80+), sobre copias en `%TEMP%\opencode\fc2\`:

| Script | Qué hace |
|---|---|
| `80_dump_step.py` | válido, sólidos, conchas, caras, cilindros, planos |
| `81_integridad.py` | caras enterradas/duplicadas, slivers, BOP, inventario de agujeros |
| `82/82b/83_probe_*.py` | sondas de `isInside`, ejes reales y clasificador |
| `84_test_rayos.py` | validación del método de rayos sobre un agujero conocido (1,28 vs 1,30 teórico) |
| `85_wires.py`, `85b_wires_all.py` | distancias entre contornos de una misma cara |
| `86_bordes_rayos.py` | margen por rayos interiores (32 direcciones × 5 profundidades) |
| `87_stl_coplanar.py` | coplanares solapadas, degeneradas, vértices duplicados, pared |
| `88_costuras.py` | aristas tangentes/coplanares y BOP |
| `88b_localizar_bop.py` | caras concretas con curvas inválidas |
| `89_bordes_final.py` | consolida `bordes.json` |
| `90_cortes_png.py`, `91_cortes_verticales.py` | secciones PNG en `out/cortes/` |

Datos: `_auditoria/bordes.json` (tabla + paredes + integridad) y `_auditoria/out/*.json` (crudos). Secciones en `_auditoria/out/cortes/`.

```
"C:\Program Files\FreeCAD 1.1\bin\freecadcmd.exe" --safe-mode 81_integridad.py
python 86_bordes_rayos.py
python 89_bordes_final.py
```
