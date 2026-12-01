# Lista de compra: Robot asistente Learning Kids
## Por categoría, complejidad y consideraciones de material

**Versión:** 1.0 — documento de apoyo para la compra de hardware  
**Fuente:** Propuesta técnica "Robot asistente para Learning Kids" v1.0  
**Presupuesto objetivo:** $1,500–$3,000 MXN (hardware)  
**Decisión:** Escenario B — móvil sin brazos, con **control inalámbrico RF 433 MHz** y **pantalla TFT 3.5" como cara en cabeza-bola** (ver §2). Este documento ordena los materiales por categoría y complejidad para ejecutar la compra y mostrar los niveles de riesgo por si hay que recortar más.

---

## 1. Criterios de complejidad

| Nivel | Significado | Qué implica |
|---|---|---|
| **Baja** | Integración directa | Pocos ajustes eléctricos; no condiciona el movimiento ni la seguridad mecánica |
| **Media** | Requiere dimensionamiento | Depende de tensiones, corrientes o ubicación física; validación antes de comprar |
| **Alta** | Condiciona movimiento y seguridad | Define la libertad de movimiento, los picos de corriente y los riesgos físicos |

**Regla de decisión:** un nivel de complejidad *Alta* solo se compra si la función de movimiento correspondiente entra en la versión 1. Si se reduce la movilidad, sus componentes asociados se eliminan también (y con ellos sus riesgos).

---

## 2. Recomendación de compra: Escenario B (móvil sin brazos)

**Contexto:** 2 semanas para desarrollar el prototipo + tiempo de envío de los componentes + el montaje final será en **protoboard sin soldar** (conexiones temporales, más sensibles a la vibración).

### 2.1 ¿Por qué este escenario?

| Escenario | Veredicto con 2 semanas + envío + proto sin soldar |
|---|---|
| A. Completo | ❌ Mayor probabilidad de no terminarse: brazos = fabricar estructura a mano, regulador extra, calibración y sincronización de gestos, todo sobre proto sin soldar (más conexiones que fallan). |
| **B. Móvil sin brazos** | ✅ **Elegido.** Conserva lo que hace que sea un robot (se mueve, gira, saluda girando) y elimina el sistema secundario más laborioso. El saludo se sustituye con un giro + patrón de LED. |
| C. Estático con brazos | ❌ Ahorra motores, pero se compra un kit móvil que no se usa y la fabricación de brazos roba días; un robot que no se mueve pierde el diferencial en la demo. |
| D. Mínimo | ⚠️ Es el **plan de contingencia**, no el plan principal: si los motores fallan hacia el día 12, la demo se degrada a voz + LED y aún así funciona. |

Razones clave:

1. **Se degrada limpiamente:** B → D es un recorte natural (desconectar los motores). A y C no: si falta tiempo, ya se invirtió en brazos que no se usarán.
2. **Proto sin soldar + vibración:** los motores son la principal fuente de vibración. Con B solo hay que mecanizar bien el driver (los motores van a sus bornes de tornillo, no a la protoboard) y fijar la placa al chasis. Con A se agregan 2 servos que también vibran y tiran de los cables.
3. **Los servos probablemente ya vienen en el kit:** recortarlos no ahorra dinero real, ahorra **tiempo de integración**, que es el recurso escaso.
4. **El audio nunca se toca:** es el núcleo del valor educativo (preguntar y escuchar) y es de complejidad baja.

**Regla de brazos:** los servos del kit quedan como *mejora opcional* para el final (ver §2.2, días 12-14): solo se montan si para el día 11 todo lo demás funciona. Si no, quedan para la versión 2.

### 2.2 Plan de 2 semanas (el envío es el camino crítico)

| Cuándo | Qué hacer |
|---|---|
| **Hoy** | Pedir los componentes. Si el envío supera 4-5 días, comprar local (Mercado Libre/Amazon con entrega rápida) aunque cueste un poco más: no se pueden perder 7 días esperando. |
| **Días 1-3** *(mientras llega el envío)* | Backend en Node.js con respuestas simuladas (transcripción/IA/TTS simuladas); probar el prompt y el material docente con preguntas reales. Todo esto es software, no necesita hardware. |
| **Días 4-6** | Ensamblaje mecánico, motores, parada física, corte del panel frontal de la cabeza (cara circular) y comandos locales (`AVANZAR`, `GIRAR`, `DETENER`). |
| **Días 7-8** | Audio I2S (INMP441 + MAX98357A), mando/receptor RF 433 MHz, pantalla TFT con las expresiones de la cara y estados de LED. |
| **Días 9-11** | Integración robot ↔ backend y medición de latencia. |
| **Días 12-14** | Pruebas, incidencias y demo. |
| **Stretch (solo si el día 11 todo funciona)** | Montar los servos del kit como brazos. Si no, se quedan para la versión 2. |

### 2.3 Recomendaciones para proto sin soldar

- Los motores van **a los bornes de tornillo del driver**, nunca a la protoboard; en la protoboard solo va señal lógica.
- GND común entre módulos, pero la corriente de motores por su propio camino (no por pistas ni cables de señal).
- Fijar la protoboard al chasis y sujetar cables con nylon o silicón: la vibración suelta los jumpers.
- Validar cada subsistema por separado antes de integrar (un fallo de audio debe poder distinguirse de un fallo de red).
- Preparar la frase de contingencia del prototipo: *"No encuentro esa información en el material de tu clase"* debe funcionar también si el robot no se puede mover.

## 3. Niveles de libertad de movimiento

> **Decisión:** Escenario B — móvil sin brazos (ver §2).



| Escenario | Movimiento incluido | Qué se recorta | Impacto en presupuesto | Trade-off educativo |
|---|---|---|---|---|
| **A. Completo** | Avance/retroceso/giro + 2 brazos con saludo | Nada | Referencia: $2,250–$2,970 MXN | Máxima interacción física |
| **B. Móvil sin brazos** ✅ *(recomendado, ver §2)* | Avance/retroceso/giro; el "saludo" se hace girando la base y con el LED | 2 servos + material de brazos | Ahorro solo si los servos no vienen en el kit ($150–$350 MXN aprox.)* | Pierde gestos de brazos; conserva desplazamiento |
| **C. Estático con brazos** | Brazos y saludo; sin desplazamiento (base fija o ruedas sin motor) | Chasis motorizado + driver + sensor de distancia | Ahorro potencial mayor: la base con motores es el rubro más caro ($1,700–$2,000 MXN del kit)* | Pierde "robot móvil"; conserva gesto y voz |
| **D. Mínimo (interfaz de voz)** | Solo voz + LED + mando inalámbrico, sin actuadores | Movilidad y brazos | Ahorro máximo, requiere rehacer la selección de kit* | Presencia física sin desplazamiento ni gestos |

\* *Los ahorros son estimaciones de planificación; confirmar con cotizaciones reales antes de comprar. El precio de los MG90S y del kit varía mucho según el vendedor.*

**Reducir libertad de movimiento también puede hacerse por firmware (sin quitar hardware):** limitar los comandos permitidos a `SALUDAR` y `DETENER`, o restringir `AVANZAR` a desplazamientos cortos sobre un área acotada. Es la opción más barata y reversible, pero no ahorra corriente ni complejidad eléctrica.

---

## 4. Listas por categoría y complejidad

### 4.1 Categoría A — Control principal | Complejidad: **Media**

| Componente | Cant. | Complejidad | Consideraciones de compra |
|---|---:|---|---|
| Placa ESP32 o ESP32-S3 | 1 | Media | Si el kit ya incluye uno compatible, reutilizarlo (evita $0–$250 MXN). Para diseño nuevo, preferir **ESP32-S3 DevKitC-1** por mejor soporte de audio digital I2S. El modelo de IA **no** se ejecuta aquí: solo hardware y comunicación. Verificar que los pines no estén reservados por la base. |

- Todos los escenarios (A–D) lo incluyen: es el único componente no negociable de la electrónica.

### 4.2 Categoría B — Movilidad de la base | Complejidad: **Alta** *(solo escenarios A y B)*

| Componente | Cant. | Complejidad | Consideraciones de compra |
|---|---:|---|---|
| Base robótica (chasis elegido: acrílico 2 niveles, 14×14×6.5 cm) | 1 | Alta | Incluye 2 motores TT, ruedas, rueda de giro y portapilas. **Confirmar el contenido antes de pagar**: ¿incluye driver L298N? ¿ESP32? Verificar voltaje nominal de los motores y del portapilas. |
| Driver de motores (p. ej. L298N) | 1 | Alta | Solo si el chasis no lo incluye (~$40–80 MXN). El L298N tiene **pérdida de tensión**; con los motores TT es aceptable. Si el kit incluye otro driver, revisar su esquema y no aplicar el mapa de pines propuesto sin comprobarlo. |
| Sensor ultrasonido HC-SR04 | 1 | Media | Solo hace falta si el robot se mueve (escenarios A/B). Alimentación 5 V, **ECHO con divisor de tensión** (puede llegar a 5 V; GPIO 34 es solo entrada). Detección solo frontal: no sustituye la supervisión adulta. |

- Con la movilidad se heredan además: parada física, límites de velocidad, comandos validados y cubierta de ruedas/engranajes (ver §7 Checklist).

### 4.3 Categoría C — Brazos y gestos | Complejidad: **Media-Alta** *(solo escenarios A y C)*

| Componente | Cant. | Complejidad | Consideraciones de compra |
|---|---:|---|---|
| Servomotores pequeños (p. ej. MG90S) | 2 | Media-Alta | **Primer candidato a recortar.** No alimentarlos desde el pin de 3V3: requieren regulador propio. Picos de corriente al moverse pueden reiniciar la placa si la fuente es justa. Precio a cotizar (~$80–$200 MXN c/u, estimación). |
| Material para brazos | 1 conjunto | Baja | Brazos **ligeros**: el par del servo es limitado; brazos pesados provocan bloqueos y consumo alto. Solo si se activa el stretch (guía §4.3). |

### 4.4 Categoría D — Audio (voz) | Complejidad: **Baja** *(todos los escenarios)*

| Componente | Cant. | Complejidad | Consideraciones de compra |
|---|---:|---|---|
| Micrófono digital INMP441 | 1 | Baja | Captura por I2S (referencia: SCK GPIO 26, WS GPIO 25, SD GPIO 33; L/R a GND). Verificar compatibilidad de 3V3. Probar ruido ambiente del aula al elegir ubicación. |
| Amplificador I2S MAX98357A | 1 | Baja | Comparte relojes I2S con el micrófono (BCLK/WS) pero **datos independientes** (DIN GPIO 22). Requiere 5 V estable. |
| Altavoz 4 Ω | 1 | Baja | Conectar **solo** a la salida diferencial SPK+/SPK− del amplificador, nunca a un GPIO. Potencia según el kit/espacio disponible. |

- La categoría D es el núcleo del valor educativo (preguntar y escuchar). **No se recorta en ningún escenario.**

### 4.5 Categoría E — Interfaz y estado | Complejidad: **Baja-Media** *(todos los escenarios)*

| Componente | Cant. | Complejidad | Consideraciones de compra |
|---|---:|---|---|
| Mando inalámbrico RF 433 MHz (emisor) | 1 | Media | Mando de fábrica de 1 botón con pila (p. ej. tipo llavero). Es la nueva barrera de privacidad: el audio solo se captura al pulsarlo. Verificar frecuencia 433.92 MHz compatible con el receptor. |
| Receptor RF 433 MHz (superheterodyne, p. ej. RX480E/SYN480R) | 1 | Media | Datos al GPIO 32 con pull-up. Requiere antena de ~17 cm alejada de motores y driver. Los módulos baratos llegan con ruido: probar en la mesa (etapa F2) antes de ensamblar. |
| Botón físico de respaldo | 1 | Baja | Cableado en **paralelo** al mismo GPIO 32: si el RF falla en la demo, se puentean los pines y el robot responde como siempre. |
| LED RGB + resistencias | 1 conjunto | Baja | **Se queda en el robot** (no en el mando): estados azul grabando, amarillo procesando, verde respuesta lista, rojo error. Resistencias 220–330 Ω. La parada de emergencia también permanece en el robot. |
| Pantalla TFT ST7796S 3.5" (320×480, SPI) | 1 | Media | Es la **cara completa** de la cabeza-bola (panel circular con ventana rectangular). SPI en GPIO 16/17/15/13/14; driver ST7796 con librería TFT_eSPI; ~$212 MXN. Verificar pines soldados y lógica 3.3 V. |

### 4.6 Categoría F — Alimentación | Complejidad: **Media-Alta**

| Componente | Cant. | Complejidad | Consideraciones de compra |
|---|---:|---|---|
| Batería protegida + portapilas | 1 conjunto | Media-Alta | Confirmar voltaje y configuración del portapilas del kit **antes** de conectar la placa. Protección obligatoria. |
| Regulador 5 V (p. ej. 3 A como punto de partida) | 1 | Media-Alta | Dimensionar según consumo simultáneo de servos + amplificador (escenario A/C). Si no hay servos (B/D), puede reducirse. Verificar corrientes reales. |
| Interruptor general, fusible, conectores, cableado | 1 conjunto | Media | Cortar energía total es requisito de seguridad. Cubrir terminales. |

- **Separar ramas:** lógica (5 V/3.3 V) vs. motores (7.4–12 V típico). Compartir GND, pero **la corriente de los motores no debe circular por pistas o cables de señal**.

### 4.7 Categoría G — Estructura y acabado | Complejidad: **Baja**

| Componente | Cant. | Complejidad | Consideraciones de compra |
|---|---:|---|---|
| Cabeza-bola (material de la cara y cubierta) | 1 conjunto | Baja | Recipiente redondo plástico de ~12–14 cm (o media esfera) + panel frontal circular de ~11–12 cm con ventana para la pantalla de 3.5". Protege los terminales y da identidad al robot. ~$60–150 MXN (guía §4.2, renglón 20). |
| Tornillería y fijaciones | — | Baja | Incluir margen: los kits suelen traer poco material de sujeción. |

---

## 5. Resumen de compra por escenario

> **Decisión de compra: Escenario B** (ver §2) — se compran las categorías A, B, D, E, F y G; los servos del kit quedan como mejora opcional.

| Escenario | Comprar sí | Comprar no | Rubro eliminado |
|---|---|---|---|
| **A. Completo** | Todo lo anterior | — | — |
| **B. Móvil sin brazos** | A, B, D, E, F, G | C (servos + brazos) | $150–$350 MXN aprox.* |
| **C. Estático con brazos** | A, C, D, E, F, G | B (base motorizada + driver + HC-SR04) | Parte del kit $1,700–$2,000 MXN* |
| **D. Mínimo** | A, D, E, F (reducido) | B y C | Máximo ahorro; rehacer selección de kit |

\* *Estimaciones de planificación, no cotizaciones. Confirmar qué incluye el kit antes de comprar: si incluye ESP32 o actuadores que luego no se usan, conviene negociar o elegir otro kit.*

**Gasto fijo en todos los escenarios:** ESP32, audio (micrófono + amplificador + altavoz), control RF 433 MHz (mando + receptor), pantalla TFT 3.5", LED, batería/protección, cableado ≈ **$740–$1,190 MXN** (ajustado con control inalámbrico y pantalla; referencia: propuesta §7.2), más la base solo si hay movimiento.

**Gastos no incluidos:** consumo de APIs (voz e IA), alojamiento del backend y conexión a Internet — estimar por separado.

---

## 6. Impacto de recortar movimiento en el proyecto

| Si se elimina... | Se simplifican... |
|---|---|
| Movilidad de la base (C/D) | Etapa 2 (ensamblaje y movimiento), Etapa 6 (coordinación de voz y movimiento), criterios de aceptación de movimiento/frenado, detección de obstáculos, riesgo de pellizcos y caídas, dimensionamiento de la batería y del regulador |
| Brazos (B) | Servos, regulador dedicado, material de brazos, gestos; el saludo se sustituye por giro + LED |
| Nada (A) | Se mantiene todo el plan de 7 etapas; máxima complejidad de pruebas |

**Consecuencia pedagógica a vigilar:** la propuesta advierte que no debe asumirse que la presencia de un robot garantiza mejores resultados; en escenarios C y D la interacción física se reduce a voz + luces (+ gestos en C), por lo que conviene validar la motivación con los estudiantes antes de invertir en la base motorizada.

---

## 7. Checklist antes de pagar

1. ✔ **Escenario definido: B — móvil sin brazos** (ver §2).
2. Confirmar el contenido exacto del kit: ¿ESP32? ¿driver? ¿servos? ¿batería? ¿HC-SR04?
3. Comprar mando y receptor RF 433 MHz **juntos y compatibles** (~$50–120 MXN) y probarlos en la mesa antes de ensamblar.
4. Verificar la **pantalla TFT 3.5" (ST7796S)**: pines soldados, lógica 3.3 V, precio con envío (~$212 MXN).
5. Verificar tensiones y corrientes: motores, amplificador, regulador.
6. Comprobar compatibilidad de pines del ESP32 real (incluidos pines reservados por la base; GPIO 32 = datos del receptor).
7. Cotizar con envío; mantener el techo de **$3,000 MXN** con reserva de $150–$250.
8. Confirmar que los módulos de audio lleguen antes de comprar la estructura (son los de menor disponibilidad).
9. Recordar: **no cargar baterías** con el robot en uso con estudiantes; interruptor general y parada física van en el robot, independientes del mando.
