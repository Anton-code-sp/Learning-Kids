# Manual de montaje en protoboard

Guía de armado paso por paso del robot Learning Kids: diez estaciones, cada una con su
dibujo de la placa, la tabla de conexiones, una medición obligatoria y un criterio de
aceptación antes de pasar a la siguiente.

**Abrir:** `index.html` en el navegador (doble clic). Funciona sin internet.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | El manual completo, generado. Es el que se lee |
| `plano.js` | Geometría de la placa, pines de cada módulo y dibujo en SVG |
| `generar.js` | Las diez estaciones (cables, textos, pruebas) y la plantilla HTML |
| `README.md` | Este archivo |

## Cómo regenerarlo

```powershell
node generar.js
```

No tiene dependencias: solo Node. Si cambia un GPIO en el esquema de KiCad, se cambia
en `generar.js` y se vuelve a ejecutar; el dibujo y la tabla salen de la misma lista de
cables, así que no se pueden contradecir.

## De dónde salen las conexiones

Del netlist `robot/electronica/_export/robot.net` (KiCad, 22/11/2026), no de memoria. Los
nombres de red y los números de pin de cada módulo son los del esquema.

## Decisiones que conviene conocer

1. **Placa de 830 puntos (165 × 55 mm).** La de 400 (85 × 55) no alcanza: el ESP32 ocupa
   25 de sus 30 columnas y entre audio, decodificador y LED hacen falta 32 más.
2. **HT12D girado 180°.** En el dibujo la muesca va a la derecha. Así los nueve cables de
   dirección bajan al riel de GND sin cruzarse con los pines de la fila de enfrente.
3. **CD4050 cableado al revés que en KiCad.** En el esquema los bits del HT12D llegan a
   las salidas (1Y–4Y) del buffer y las entradas quedan al aire. Aquí se conecta como
   debe ser: HT12D → entrada (pin impar), salida → ESP32.
4. **El LED RGB no va en la placa.** Tres transistores y tres resistencias ocupan 18
   columnas que no existen. Se arma en una placa perforada de 3 × 2 cm, en el pecho.
5. **Los rieles entran por columnas libres** (1, 2, 25 o de la 26 en adelante) para que
   ningún cable pase por encima de un pin del ESP32.

## Pendiente de verificar contra la placa física

- Pin 3 de la TFT: se lee `SCL`; si en tu módulo dice `SEL`, no es el reloj.
- Los cuatro pines del receptor RF: VCC y GND se identifican con el multímetro (estación 1).
- Separación entre las dos filas de pines del ESP32: 25,4 mm (10 perforaciones). Si tu
  placa tiene 22,9 mm, el módulo se corre una fila.
- Las dos filas del INMP441: aquí se supone 2,54 mm entre filas (header 2×3 estándar).
