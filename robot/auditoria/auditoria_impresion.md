# Auditoría DFAM — piezas imprimibles del robot Learning Kids

**Fecha:** 2026-11-30 · **Ámbito:** `robot/mecanica/imprimibles/` (10 piezas, STEP + STL) · **Método:** medición real con FreeCAD 1.1 headless (B-Rep exacto) + `trimesh`/`manifold3d` (mallas, cortes, rayos, booleanos). **No se ha modificado ningún archivo original.**

> **Fuente de verdad de la intención:** `robot/manuales/obsidian-docs/Guía de ensamble y distribución.md` §3.4, §3.5, §3.6 y «Ajustes de impresión».
> **Referencias FDM usadas:** M3 pasante Ø3,2–3,4 · cabeza M3 Ø6,0–6,2 × ≥1,8 · tuerca 5,6×5,6×≥2,6 · prensa PLA 0,10–0,20/lado + chaflán 0,5×45° · deslizante 0,25–0,35/lado · pared mínima 0,8 (0,6 no estructural) · voladizo ≤45° · puente fiable 10–15 mm · detalle mínimo 0,4.

---

## 0. Resumen ejecutivo

El conjunto está **bien modelado como forma** (todo watertight, un solo cuerpo, sin aristas no-manifold ni caras duplicadas) y **mal resuelto como mecanismo**: las 4 uniones atornilladas principales fallan por diámetro o por falta de rosca, y tres encastres a presión tienen 0,00 mm de holgura.

| # | Hallazgo | Medida real | Corrección |
|---|---|---|---|
| 1 | **Las 3 torres de la cabeza en el cuerpo son macizas** (no tienen taladro) | Ø2,80 solo como cara plana de profundidad 0 en z=132; cilindro de prueba Ø3,0 da 42,41 mm³ de material en los 6 mm | taladrar Ø2,50 × 5,5 en (0;29,7) y (±25,98;−15) |
| 2 | **Los 2 pines de alineación chocan con 2 de los 4 tornillos** | pin Ø4,00 en taladro Ø3,40 = 0,30/lado; 27,7 mm³ de interferencia | mover los pines fuera del eje de los tornillos (o Ø3,80 en Ø4,20) |
| 3 | **Los 4 taladros de unión de las mitades son Ø2,80 ciegos 5,1 mm** y el tornillo declarado es M3×12 | Ø2,80 (referencia 3,2–3,4); M3×12 llega 2,4–3,0 mm más allá del fondo | Ø2,50 × 6,0 + M3×8, o Ø3,30 pasante + tuerca |
| 4 | **La cara de pantalla tiene 0,31 mm de interferencia radial** y sobresale 0,50 mm | Ø121,55 en alojamiento Ø121,0–121,6 de 4,50 de profundidad | cara Ø121,20 y profundidad 5,20 |
| 5 | **El calado del KCD1 no corresponde al interruptor** | calado 19,50 × 13,50 vs bisel real 18,71 × 15,20 | calado 18,00 × 13,20 |
| 6 | **El jack de carga se taladró oblicuo** (14,3°) sobre pared curva | Ø8,00, recorrido 5,20 mm, elíptico | radial + Ø8,30 + refuerzo interior |
| 7 | **El disco de la oreja no sigue la esfera**; el vástago mide 5,0 (declarado 7) | luz 1,8 mm en el borde Ø36; 61,3 mm³ de mordida | cara interior esférica R75 y vástago Ø9×7,0 |
| 8 | **El avellanado de los 4 M3 es de 1,2 mm** (cabeza 1,65) | cabeza sobresale 0,45 mm | avellanado 2,0 × Ø6,4 |
| 9 | **La falda no entra**: 29,95 de alto en un hueco de 30,00 y Ø140 interior sobre placa Ø140 | 0,05 mm totales de altura; 0,00 radial | 29,70 de alto y Ø140,6 interior |
| 10 | **La mitad trasera no se puede imprimir «sin soportes»**: 9.760 mm² de cúpula interior a más de 45° | Ø102 de voladizo interior | soportes de árbol o 4–6 costillas radiales |

**Piezas listas para imprimir tal cual:** `escudo_led`, `cara_pantalla` (con lijado del canto, como ya dice la guía), `soporte_sensor` (con la salvedad de la muesca 16×5), `oreja` (imprime bien; falla el encaje, no la impresión) y `cuerpo_alto` como variante (hereda los defectos del cuerpo).
**Piezas que no se pueden montar sin corregir:** `cuerpo` (torres), `cabeza_delantera` (pines + roscas), `cabeza_trasera` (avellanado + oreja izquierda girada en el montaje), `panel_trasero` (KCD1 y jack), `falda_inferior` (altura y Ø) y `cara_pantalla` (interferencia de 0,31).

---

## 1. Metodología y trazabilidad

1. **Geometría exacta (B-Rep).** Cada `.step` se importó en FreeCAD 1.1 y se recorrieron las caras: `Part::GeomCylinder` (radio, eje, centro, rango axial, `Forward`=boss / `Reversed`=agujero), `Part::GeomCone` (bezel, avellanados) y `Part::GeomPlane` (caras planas, áreas, normales).
2. **Coordenadas de ensamble.** `Piezas_imprimibles.FCStd` → grupo `Montaje` (10 sólidos en su posición final) y grupo `Cama` (orientación de impresión). De ahí salen las posiciones de todos los acoples.
3. **Mallas.** Se exportó cada sólido del montaje a STL (deflexión 0,05 mm) para cortes, rayos, booleanos (`manifold3d`) y análisis de voladizos. Los STL de `imprimibles/` se analizaron aparte en su orientación de cama.
4. **Apoyo real.** `Armado_Robot_v3_esqueleto.FCStd` aporta las **placas acrílicas reales** (`Chasis_placas`: inferior 2,40 mm en z 43,85–46,25; superior Ø140×2,45 en z 76,25–78,70), los separadores (30,00 mm) y los STEP de los componentes (KCD1, HC-SR04, TFT, altavoz…).
5. **Pruebas de acople.** (a) intersección de volúmenes entre pares; (b) *cilindro de prueba* de Ø3,0/Ø1,6 a lo largo del eje de cada tornillo, midiendo el material que lo bloquea; (c) rayos a lo largo de cada agujero para medir profundidad y si es ciego o pasante; (d) cortes 2D para interpretar cada zona.

**Advertencias de fiabilidad**
- Los `BoundBox` de FreeCAD sobre caras curvas están inflados (p. ej. el cuerpo aparece como 150,45 × 148,19 cuando mide 139,00 × 135,50). **Todas las cotas de este informe vienen de los cilindros/planos exactos o de la malla cerrada**, no de esos bbox.
- No existe STEP del **portafusible de panel** ni del **jack de carga**; para esos dos calados solo puedo comparar con la norma comercial (M12×0,75 y Ø8,2–8,4). Se indica explícitamente.
- El STEP del **KCD1** es un modelo de detalle (23 sólidos): su envolvente de bisel se mide con precisión (18,71 × 15,20), pero el cuerpo que atraviesa el panel no se separa limpio; el veredicto se basa en la envolvente.

---

## 2. Inventario por pieza

### 2.1 Dimensiones, malla y estanqueidad

Todas las piezas: **watertight = sí, winding consistente = sí, 1 cuerpo suelto** (salvo la falda), **0 aristas no-manifold, 0 aristas de borde, 0 caras degeneradas, 0 caras duplicadas**. El número de Euler negativo = genus (agujeros pasantes), correcto.

| Pieza | BBox STL X×Y×Z (mm) | Triángulos | Volumen (cm³) | Área (cm²) | Euler | Cuerpos | Masa 3 paredes/15 % (g) |
|---|---|---|---|---|---|---|---|
| cabeza_delantera | 149,96 × 140,80 × 44,00 | 13.168 | 64,52 | 467,1 | −14 | 1 | **71,1** |
| cabeza_trasera | 149,98 × 140,80 × 74,98 | 16.258 | 87,31 | 694,8 | −18 | 1 | **104,1** |
| cara_pantalla | 121,56 × 121,60 × 5,00 | 2.044 | 38,34 | 186,8 | −6 | 1 | **30,8** |
| cuerpo | 139,00 × 135,50 × 53,50 | 34.084 | 125,03 | 681,4 | −46 | 1 | **109,4** |
| cuerpo_alto | 139,00 × 135,50 × 78,50 | 31.878 | 155,58 | 894,7 | −46 | 1 | **142,1** |
| escudo_led | 14,00 × 13,99 × 2,00 | 232 | 0,31 | 4,0 | 2 | 1 | **0,4** |
| falda_inferior | 176,06 × 6,13 × 29,95 | 478 | 11,67 | 110,9 | 6 | **3** (ver §5, problema 18) | **14,5** |
| oreja | 35,97 × 35,99 × 11,00 | 2.456 | 6,22 | 26,5 | 2 | 1 | **4,5** |
| panel_trasero | 60,00 × 11,00 × 29,70 | 772 | 5,45 | 48,6 | −10 | 1 | **6,8** |
| soporte_sensor | 50,00 × 22,00 × 28,70 | 704 | 5,26 | 49,6 | −10 | 1 | **6,5** |
| **TOTAL juego (con cuerpo 53 mm, 2 orejas)** | | | | | | | **≈ 353 g** |

**Método de masa (declarado):** con 3 paredes (1,2 mm) y 15 % de relleno,
`V_imp = min(V, A·0,12 cm) + 0,15·(V − min(V, A·0,12 cm))`; `m = 1,24 · V_imp`.
La cáscara se satura en las piezas de pared fina (cabeza, falda, panel), que se imprimen prácticamente macizas: la cabeza sola pesa **175 g**. El juego completo con el cuerpo de 53 mm pesa **≈ 353 g** (con `cuerpo_alto`, **≈ 385 g**), frente a los 250–350 g que estima la guía: la estimación es algo optimista y se queda **en el límite superior o un 10–15 % corta**.

### 2.2 Apoyo en cama, brim y voladizos

| Pieza | Apoyo real (mm²) | Forma del apoyo | Brim | Voladizo >45° (mm² / %) | Dónde |
|---|---|---|---|---|---|
| cabeza_delantera | **1.158** | anillo de **2,94 mm** de ancho (Ø121–127) | **SÍ, 8 mm** | **4.033 / 8,6 %** | estante interior del bisel y rebaje (z 39,5–44,5) |
| cabeza_trasera | 2.319 | anillo de 6 mm (brida Ø138–150) | opcional | **9.760 / 14,1 %** | **cúpula interior Ø102** (z 5,1–72,4) |
| cara_pantalla | 7.667 | disco completo menos ventana | no | 0 | — |
| cuerpo | **1.441** | anillo de 3 mm + 4 torres | **SÍ, 8 mm** | **10.397 / 15,3 %** | **anillo de la placa superior r36–66,5 (30,5 mm de luz)** + bases de torres |
| cuerpo_alto | 1.441 | ídem | **SÍ** | 10.397 / 11,6 % | ídem (z 151–157) |
| escudo_led | 154 | disco Ø14 | opcional (pieza de 2 mm) | 0 | — |
| falda_inferior | **390** | 4 franjas de 6 mm | **SÍ** | 0 | — |
| oreja | 895 | disco Ø36 | no | 24,7 / 0,9 % | canto redondeado (z 0,4–0,6) |
| panel_trasero | **544** | estante inferior 60 × 10 | **SÍ** | 161,6 / 3,3 % | **dintel del calado KCD1 (19,5 mm de puente)** + Ø12 + Ø8 |
| soporte_sensor | 952 | placa 50 × 22 | no | 23,6 / 0,5 % | muesca del conector |

Los 8 mm de brim que recomienda la guía para cuerpo y cabeza delantera están **justificados**: 1.158 mm² en un anillo de 2,94 mm es poco para una pieza de 44 mm de alto, y 1.441 mm² en un anillo de 3 mm para una de 53,5 mm.

### 2.3 Espesor de pared

Paredes **nominales exactas** (de los radios del B-Rep):

| Pieza | Pared nominal | Comprobación (rayos ±normal) |
|---|---|---|
| cabeza_delantera / trasera | **2,50** (R75/R72,5) | mediana 2,50; p10 2,48 |
| cuerpo / cuerpo_alto | **3,00** (R69,5/R66,5); placa superior 6,00 | mediana 3,00; **p5 = 1,50 en la tapa trasera** |
| cara_pantalla | 5,00 maciza | 5,00 |
| falda_inferior | **2,50** (R72,5/R70) | mediana 2,50; p5 0,98 en los extremos |
| panel_trasero | **3,00** (R73/R70) | p5 0,83 por la bolsa interior de 1,0 mm |
| oreja | 6,00 (disco) | 6,00 |
| soporte_sensor | 2,00 (placa frontal) / 3,00 (pestañas) | 2,00 |
| escudo_led | 2,00 | 2,00 |

**Conclusión:** no hay paredes estructurales por debajo de 2,5 mm. Los mínimos locales son: **(a)** la tapa trasera del compartimento del driver, **1,50 mm**, en el cuerpo (y=64,5–66,0; 32,4 × 47,3) — aceptable como tapa pero flexible; **(b)** la bolsa interior no documentada del panel, que deja **1,00 mm** (ver §5, problema 14); **(c)** los cantos de chaflán de la cabeza delantera y la falda, 0,27 mm, que son **artefactos de borde, no paredes**.

---

## 3. Inventario de agujeros y encastres

> Coordenadas en el **sistema de ensamble** (origen = eje del robot; z=0 cama; cabeza centrada en (0, 0, 197,80); cuerpo de z 78,75 a 132,25). `d` = diámetro medido en el STEP. Veredicto contra la referencia FDM.

### 3.1 `cabeza_delantera`

| ID | Elemento | d / dim (mm) | Prof. (mm) | Eje | Posición (x, y, z) | Veredicto |
|---|---|---|---|---|---|---|
| A1 | 4 taladros de unión de mitades | **Ø2,80** | 5,10 (ciego, abre en y=0) | Y | (±50,91; −2,55; 146,89 / 248,71) — r=72 a ±45° | **APRETADO** |
| A2 | 2 pines de alineación (macizos) | **Ø4,00** | 4,00 | Y | (50,91; +2,0; 146,89) y (−50,91; +2,0; 248,71) | **REDISEÑAR** |
| A3 | 2 orejetas de fijación al cuerpo (M3) | Ø3,40 | 3,00 | Z | (±25,98; −15; 133,5) | correcto |
| A4 | 3 taladros M3 de la cara | **Ø2,80** | 5,00 (pasante en anillo) | Y | (0; −33; 139,8) y (±50,23; −33; 226,8) — r=58 | **APRETADO** |
| A5 | Alojamiento de la cara | **Ø121,0–121,6** | 4,50 | Y | (0; −37,75; 197,8) | **APRETADO** |
| A6 | Brida interior de la cara (anillo) | Ø112,4 / Ø121,0 | 5,00 | Y | y −35,5…−30,5 | correcto |
| — | Bisel visible del frente | anillo Ø121,0–127,0 | — | Y | y = −40 | **2,94 mm** (declarado 2,5) |

### 3.2 `cabeza_trasera`

| ID | Elemento | d (mm) | Prof. (mm) | Eje | Posición | Veredicto |
|---|---|---|---|---|---|---|
| B1 | 4 taladros de unión + avellanado | Ø3,40 · avell. **Ø6,8 × 1,2** | 3,90 | Y | (±50,91; 1,95; 146,89 / 248,71) | Ø correcto / **avellanado corto** |
| B2 | 2 taladros de oreja | Ø10,00 | **3,00** (pasante en pared 2,5) | X | (72; 8; 197,8) y (−72; 8; 197,8) | correcto |
| B3 | Orejeta de fijación al cuerpo | Ø3,40 | 3,00 | Z | (0; 30; 133,5) | correcto (0,3 mm fuera del centro de la torre) |
| B4 | Brida de unión (anillo) | Ø138 / Ø150 | 5,00 | Y | y 0…+5 | correcto |

### 3.3 `cuerpo` (y su variante `cuerpo_alto`)

| ID | Elemento | d / dim (mm) | Prof. (mm) | Eje | Posición | Veredicto |
|---|---|---|---|---|---|---|
| D1 | 4 torres de fijación a la placa | **Ø3,20** | 8,40 (pasante) | Z | (±45,25; ±45,25; 82,95) | **correcto** (guía: ±45,3) |
| D2 | Rejilla frontal | Ø4,00 ×21 | 3,00 (pasante) | Y | x −20…20, z 84…124 | correcto |
| D3 | Alojamiento del escudo | Ø14,00 | 7,60 | Y | (35; −60; 100) | **APRETADO** (0,00) |
| D4 | Boca del cuello | Ø72,00 | 6,00 | Z | (0; 0; 129) | **APRETADO** (cabeza Ø71,8) |
| D5 | **3 torres de la cabeza** | **Ø11,0 macizas** | 6,00 | Z | (0; 29,7), (±25,98; −15); z 126…132 | **INSERVIBLE** |
| D6 | Escotilla USB | **15,0 × 9,0** | 4,4 | Y | x −53,5…−38,5 / z 96…105 | correcto |
| D7 | Tapa del compartimento del driver | 32,4 × 47,3 | 1,50 | Y | y 64,5…66,0 | observación (no desmontable) |

`cuerpo_alto` = misma planta (139 × 135,5) y **las mismas interfaces** (4 torres Ø3,2, boca Ø72, 3 torres macizas, 21 huecos Ø4, Ø14, escotilla 15×9), 25 mm más alto (78,5 vs 53,5; z 78,75–157,25). **Hereda todos los defectos del cuerpo** y sube la cabeza a 298 mm de altura total.

### 3.4 `cara_pantalla`

| ID | Elemento | d / dim | Prof. | Eje | Posición | Veredicto |
|---|---|---|---|---|---|---|
| C1 | Ventana | **76,0 × 51,2** | 5,00 | Y | (0; −38; 197,8) | correcto (declarado 76 × 51,5) |
| C2 | 3 M3 a la brida | Ø3,40 | 5,00 pasante | Y | (0; −38; 139,8), (±50,23; −38; 226,8) | **correcto** |
| — | Canto exterior | Ø121,55 | 5,00 | — | — | **interferencia 0,31 en el labio** |

### 3.5 `escudo_led` y `falda_inferior`

| Pieza | Elemento | d / dim | Prof. | Eje | Posición | Veredicto |
|---|---|---|---|---|---|---|
| escudo | disco | Ø14,00 | 2,00 | Y | (35; −60; 100) | correcto (el hueco es Ø14,00 → 0,00) |
| falda | ventana frontal (sensor) | 39,0° | 29,95 | Z | −109,5°…−70,5° | correcto |
| falda | 2 ventanas de rueda | 67,0° c/u | 29,95 | Z | −33,5°…33,5° y 146,5°…213,5° | correcto |
| falda | ventana trasera (panel) | 54,2° | 29,95 | Z | 62,9°…117,1° | correcto |
| falda | altura / interior | **29,95 / Ø140,0** | — | Z | z 46,30…76,25 | **APRETADO** |

### 3.6 `oreja`

| ID | Elemento | d (mm) | Prof. (mm) | Eje | Posición | Veredicto |
|---|---|---|---|---|---|---|
| H1 | Vástago | **Ø9,00** | **5,00** (declarado 7) | X | |x| 69,6…74,6 | **CORREGIR** (2 mm corto) |
| H2 | Disco | Ø36,00 | 6,00 | X | |x| 74,6…80,6 | **CORREGIR** (cara plana sobre esfera) |

### 3.7 `panel_trasero`

| ID | Elemento | d / dim | Prof. | Eje | Posición | Veredicto |
|---|---|---|---|---|---|---|
| I1 | Calado KCD1 | **19,50 × 13,50** | 3,0 (pared) | Y | x −25,75…−6,25 / z 56,25…69,75 | **INSERVIBLE** |
| I2 | Portafusible | Ø12,00 | 3,26 (pasante) | Y | (0; 71,4; 63) | **APRETADO** |
| I3 | Jack de carga | Ø8,00 | 5,20 (**14,3° respecto a la normal**) | Y | (18; 69; 63) | **INSERVIBLE** |
| I4 | 2 M3 a la placa | Ø3,20 | 4,90 (pasante) | Z | (±15; 67; 48,6) | correcto |
| I5 | Bolsa interior no documentada | 12,0 × 6,0 | 2,0 (no atraviesa) | Y | x −6…6 / z 49,5…55,5 | observación (deja 1,0 mm) |

### 3.8 `soporte_sensor`

| ID | Elemento | d / dim | Prof. | Eje | Posición | Veredicto |
|---|---|---|---|---|---|---|
| J1 | 4 taladros del HC-SR04 | **Ø2,00** (paso **42,1 × 17,5**) | 2,00 | Y | (±21,05; 54,8 / 72,3) | **HOLGADO** (ref. Ø1,6) |
| J2 | 2 M3 a la placa | Ø3,20 | 3,00 | Z | (±15; −60; 47,7) | correcto |
| J3 | Muesca del conector | **16,0 × 5,0** (declarada 16 × 8) | 2,00, abierta al borde | Y | x −8…8 / z 70…75 | **CORREGIR** |

---

## 4. Verificación de acoples (interferencias)

Los booleanos se hicieron sobre los 10 sólidos en su posición de ensamble. **Volumen de intersección en mm³** (0,00 = contacto sin solape). Un valor de decenas de mm³ en una cara de contacto es ruido de teselado; se interpreta con el bbox y con los cilindros exactos.

| Acople | Medida A | Medida B | Holgura | Interf. (mm³) | Veredicto |
|---|---|---|---|---|---|
| Oreja ↔ taladro cabeza | vástago Ø9,00 × 5,00 | Ø10,00 × 3,00 | **+0,50/lado** | **61,3** | CORREGIR |
| Cara ↔ alojamiento cabeza | Ø121,55 × 5,00 | Ø121,0–121,6 × 4,50 | **−0,31 radial** | **31,8** | CORREGIR |
| Cabeza delantera ↔ trasera | bridas Ø150/Ø138 × 5; 2 pines Ø4 | bridas Ø150/Ø138 × 5; Ø3,40 | **−0,30** en los pines | **27,7** | **REDISEÑAR** |
| Cabeza ↔ boca Ø72 del cuerpo | Ø71,8 en z=132 | Ø72,00 | **+0,10/lado** | 0,00 | APRETADO |
| Cuerpo ↔ placa acrílica | 4 Ø3,20 a (±45,25; ±45,25) | placa maciza | — | 0,00 | correcto (taladrar) |
| Falda ↔ placas | 29,95 alto / Ø140,0 interior | hueco 30,00 / borde Ø140,0 | **0,05 total / 0,00** | 0,00 | CORREGIR |
| Panel ↔ KCD1/fusible/jack | 19,50×13,50 / Ø12 / Ø8 obl. | 18,71×15,20 / Ø12,2–12,5 / Ø8,2–8,4 | negativo | — | **REDISEÑAR** |
| Escudo ↔ Ø14 | Ø14,00 × 2,00 | Ø14,00 × 7,60 | **0,00** | 0,01 | APRETADO |
| Soporte ↔ HC-SR04 | Ø2,00 a 42,1 × 17,5 | Ø1,60 a **42,2 × 17,5** | +0,20 | 0,00 | correcto |
| Cara ↔ TFT / cuerpo | ventana 76 × 51,2 | TFT 94,8 × 59,2 × 5,6 | 1,5 mm detrás | 0,00 | correcto |
| Oreja izquierda (montaje) | girada 180° | — | — | **2.416** | error de montaje |

### 4.1 Oreja ↔ taladro de la cabeza
- El taladro es **Ø10,00 y 3,00 mm de profundidad** (atraviesa la pared de 2,5 mm). El vástago es **Ø9,00 × 5,00**: holgura **0,50 mm por lado** (buena para silicona, floja para encaje a presión) y **2,00 mm de vástago sobresalen al interior de la cabeza** (no interfieren con nada, pero la guía declara 7 mm).
- El **disco Ø36 es plano** y se apoya en una esfera Ø150: contacto sólo en un Ø7 central, **luz de 1,8 mm en el borde** y **0,26 mm de mordida** en el centro (los 40 mm³ medidos contra la mitad trasera y 21 mm³ contra la delantera son el vástago/labio, no el disco).
- ¿Profundidad del taladro ≥7 mm? **No: 3,00 mm.** El vástago entra completo porque atraviesa la pared y asoma 2 mm dentro, así que el pegado es posible; lo que no se cumple es la cota declarada.

### 4.2 Cara de pantalla ↔ hueco de la cabeza
- El «hueco Ø127» de la guía es en realidad el **borde exterior** del frente; el alojamiento útil es **Ø120,9–121,6** y el bisel visible mide **2,94 mm** (no 2,5).
- La cara mide **Ø121,55 × 5,00** y el alojamiento **4,50 mm** de profundidad: entra con **0,31 mm de interferencia radial en el labio** (banda de 0,5 mm, 31,8 mm³) y **sobresale 0,50 mm**. En PLA eso es un prensado duro: hay que lijar (la guía ya lo pide) o reducir la cara a Ø121,2.
- **Los 3 M3 alinean exacto**: cabeza (0; 139,8) y (±50,23; 226,8), radio 58,00; cara idéntica. Ø3,40 pasante + Ø2,80 en la brida.

### 4.3 Cabeza delantera ↔ trasera (plano y=0)
- **Bridas:** coinciden (anillo Ø138–Ø150 de 5 mm cada una; juntas forman 6 mm de ancho de pared). Contacto en todo el perímetro.
- **4 M3:** coinciden exacto (r=72 a ±45°). Pero los taladros son **Ø2,80 ciegos** en la delantera y **Ø3,40 + avellanado 1,2** en la trasera.
- **2 pines de alineación:** Ø4,00 × 4,00, en (50,91; 146,89) y (−50,91; 248,71) → **coaxiales con dos de los tornillos y con dos Ø3,40**. Resultado: 0,30 mm/lado de interferencia (**27,7 mm³**, exactamente la corona de los 2 pines), el tornillo no puede pasar y el pin no guía nada (entra en un agujero de 3,4). **Es el defecto de diseño más caro de corregir tarde.**
- El **M3×12** declarado llega 2,4–3,0 mm más allá del fondo del taladro ciego (5,1): al apretar, hace tope y separa la junta.

### 4.4 Cabeza ↔ cuello Ø72 del cuerpo
- La esfera de la cabeza (R75, centro z=197,80) cortada en z=132 da **Ø71,8**: entra en la boca **Ø72,00** con **0,10 mm por lado**. Es un ajuste de centrado, no un apoyo: la cabeza **no tiene plano de asiento anular** (su anillo inferior Ø60,8–Ø71,8 queda colgando dentro de la boca).
- El apoyo real son **3 parches de ~80 mm²** (las orejetas de 10 × 9 × 3 de la cabeza sobre las 3 torres del cuerpo) → contacto nulo en z=132, sin interferencia (0,00 mm³).
- **Los 3 M3 de la cabeza alinean** con las torres (la trasera a 0,3 mm), **pero las torres no tienen rosca** → los tornillos no sujetan nada. Es el bloqueante nº 1.
- Con 0,10 mm/lado, cualquier ovalización de impresión deja la cabeza clavada a media altura; recomiendo **Ø72,6–72,8** en la boca (o rebajar la esfera a Ø71,2 en z=132) y **un chaflán de 0,6 × 45°** en el borde.

### 4.5 Cuerpo ↔ placa acrílica
- Los **4 taladros existen** en las torres del cuerpo: **Ø3,20 pasantes, 8,4 mm de profundidad, en (±45,25; ±45,25)** → coinciden con la guía (±45,3). La placa superior (Ø140 × 2,45) es **maciza** en esos puntos: hay que taladrarla, como indica la guía; las torres son la plantilla.
- El M3×12 sobra **1,15 mm** por dentro de la torre (2,45 de placa + 8,4 de torre = 10,85): usar **M3×10**.

### 4.6 Falda ↔ placas
- Hueco real entre placas: **30,00 mm** (46,25 → 76,25) y borde **Ø140,0** (placa superior).
- Falda: **29,95 mm** de alto y **Ø140,0** interior → **0,05 mm totales de altura y 0,00 radial**. No entra sin forzar; con pared de 2,5 mm hay riesgo de grieta. Correcto: **29,70 de alto y Ø140,6 interior**, con chaflán de entrada 0,5 × 45°.
- Exterior **Ø145** frente a cuerpo **Ø139**: hay un **escalón de 3,0 mm** en la unión cuerpo-falda. La guía lo describe como «tapa el hueco»; conviene confirmar en el render: si se busca continuidad, la falda debería ser Ø139,0–139,4 con el borde interior biselado.

### 4.7 Panel trasero ↔ KCD1 / fusible / jack
- **KCD1:** el interruptor real mide **18,71 de ancho de bisel × 15,20 de alto**; el calado es **19,50 × 13,50**. Resultado: **0,79 mm más ancho que el bisel** (el interruptor se cuela y no tiene tope lateral) y **1,70 mm más bajo que el bisel** (el cuerpo no entra). Calado correcto para este interruptor: **18,00 × 13,20** (cuerpo ~17,8 × 13,0 + 0,2), con el bisel apoyado en una cara plana. *(No hay STEP del interruptor comprado; se midió el STEP de `componentes/KCD1-11-2P-On.step`, que coincide con el del montaje.)*
- **Portafusible:** el agujero es **Ø12,00 pasante** en 3,26 mm de pared. Una rosca M12×0,75 necesita 12,2–12,5 → **agrandar a Ø12,30**. En una pared de 3 mm, un portafusible con tuerca necesita además arandela o refuerzo.
- **Jack:** el agujero es **Ø8,00 pero taladrado paralelo a Y sobre una pared curva R73 a x=18** → el eje real está a **14,3° de la normal**, el agujero sale elíptico (8 × 8,3) y mide 5,2 mm de recorrido. La tuerca del jack no asienta. Debe ser **radial, Ø8,30**, con un refuerzo interior de 3 mm.

### 4.8 Escudo ↔ hueco Ø14
- **Ø14,00 en Ø14,00**: 0,00 de holgura, 0,01 mm³ de contacto, y el disco queda a ras (0,15 mm por fuera de la superficie). El alojamiento es pasante (7,6 mm de recorrido) con un tubo interior detrás. Para pegar: **Ø14,20** o chaflán de 0,5 en el canto del escudo.

### 4.9 Soporte del sensor ↔ HC-SR04
- **El paso real del módulo NO es 40 × 15**: los 4 Ø1,60 del STEP del HC-SR04 están a **42,2 × 17,5**. El soporte reproduce **42,1 × 17,5** → **desvío ≤0,2 mm: alinean**.
- Los agujeros del soporte son **Ø2,00** (0,4 mm holgados para M1,6): sirven como paso; el tornillo rosca en el módulo (Ø1,6) o se pone tuerca.
- **Muesca del conector: 16,0 × 5,0 abierta al borde superior**, no 16 × 8. Como está abierta arriba, el conector de 4 pines pasa igual, pero el «hueco de 16 × 8» declarado no existe.

### 4.10 Pares adicionales
- **`cara_pantalla` ↔ `cuerpo`:** no hay acople (la cabeza está entre ambos); 0,00 mm³.
- **`cuerpo` ↔ `cuerpo_alto`:** son **variantes** (misma planta, +25 mm). No se montan juntas; `cuerpo_alto` sube la cabeza 25 mm.
- **`oreja` izquierda en `Piezas_imprimibles.FCStd`:** está **girada 180°** (disco hacia dentro): **2.416 mm³** de interferencia con la mitad trasera. El STL de la pieza es correcto; es un error de montaje, pero rompe el ensamble si se usa el FCStd como referencia.

---

## 5. Problemas de impresión detectados (priorizados)

| # | Pieza | Medida | Por qué falla | Corrección exacta |
|---|---|---|---|---|
| 1 | cuerpo | 3 torres Ø11 × 6 macizas; Ø2,80 solo como cara de profundidad 0 en z=132 | los 3 M3 de la cabeza no tienen rosca (cilindro de prueba: 42,41 mm³ = macizo) | taladrar **Ø2,50 × 5,5** en (0;29,7) y (±25,98;−15) |
| 2 | cabeza_delantera | 2 pines Ø4,00 × 4,00 sobre el eje de 2 tornillos | 0,30/lado contra los Ø3,40; bloquean el tornillo | mover a r=60 en 0°/180° y Ø3,80 en alojamiento Ø4,20 |
| 3 | cabeza_delantera | 4 × Ø2,80 ciegos 5,1; tornillo M3×12 | rosca 0,10/lado; el tornillo pasa 2,4–3,0 mm del fondo | **Ø2,50 × 6,0 + M3×8** o Ø3,30 pasante + tuerca |
| 4 | cara / cabeza | Ø121,55 en Ø121,0–121,6; profundidad 4,50 | 0,31 de interferencia radial; sobresale 0,50 | cara **Ø121,20**; profundidad **5,20** |
| 5 | panel | calado KCD1 19,50 × 13,50 | el bisel mide 18,71 × 15,20: 0,79 más ancho y 1,70 más bajo | **18,00 × 13,20** |
| 6 | panel | jack Ø8,00 a 14,3° | la tuerca no asienta; agujero elíptico | radial, **Ø8,30**, refuerzo interior |
| 7 | cabeza_trasera | 9.760 mm² de cúpula interior >45° | la guía dice «sin soportes»; pandeo y pellejos | soportes de árbol o 4–6 costillas radiales de 1,2 mm |
| 8 | cuerpo | anillo de placa r36–66,5 sin apoyo (30,5 mm) | puente de 30,5 mm (límite 10–15): pandeo 0,5–1,5 mm visible en la unión con la cabeza | chaflán 45° de 4 mm en la cara inferior del anillo + 3–4 costillas, o soportes |
| 9 | cabeza_delantera | 4.033 mm² de estante interior a 16,7° | el bisel interior mira hacia abajo | mantener soportes bajo el anillo (la guía ya lo dice) y chaflán 45° en el borde |
| 10 | cabeza_trasera | avellanado Ø6,8 × **1,2** | la cabeza M3 (1,65) sobresale 0,45 | **2,0 mm** de profundidad |
| 11 | oreja | disco plano Ø36 sobre esfera R75 | luz 1,8 mm en el borde, 0,26 de mordida en el centro | cara interior esférica R75 o chaflán 45° desde Ø20 |
| 12 | oreja | vástago Ø9 × **5,0** (declarado 7) | 2 mm corto; asoma 2 mm dentro de la cabeza | Ø9 × **7,0** |
| 13 | falda | 29,95 alto / Ø140,0 int. | 0,05 total de altura y 0,00 radial | **29,70 / Ø140,6** + chaflán 0,5 |
| 14 | panel | bolsa interior 12 × 6 × 2 no documentada | deja la pared en **1,0 mm** y no sirve de paso | eliminar o convertir en paso de 12 × 6 |
| 15 | escudo / cuerpo | Ø14,00 en Ø14,00 | 0,00: no entra sin lijar | **Ø14,20** |
| 16 | panel | portafusible Ø12,00 | 0,2–0,5 corto para M12×0,75 | **Ø12,30** |
| 17 | soporte | muesca 16 × 5; Ø2,00 | declarada 16×8; tornillos flojos | 16 × 8 (z 67–75); Ø1,80 |
| 18 | falda (archivos) | STL con **3 cuerpos**; STEP con **8 piezas** | 2 esquineros fusionados por una arista en el layout; el STEP duplica el juego | separar 3–5 mm en el layout y limpiar el STEP a 4 sólidos |

---

## 6. Veredicto por pieza

| Pieza | Veredicto | Motivo (una línea) |
|---|---|---|
| `cabeza_delantera` | **REDISEÑAR** | Pines Ø4 sobre el eje de los M3 (0,30/lado) + 4 roscas Ø2,80 ciegas de 5,1 para tornillo M3×12 |
| `cabeza_trasera` | **CORREGIR** | Sólo el avellanado (1,2 → 2,0); el resto de la pieza es correcto (y falta el taladro roscado que debería venir del cuerpo) |
| `cara_pantalla` | **CORREGIR** | 0,31 mm de interferencia en el labio y 0,50 de saliente; ventana y 3 M3 correctos |
| `cuerpo` | **REDISEÑAR** | 3 torres macizas sin rosca (bloqueante) + 30,5 mm de puente en la placa superior + Ø72 con 0,10/lado |
| `cuerpo_alto` | **CORREGIR** | Variante válida en forma, pero hereda las torres macizas y el puente de 30,5 mm |
| `escudo_led` | **LISTA** | Ø14,00 × 2,00 conforme; sólo añadir 0,2 de holgura si se quiere pegar sin lijar |
| `falda_inferior` | **CORREGIR** | 29,95 en hueco de 30,00 y Ø140,0 sobre placa Ø140,0; STL con 2 esquineros fusionados y STEP duplicado |
| `oreja` | **CORREGIR** | Vástago 5,0 (declarado 7) y disco plano sobre esfera (luz 1,8 mm en el borde); imprime bien |
| `panel_trasero` | **REDISEÑAR** | Calado KCD1 incompatible, jack oblicuo y fusible 0,3 corto |
| `soporte_sensor` | **LISTA** | Paso 42,1 × 17,5 coincide con el HC-SR04 real; sólo la muesca 16×5 (declarada 16×8) y Ø2,00 algo flojos |

**Orden de corrección recomendado:** (1) torres del cuerpo y pines de la cabeza — sin eso no hay robot; (2) roscas Ø2,80 → Ø2,50 y tornillos M3×8; (3) corona de la cara y profundidad del alojamiento; (4) calado KCD1 y jack del panel; (5) falda (altura/Ø) y oreja; (6) chaflanes y soportes de impresión.

---

## 7. Archivos y scripts

```
robot/auditoria/
├── auditoria_impresion.md      (este informe)
├── medidas.json                (datos crudos estructurados)
├── out/
│   ├── stl_basico.json          bbox/tris/volumen/agua/euler/aristas por STL
│   ├── step_cilindros.json      cilindros exactos por STEP (orientación de impresión)
│   ├── assembly_geom.json       cilindros/conos/planos en coordenadas de ensamble
│   ├── printability.json        apoyo, voladizos por z, espesores, masa
│   ├── interferencias.json      matriz de intersecciones (mm³)
│   ├── tornillos.json           cilindro de prueba en cada eje de tornillo
│   ├── asm/*.stl                piezas en posición de ensamble (malla, deflexión 0,05)
│   └── comp/*.stl               KCD1, HC-SR04, TFT, placas (mallas de medida)
└── scripts/
    01_stl_basico.py             malla, agua, euler, aristas, caras
    02_step_cilindros.py         FreeCAD: cilindros por STEP (v1)
    02b_step_cilindros.py        FreeCAD: versión robusta (multi-objeto, sin fuse)
    03_assembly_geom.py          FreeCAD: geometría del grupo Montaje
    04_export_asm_stl.py         FreeCAD: STL de ensamble
    05_cortes.py                 cortes 2D a PNG con proyección controlada
    06_kcd1.py                   caracterización del interruptor (rebanadas)
    07_export_comp.py            exporta componentes y placas a STL
    08_export_kcd1.py            KCD1 del directorio componentes
    09_imprimibilidad.py         apoyo, voladizos, espesores, masa
    10_voladizos.py              voladizos refinados (sin la cama) y espesores
    11_tornillos.py              prueba de paso de tornillo (cilindro Ø3,0/Ø1,6)
    12_interferencias.py         booleanos entre pares
    13_medidas_json.py           consolidación de medidas.json
    14_verificacion_torres.py    FreeCAD: caras planas exactas + cilindro de prueba en las torres
    15_placas_y_componentes.py   FreeCAD: placas, separadores, KCD1, HC-SR04, TFT
    16_listar_fcstd.py           FreeCAD: listado de objetos/placements de un FCStd
    17_probe_cabeza.py           FreeCAD: volcado de caras de la cabeza delantera
    geomlib.py                   utilidades (rayos, intervalos, booleanos)
```

**Cómo reproducir:** `python scripts/01_stl_basico.py`, … , `python scripts/13_medidas_json.py` y, para los pasos de FreeCAD, `"C:\Program Files\FreeCAD 1.1\bin\freecadcmd.exe" scripts\04_export_asm_stl.py` (ejecutar antes de los scripts de `trimesh`).
