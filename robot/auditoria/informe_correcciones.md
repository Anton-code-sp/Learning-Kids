# Correcciones aplicadas a las piezas imprimibles — 30/11/2026

**Qué es este documento:** el registro de lo que se cambió en `robot/mecanica/imprimibles/` después de la auditoría DFAM (`auditoria_impresion.md`) y la verificación de que los cambios funcionan. Los originales están en `robot/mecanica/_backup/imprimibles_2026-11-30/`.

**Criterio de fabricación:** FDM, boquilla 0,4 mm, capa 0,2, PLA. Encaje a presión + pegamento. Referencias: M3 roscado en PLA Ø2,50 · M3 pasante Ø3,2–3,4 · cabeza M3 Ø6,0–6,2 × ≥1,8 · prensa 0,10–0,20 de interferencia · pared mínima 0,8 · voladizo ≤45°.

---

## 1. Resumen: antes → después

| Pieza | Antes | Después | Por qué |
|---|---|---|---|
| `cuerpo` | 3 torres de la cabeza **macizas** (Ø2,80 solo era una cara de profundidad 0) | **Ø2,50 × 5,5** en las 3 torres, con chaflán de entrada 0,4 × 45° | los 3 M3 de la cabeza no tenían rosca: el robot no se podía cerrar |
| `cuerpo_alto` | igual + flotaba a **z = 78,75** | mismas torres + **apoya en z = 0** | heredaba el fallo y el STL no estaba en la cama |
| `cabeza_delantera` | 2 pines Ø4,00 **coaxiales con 2 de los 4 M3**; 4 + 3 taladros Ø2,80 ciegos; flotaba a **z = 35** | pines movidos a **60°/240°, Ø3,8 × 3,6**; 7 taladros a **Ø2,50**; **apoya en z = 0** | el pin bloqueaba el tornillo (0,30/lado, 27,7 mm³) y el Ø2,80 no agarra en PLA |
| `cabeza_trasera` | avellanado 1,2 para cabeza de 1,65 | avellanado **2,0** + **2 alojamientos Ø4,2 × 3,8** para los pines nuevos | la cabeza sobresalía 0,45 y no había dónde guiar los pines |
| `cara_pantalla` | Ø121,55 × 5,00 | **Ø121,20 × 4,50** | 0,31 mm de interferencia radial en el labio y 0,50 de saliente |
| `panel_trasero` | calado KCD1 19,50 × 13,50; fusible Ø12,00; jack Ø8,00 **a 14,3° de la normal** | **18,00 × 13,20**; **Ø12,30**; jack **radial Ø8,30** con refuerzo interior de Ø16 | el interruptor se caía por el hueco, la tuerca del fusible no entraba y la del jack no asentaba |
| `oreja` | vástago Ø9 × **5,0**; disco plano sobre esfera | vástago **Ø9 × 7,0**; **asiento esférico R75** | faltaban 2 mm y quedaba una luz de 1,8 mm en el borde |
| `escudo_led` | Ø14,00 en hueco Ø14,00 | **Ø13,80** | 0,10 mm de holgura por lado para pegar sin lijar |
| `falda_inferior` | 29,95 de alto; interior Ø140,0; STL con 3 cuerpos (2 fusionados) | **29,70** de alto; interior **Ø140,7**; **4 piezas separadas** en fila | no entraba en el hueco de 30,00 y las piezas fusionadas no se podían imprimir |
| `soporte_sensor` | muesca del conector 16 × 5 | **16 × 8** (como decía la guía) | el conector de 4 pines quedaba pisado |

Todas las piezas se entregaron **centradas en XY y apoyadas en z = 0**, con STEP y STL coherentes y malla cerrada.

---

## 2. Verificación (no es «debería»: es medido)

| Comprobación | Resultado |
|---|---|
| Unión de las dos mitades de la cabeza, boolean en posición de montaje | **0,000 mm³ de interferencia** |
| Paso de un cilindro Ø3,0 por los 4 tornillos de unión (ambas mitades) | **0,000 mm³** en los 4 → pasan limpios |
| Pines nuevos dentro de su alojamiento | **0,000 mm³** de material en Ø4,0 desde z 75,1 a 78,4 |
| Taladros de las 3 torres del cuerpo | Ø2,3 de prueba → **0,000 mm³** (antes 42,41 mm³ de material) |
| Ventana KCD1 | material a 0,8 mm de cada borde y libre en 18,0 × 13,2 |
| Jack radial | eje libre de r 58 a r 77; 674 mm³ de refuerzo alrededor |
| Oreja | vástago lleno 7 mm; labio del asiento con 0,57–0,96 mm de material |
| Falda | 4 sólidos, 29,70 de alto, interior Ø140,7 |
| Malla de las 10 piezas (trimesh) | **watertight = sí, 0 aristas de borde, 0 no-manifold** |
| BBox real (teselado) | las 10 en z = 0,00 |

**Masa estimada** con 3 paredes y 15 % de relleno: **≈ 353 g** (cuerpo de 53) y **385 g** con `cuerpo_alto`. La guía estimaba 250–350 g: era optimista.

---

## 3. Dos hallazgos de la auditoría que resultaron falsos al medirlos mejor

Se corrigieron antes de tocar el modelo; quedan anotados para que nadie «arregle» algo que no está roto:

1. **«La cabeza entra en la boca Ø72 con 0,10/lado»** — la cabeza **no** se inserta: apoya sobre las 3 orejetas en las torres, y el Ø72 es el hueco del cable. No hay interferencia que corregir, así que la boca quedó como estaba (agrandarla habría debilitado las torres, que viven dentro de ese hueco).
2. **«El avellanado de la trasera deja la cabeza 0,45 fuera»** — ese avellanado abre hacia el **interior** de la cabeza (se atornilla desde dentro, por el cuello), no hacia la junta. Era cosmético; aun así se llevó a 2,0 para que quede a ras.

También se cambió el criterio de la cara: en vez de profundizar el alojamiento de 4,50 a 5,20 (que adelgazaba el bisel), se rebajó la cara a 4,50. Mismo resultado, menos riesgo.

---

## 4. Lo que queda en manos del laminador (no es geometría)

| Pieza | Necesita | Por qué |
|---|---|---|
| `cabeza_trasera` | soportes de árbol **dentro** de la cúpula | 9.760 mm² de superficie interior a más de 45°; sin soporte pandea |
| `cuerpo` | soportes bajo el anillo de la tapa superior | 30,5 mm de puente sin apoyo (el límite fiable es 10–15) |
| `cabeza_delantera` | soportes bajo el anillo interior + brim 8 mm | 4.033 mm² de estante a 16,7° |
| `cuerpo` | brim 8 mm | apoya en un anillo de 3 mm |

Los soportes van en zonas interiores que no se ven. **No aplicar compensación horizontal** en el laminador: las holguras ya están en el modelo.

---

## 5. Pendiente / decisiones abiertas

1. ~~**`Piezas_imprimibles.FCStd` sigue con la geometría vieja.**~~ **Hecho el 30/11/2026.** El FCStd se regeneró desde los STEP corregidos: grupo `Montaje` (13 objetos: las 9 piezas más las 4 esquineros de la falda, en su posición final de montaje) y grupo `Cama` (9 objetos en `z = 0`, rejilla de referencia). El anterior quedó en `_backup/Piezas_imprimibles_2026-11-30_previo.FCStd`. En el montaje nuevo la oreja izquierda ya está colocada del lado correcto (antes estaba girada 180° y daba 2.416 mm³ de interferencia).
2. **Escalón de la falda: no se puede eliminar sin tocar el chasis; se suavizó.** Medido: las placas acrílicas son **Ø140** y el cuerpo impreso **Ø139**, así que la falda tiene que envolver las placas y su diámetro interior no puede bajar de **Ø140,7**. Con pared de 2,15 mm el exterior sale **Ø145**, es decir +3,0 mm por lado respecto al cuerpo; el mínimo con una pared imprimible de 1,2 mm sería **Ø143,1** (+2,05). Para que quedara a ras habría que rebajar las placas a Ø136. **Resuelto el 30/11/2026:** se aplicó un **chaflán de 1,0 × 45°** en el canto superior exterior de los 4 esquineros (un chaflán de 1,5 dejaba solo 0,65 mm de canto y se rompe; con 1,0 quedan 1,15 mm = 3 perímetros). El resalte se lee ahora como faldón y el canto ya no corta.
3. **Oreja:** el disco quedó perpendicular al eje X, pero la superficie de la cabeza en `y = +8` está inclinada 8°. El asiento esférico absorbe la curva; si se quiere que la oreja quede perpendicular a la superficie, hay que inclinar el disco 8° (decisión estética).
4. **Interruptor en panel curvo:** el bisel del KCD1 apoya sobre una superficie con 0,6 mm de flecha. Con el calado a 18,0 × 13,2 el interruptor queda sujeto por sus clips; si baila, una gota de silicón lo fija.

---

## 5.b Placas para Ender 3 V3

`imprimibles/placas/` contiene el juego ya maquetado en la cama de 220 × 220 (altura máxima usada: 78,5 mm de 250). Cada archivo se verifica al generarlo: dentro de ±110 mm en X e Y, sin solapes de caja envolvente y malla cerrada.

| Archivo | Piezas | Ocupa |
|---|---|---|
| `placa_1_cuerpo_y_menudos.stl` | cuerpo, panel, soporte del sensor, 2 orejas, escudo | 196,5 × 172,8 |
| `placa_2_cabeza_delantera_y_falda.stl` | cabeza delantera + 4 esquineros de la falda (girados 90°) | 179,7 × 174,8 |
| `placa_3_cabeza_trasera.stl` | cabeza trasera | 150,0 × 140,8 |
| `placa_4_cara_pantalla.stl` | cara de pantalla | 121,2 × 121,2 |

---

## 6. Reproducir

Los scripts están en `_auditoria/scripts/` (los de esta corrección llevan numeración 20–51) y trabajan sobre copias en `%TEMP%\opencode\fc\`. Se ejecutan con:

```
"C:\Program Files\FreeCAD 1.1\bin\freecadcmd.exe" --safe-mode <script>.py
```

`--safe-mode` es obligatorio: el addon FreeCADMCP instalado rompe el arranque en consola.
