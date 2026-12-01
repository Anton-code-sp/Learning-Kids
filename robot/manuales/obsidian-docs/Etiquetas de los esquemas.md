# Las etiquetas de los esquemas — qué significa cada nombre

> **Qué es esto:** el diccionario de todos los nombres que aparecen escritos en las nueve hojas, con quién los genera, quién los lee y por qué se llaman así.
> **Base:** [[Esquemas de conexión]] · [[Lectura comentada de los esquemas]]

---

## Primero: qué es una etiqueta y qué no

En los esquemas hay **dos formas** de unir dos pines:

- **Un cable dibujado.** Se ve, se sigue con el dedo, y solo existe dentro de esa hoja.
- **Una etiqueta con un nombre.** No se ve el cable, pero eléctricamente es lo mismo: *todos los pines que llevan la misma etiqueta están conectados entre sí*, aunque estén en hojas distintas.

Por eso el esquema no está lleno de cables: lo que viaja lejos lleva nombre, y lo que está cerca se dibuja.

> [!important] La regla que hace que todo funcione
> **Mismo nombre = mismo cable. Nombres distintos = cables distintos.** No hay excepciones, ni dentro de una hoja ni entre hojas.

### Las tres reglas de nombre

1. **Único.** Si dos redes distintas se llaman igual, se unen sin querer. Ya nos pasó con los dos osciladores del RF.
2. **Sin signos raros.** KiCad no acepta `+` en una etiqueta, así que `5V` se escribe `5V` y no `+5V`.
3. **En mayúsculas y con prefijo del módulo.** `TFT_CS` se lee mejor que `cs2`, y en el netlist se ordenan juntas.

---

## Las familias de etiquetas

### 1 · Alimentación y masas

| Etiqueta | Qué es | Quién la genera | Quién la usa |
|---|---|---|---|
| `VBAT` | 7,4 V del pack, después del interruptor | El pack | L298N (`+12V`) y el regulador |
| `5V` | 5 V regulados | El LM2596 | Placa, audio, pantalla (no), sensor, RF |
| `3V3` | 3,3 V | El regulador de la placa ESP32 | Micrófono, pantalla, CD4050, botón |
| `GND` | Masa del robot | El pack (`P−`) | Todo |
| `VBTX` | 4,5 V de las pilas del mando | Las 3 AA | HT12E y FS1000A |
| `GND_TX` | Masa **del mando** | Las 3 AA | HT12E y FS1000A |

**Por qué hay dos masas.** El mando es un aparato aparte: tiene su pila y no comparte ni un cable con el robot. Si se llamara `GND` igual que la del robot, el esquema afirmaría una conexión que no existe.

**Por qué hay dos positivos.** `VBAT` es la batería del robot; `VBTX` la del mando. El sufijo `TX` viene de *transmisor*.

### 2 · Audio

| Etiqueta | Qué es | Genera | Lee |
|---|---|---|---|
| `BCLK` | Reloj de bits: marca cuándo leer cada bit | ESP32 (GPIO 4) | Micrófono y amplificador |
| `LRC` | Reloj de palabra: marca cuándo empieza cada canal | ESP32 (GPIO 5) | Micrófono y amplificador |
| `MIC_SD` | La voz, en digital | Micrófono | ESP32 (GPIO 6) |
| `AMP_DIN` | La música, en digital | ESP32 (GPIO 7) | Amplificador |
| `Net-(LS1-P)` / `Net-(LS1-N)` | Salida diferencial al altavoz (cable dibujado, sin etiqueta) | Amplificador | Altavoz |

> [!tip] El mismo cable con dos nombres
> El micrófono llama `SCK` y `WS` a los dos relojes; el amplificador los llama `BCLK` y `LRC`. **Son el mismo cable.** La etiqueta toma el nombre del amplificador porque es el que tiene los nombres más estándar. Por eso en la hoja 3 ves los pines del micrófono con etiquetas que no coinciden con su serigrafía: es a propósito.

**Por qué `MIC_SD` y `AMP_DIN` no se llaman igual.** Van en direcciones opuestas. Uno entra a la placa, el otro sale. Comparten reloj, no datos.

### 3 · Pantalla

| Etiqueta | Qué es | Genera | Lee |
|---|---|---|---|
| `TFT_SCK` | Reloj del SPI | ESP32 (GPIO 15) | Pantalla |
| `TFT_MOSI` | Datos que van a la pantalla | ESP32 (GPIO 16) | Pantalla |
| `TFT_CS` | «Este mensaje es para ti» | ESP32 (GPIO 17) | Pantalla |
| `TFT_DC` | «Esto es una orden» o «esto es un píxel» | ESP32 (GPIO 18) | Pantalla |
| `TFT_RST` | Reinicio de la pantalla | ESP32 (GPIO 8) | Pantalla |
| `SDO_SIN_USO` | El pin de vuelta: va al cable del cuello (J2.9), pero no al ESP32 | Pantalla | Nadie en la placa |

**Por qué las cinco llevan `TFT_`.** Son cinco cables que van al mismo sitio y todos empiezan por lo mismo: en el netlist salen juntos y en la placa se etiquetan rápido.

`SDO_SIN_USO` existe solo para dejar constancia de que ese pin se miró y se decidió no usarlo. Es más honesto que dejarlo en blanco.

### 4 · Motores

| Etiqueta | Qué es | Genera | Lee |
|---|---|---|---|
| `IN1` … `IN4` | Sentido de giro de cada rueda | ESP32 (GPIO 9–12) | L298N |
| `ENA` / `ENB` | Velocidad de cada rueda (PWM) | ESP32 (GPIO 13 y 14) | L298N |
| `Net-(M1-A)` | Un borne del motor izquierdo (sin etiqueta; cable dibujado) | L298N | Motor |

**Por qué `IN1` y no `MOTOR1_A`.** Son los nombres impresos en la placa del driver. Cuando tengas el módulo en la mano, lees `IN1` y buscas `IN1`.

### 5 · Sensores y escudo

| Etiqueta | Qué es | Genera | Lee |
|---|---|---|---|
| `TRIG` | «Manda un pulso de sonido» | ESP32 (GPIO 1) | HC-SR04 |
| `ECHO` | «Ya volvió el eco» | HC-SR04 | ESP32 (GPIO 39) |
| `LED_R` / `LED_G` / `LED_B` | Encender cada color del escudo | ESP32 (GPIO 47, 21, 2) | Bases de los transistores |
| `BTN` | Botón de respaldo | El pulsador | ESP32 (GPIO 3) |
| `RF` | «Hay una trama válida del mando» | CD4050 | ESP32 (GPIO 40) |

**Por qué `ECHO` no lleva prefijo.** Es el único sensor de distancia del robot; no hace falta desambiguar.

### 6 · Radiofrecuencia

Aquí hay cuatro nombres que empiezan por `RF` y es donde más fácil te vas a confundir:

| Etiqueta | Qué es | Dónde vive |
|---|---|---|
| `RF_DATA` | La señal **en bruto** que sale del receptor | Solo hoja 7, del receptor al HT12D |
| `RF_D8` … `RF_D11` | Los **cuatro bits** ya decodificados y bajados a 3,3 V | Hoja 7 → hoja 2 |
| `RF` | El aviso de **trama válida** (`VT`) | Hoja 7 → hoja 2 |
| `RF_TX` | La señal **que el mando transmite** | Solo hoja 8, del HT12E al FS1000A |

Y dentro de las hojas del mando:

| Etiqueta | Qué es |
|---|---|
| `TE` | «Transmite ahora». En alto, el mando calla; en bajo, transmite |
| `AD8` … `AD11` | Los cuatro bits **del mando**, antes de convertirse en radio |
| `Net-(R17-A)` / `Net-(R17-B)` | Los dos pines del oscilador **del receptor**, con 51 k (sin etiqueta) |
| `Net-(R16-A)` / `Net-(R16-B)` | Los dos pines del oscilador del **mando**, con 1,1 M (sin etiqueta) |

> [!warning] Por qué los osciladores llevan sufijo
> Se llamaban `OSC1` y `OSC2` en las dos hojas, y al ser globales se unieron: los dos osciladores quedaron en paralelo y el mando dejó de funcionar. Ahora ninguno de los dos lleva etiqueta: el receptor usa `Net-(R17-A/B)` y el mando `Net-(R16-A/B)`. R16 y R17 van directos entre sus pines. Es el ejemplo perfecto de una etiqueta que une lo que no debía.

**La cadena completa, en orden:**

```
botón → AD8..AD11 → HT12E → RF_TX → antena del mando
                                            ↓  (por el aire)
antena del robot → receptor → RF_DATA → HT12D → RF_D8..RF_D11 y RF → placa
```

---

## Los nombres que no son etiquetas

En el netlist vas a ver redes como `Net-(BT1-P+)` o `Net-(Q1-B)`. **No son etiquetas**: son nombres automáticos que KiCad inventa cuando dos pines están unidos por un cable pero nadie les puso nombre. Significa «este cable existe y funciona, pero no tiene nombre propio».

Aparecen donde el circuito se dibuja con cables: la cadena de potencia, los motores y las tres cadenas del escudo. Es correcto que estén así: solo se nombra lo que viaja lejos.

---

## Cómo comprobar que una etiqueta está bien

Tres comprobaciones rápidas, sin abrir KiCad:

1. **¿Aparece en dos hojas?** Si sí, es una red que viaja: tiene que estar en las dos puntas.
2. **¿Aparece una sola vez?** Entonces es un cable suelto o un error. En este proyecto solo pasa con `SDO_SIN_USO`, y es a propósito.
3. **¿El nombre dice a dónde va?** `TFT_CS` sí. `CS2` no. El nombre es para el que va a depurar a las once de la noche.

---

## Tabla de memoria rápida

| Si ves… | Es… |
|---|---|
| `5V`, `3V3`, `VBAT` | energía |
| `GND` | la masa del robot |
| `GND_TX`, `VBTX` | el mando, que es otro aparato |
| `TFT_…` | pantalla |
| `MIC_…`, `AMP_…`, `BCLK`, `LRC` | audio |
| `IN1`–`IN4`, `ENA`, `ENB` | motores |
| `LED_…` | escudo del pecho |
| `RF_…` | radio |
| `AD8`–`AD11`, `TE`, `RF_TX` | el mando por dentro |
| `OSC…_RX`, `OSC…_TX` | los osciladores, uno por aparato |
