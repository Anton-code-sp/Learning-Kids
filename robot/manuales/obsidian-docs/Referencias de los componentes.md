# Referencias de los componentes — U1, R1 y compañía

> **Qué es esto:** el inventario de las 58 referencias del robot con su nombre corto, y la diferencia entre una referencia, un valor y una etiqueta.
> **Base:** [[Etiquetas de los esquemas]] · [[Esquemas de conexión]] · [[Lista de componentes]]

---

## Tres cosas distintas que se escriben encima de un componente

En la hoja 6 hay una resistencia que dice **`R3`**, **`150R`** y está tocando un cable llamado **`LR`**. Son tres datos diferentes:

| | Ejemplo | Qué responde |
|---|---|---|
| **Referencia** | `R3` | ¿Cuál de todas las resistencias es? |
| **Valor** | `150R` | ¿Qué hace eléctricamente? |
| **Etiqueta de red** | `LR` | ¿A qué cable está conectada? |

La referencia es el **nombre de pila**. No cambia nunca, aunque cambies la resistencia por otra de distinto valor. Por eso sirve para hablar: «la R3 está caliente» es una frase que se entiende sin abrir nada.

---

## Los prefijos

Cada letra dice qué tipo de pieza es. Es una convención internacional, no algo de KiCad:

| Prefijo | Tipo | En tu robot |
|---|---|---|
| **U** | Circuito integrado o módulo | 12 |
| **R** | Resistencia | 15 |
| **C** | Condensador | 7 |
| **Q** | Transistor | 3 |
| **D** | Diodo | 4 |
| **B** | Pulsador | 6 |
| **BT** | Batería o pila | 2 |
| **M** | Motor | 2 |
| **SW** | Interruptor | 2 |
| **J** | Conector o jack | 2 |
| **F** | Fusible | 1 |
| **LS** | Altavoz (*loudspeaker*) | 1 |
| **LED** | Diodo emisor de luz | 1 |

Otros que verás en cualquier esquema: `L` bobina, `RV` potenciómetro, `Y` o `X` cristal, `K` relé, `T` transformador.

> [!note] ¿Por qué `U` para los módulos?
> Viene de *unit*: «unidad que no entra en otra categoría». Cuando un integrado es claramente un amplificador se puede usar `IC`, pero `U` es lo aceptado para todo lo que no es R, C, L, Q o D. En este proyecto todos los módulos son `U`.

---

## El inventario completo

### Los doce módulos

| Ref | Qué es | Hoja |
|---|---|---|
| `U1` | Placa ESP32-S3 | 2 |
| `U2` | Micrófono INMP441 | 3 |
| `U3` | Amplificador MAX98357A | 3 |
| `U4` | Pantalla TFT ST7796S | 4 |
| `U5A` / `U5B` | Driver L298N (lógica / potencia) | 5 |
| `U6` | Sensor HC-SR04 | 6 |
| `U7` | Decodificador HT12D | 7 |
| `U8` | Codificador HT12E | 8 |
| `U9` | Receptor 433 MHz | 7 |
| `U10` | Transmisor FS1000A | 8 |
| `U11` | Regulador LM2596 | 1 |
| `U12` | Adaptador CD4050 | 7 |

### Resistencias

| Ref | Valor | Dónde y para qué |
|---|---|---|
| `R1` | 1 kΩ | Hoja 6 · serie del divisor de `ECHO` |
| `R2` | 2 kΩ | Hoja 6 · a masa, cierra el divisor |
| `R3` `R4` `R5` | 150 Ω | Hoja 6 · una por color del escudo |
| `R6` `R7` `R8` | 1 kΩ | Hoja 6 · de la placa a la base de cada transistor |
| `R11` … `R14` | 100 kΩ | Hoja 8 · suben a 1 los cuatro bits del mando |
| `R15` | 10 kΩ | Hoja 8 · mantiene `TE` en alto en reposo |
| `R16` | 1,1 MΩ | Hoja 8 · oscilador del mando |
| `R17` | 51 kΩ | Hoja 7 · oscilador del receptor |

### Condensadores

| Ref | Valor | Dónde |
|---|---|---|
| `C1` | 470 µF · 25 V | Hoja 1 · reserva en `VBAT` |
| `C2` | 470 µF · 10 V | Hoja 1 · reserva en el bus de 5 V |
| `C3` | 100 nF | Hoja 1 · filtro fino en 5 V |
| `C4` | 100 nF | Hoja 3 · junto al amplificador |
| `C5` | 100 nF | Hoja 7 · junto al HT12D |
| `C6` | 100 nF | Hoja 2 · junto a la placa |
| `C7` | 100 nF | Hoja 7 · junto al CD4050 |

### Lo demás

| Ref | Qué es | Hoja |
|---|---|---|
| `Q1` `Q2` `Q3` | Transistores S8050 del escudo | 6 |
| `D1` … `D4` | Diodos 1N4148 del mando | 8 |
| `B1` | Botón de respaldo del robot | 6 |
| `B2` … `B6` | Los cinco botones del mando | 8 |
| `BT1` | Pack 2S del robot | 1 |
| `BT2` | Las tres AA del mando | 8 |
| `SW1` | Interruptor general (KCD1) | 1 |
| `SW2` | Interruptor del mando | 8 |
| `F1` | Fusible de 3 A | 1 |
| `J1` | Jack de carga 8,4 V | 1 |
| `J2` | Conector del cuello, 12 pines | 4 |
| `M1` `M2` | Motores izquierdo y derecho | 5 |
| `LS1` | Altavoz | 3 |
| `LED1` | El LED RGB del escudo | 6 |

---

## Por qué hay huecos en la numeración

Verás que **no existen `R9` ni `R10`**, y que `U11` y `U12` están fuera de orden.

- **`R9` y `R10` eran el divisor de 10 k/20 k** que protegía `VT`. Cuando el bloque de RF volvió a 5 V con el CD4050, ese divisor dejó de hacer falta y se borró. Los números no se reutilizan: si mañana alguien ve «R9» en un apunte viejo, no va a confundirla con otra pieza.
- **`U11` (regulador) y `U12` (CD4050)** se añadieron después de numerar todo lo demás, y KiCad los puso al final. El número no indica orden ni importancia.

Esa es la regla: **la referencia es un nombre, no una posición.** Nunca se renumera al mover una pieza, porque rompería la trazabilidad con la lista de compra y con cualquier nota anterior.

---

## Cómo se usan en la mesa

1. En la hoja, localizas la pieza por su referencia (`R3`).
2. En esta tabla, ves qué es y de qué valor.
3. En la [[Lista de componentes]], ves si la tienes comprada o falta.
4. En la placa, la identificas por el valor impreso: una resistencia con franjas naranja-naranja-marrón es de 330 Ω, no de 150; la de 150 es marrón-verde-marrón.

> [!tip] La costumbre que ahorra horas
> Cuando algo falle, anota **la referencia, no la descripción**: «C4 caliente» dice más que «un condensador caliente», y con la hoja delante se resuelve en un minuto.

---

## Referencia, valor y etiqueta, juntos

En la hoja 6, mirando la cadena del color rojo del escudo:

```
5 V ── LED1 (dado rojo) ── R3 (150 Ω) ── Q1 (S8050) ── masa
                              ▲
                       la etiqueta de ese cable es LR
```

- **`LED1`** es el LED RGB entero: los tres colores viven en la misma cápsula.
- **`R3`** es una resistencia concreta: la del rojo. `R4` es la del verde y `R5` la del azul.
- **`Q1`** es el transistor del rojo.
- **`LR`** es el nombre del cable entre el dado y la resistencia. Ese nombre es el que verías en el netlist.

Con eso ya puedes leer cualquier hoja sin dudar de qué pieza te están hablando.
