# Guía de ensamble y distribución — robot Learning Kids

> **Qué resuelve:** pasar de las piezas compradas a un robot armado que se vea como el diseño integral, con cada módulo en un lugar fijo, sin componentes encimados y con acceso para probar, cargar y desarmar.
>
> **Base:** `../../compras/guia_compra.md` (etapas F2–F6) · [[Lista de componentes]]
> **Piezas imprimibles:** `../../mecanica/imprimibles/` (STL y STEP) · modelo `../../mecanica/Piezas_imprimibles.FCStd`
> **Sustituye:** la tabla de posiciones de `../../../docs/archivo/guia_armado_reemplazada.md` (el modelo 3D tenía la pantalla y el altavoz atravesados y el driver colgando).
> **Plano:** ![[plano_distribucion.png]]

**Convención de coordenadas:** origen en el centro de la placa inferior, visto desde arriba. `x+` derecha, `y+` atrás, `y−` **frente (la cara)**, `z` altura desde el piso. Todo en milímetros.

---

## 1. Las siete decisiones que definen el armado

| # | Decisión | Por qué | Qué implica al armar |
|---|---|---|---|
| 1 | **Peso abajo, electrónica arriba** | La cabeza Ø150 sube el centro de gravedad; la batería abajo lo compensa | Batería entre placas, centrada; nada pesado en la cabeza salvo la pantalla |
| 2 | **El L298N va sobre la tapa, no entre placas** | Mide 27 mm más ~10 mm de bornes y entre placas hay 30 mm: no entra con cables | Driver atornillado a la tapa, bornes hacia los lados, cables de motor por los costados |
| 3 | **La protoboard va elevada 16 mm** | Los cuatro separadores M3 de la placa tienen la cabeza justo donde caería la placa de pruebas | Cuatro patas de nylon en (±39, ±16); debajo quedan 16 mm para el regulador y los cables |
| 4 | **El regulador LM2596 va debajo de la protoboard** | No hay superficie libre en la tapa y así queda protegido | Se ajusta a 5,00 V **antes** de montarlo y se sella el potenciómetro |
| 5 | **El altavoz va en el cuerpo, no en la cabeza** | La cabeza debe quedar liviana y el sonido tiene que salir hacia el frente | Rejilla en el pecho, altavoz detrás, con junta de espuma |
| 6 | **Cabeza esfera Ø150 impresa, en dos mitades** | La pantalla de 3,5" necesita una cara plana mayor que su PCB (95 × 59 mm) | Cara plana a `y = −40`; marco de Ø121,6 con ventana 76 × 51,5 y 3 M3; orejas a los costados |
| 7 | **Cuerpo impreso Ø139 × 53 mm con espalda plana** | Tapa el protoboard y el driver, y da el volumen del diseño | Se quita con 4 tornillos; lleva escotilla USB, rejilla y escudo del LED |

> [!note] Lo que no cambia respecto al plan
> Chasis acrílico, ESCENARIO B sin brazos, control por RF 433 MHz, montaje sin soldar (solo se sueldan **headers** de módulos) y los comandos `AVANZAR / RETROCEDER / GIRAR_IZQUIERDA / GIRAR_DERECHA / SALUDAR / DETENER`.

---

## 2. Cómo leer el plano

| Vista | Qué muestra |
|---|---|
| **A · tapa superior** | Todo lo que va sobre la placa de arriba: protoboard y módulos, driver, receptor RF, regulador debajo y la proyección de la cara |
| **B · entre placas** | Lo que va en el hueco de 30 mm: batería, antena, panel trasero y la referencia de motores y ruedas |
| **C · lateral** | El apilado completo: piso, placas, cuerpo impreso y cabeza, con las alturas reales |

**Medidas maestras:** cuerpo Ø139 · cabeza Ø150 · altura total 273 mm · hueco entre placas 30 mm · cara plana Ø127 a `y = −40` · hueco del cuello Ø72 · fondo total 169 mm con el sensor.

![[render_armado.png]]
*Ensamblaje en FreeCAD: `../../mecanica/Armado_Robot_v2.FCStd`. El chasis es la geometría real; los módulos son envolventes con sus medidas comerciales.*

![[render_esqueleto.png]]
*Esqueleto con los STEP reales de `../../mecanica/componentes/`: `Armado_Robot_v3_esqueleto.FCStd`. Cara y pantalla están en su posición final; cuerpo y cabeza quedan ocultos como referencia.*

> **Dos modelos, dos usos:** `v2` verifica volúmenes y holguras; `v3` verifica que las piezas reales entren en su sitio.

![[render_final.png]]
*Robot completo con las piezas imprimibles nuevas (cuerpo, cabeza, cara, orejas, falda y escudo) sobre el esqueleto con STEP reales.*

---

## 3. Inventario por zona

### 3.1 Zona 0 — piso (debajo de la placa inferior)

| Pieza | Tamaño | Centro (x, y, z) | Fijación |
|---|---|---|---|
| 2 motores TT + soportes | 70 × 22 × 18 | (±32,5, −11, 33) | Soportes del kit en las ranuras |
| 2 ruedas motrices | Ø68 × 25 | (±59, 0, 34) | Eje del motor + tornillo de tope |
| 2 ruedas locas Ø25 | 30 × 30 × 44 c/u | (0, −52, 22) y (0, 52, 22) | Soporte impreso a la placa inferior, uno en cada extremo |
| Batería 2S (caja impresa) | 88 × 58 × 22 | (0, 8, 57) | Velcro o abrazadera, **centrada en el eje** |

### 3.2 Zona 1 — entre placas (hueco de 30 mm)

| Pieza | Tamaño | Centro (x, y, z) | Fijación |
|---|---|---|---|
| Panel trasero impreso | 60 × 11 × 30 | (0, 68, 63) | 2 M3 × 10 desde abajo a la placa inferior |
| Interruptor KCD1 | calado 18,0 × 13,2 (bisel real 18,71 × 15,20) | (−16, 69, 63) | Encaje a presión |
| Fusible de panel | Ø12,3 | (0, 69, 63) | Rosca del portafusible |
| Jack de carga | Ø8,3 **radial** (no oblicuo) | (+18, 69, 63) | Tuerca del jack |
| Antena del receptor 433 MHz | 170 × 1 | arco izquierdo, r ≈ 62 | Cinta o clip, **lejos del driver** |
| Cableado de potencia | AWG 22 | canal derecho | Bridas a las ranuras |

### 3.3 Zona 2 — tapa superior (z = 78,75)

| # | Pieza | Tamaño | Centro (x, y) | Altura | Fijación |
|---|---|---|---|---|---|
| 1 | Protoboard 400 pts | 85 × 55 × 9 | (0, −8) | 94,75 – 103,75 | 4 patas de nylon de 16 mm en (±39, ±16) |
| 2 | ESP32-S3 | 63,4 × 27,9 × 12,9 | (0, −20) | sobre la protoboard | Header soldado; USB-C hacia la izquierda, por la escotilla del frente izquierdo |
| 3 | INMP441 | 15 × 15 | (34, −27) | sobre la protoboard | Header del lado de componentes → **puerto acústico hacia arriba** |
| 4 | MAX98357A | 18 × 19 | (33,5, 4) | sobre la protoboard | Header; bornera del altavoz hacia la derecha |
| 5 | LED RGB + 3 R | 15 × 8 | (34, −10) | sobre la protoboard | Cable de 4 hilos al escudo del pecho |
| 6 | LM2596 | 43 × 21 × 14 | (0, −5) girado 90° | 78,75 – 92,75 | 2 tornillos a la placa, **debajo** de la protoboard |
| 7 | L298N | 44,3 × 44,3 × 28,4 | (0, 42) | 78,75 – 107,2 | 4 M3 a la placa (taladros nuevos); la espalda plana del cuerpo le da holgura |
| 8 | Receptor RF 433 | 30 × 15 | (−41, 30) | sobre la tapa | Cinta de doble cara + brida |
| 9 | HC-SR04 | 45 × 18 × 26 | (0, −79) | 53 – 80 | Placa soporte atornillada a la placa inferior; el conector de 4 pines sale por el hueco superior |
| 10 | Altavoz 2" | 50 × 50 × 24 | (0, −49,5) | 79 – 129 | Cuna impresa + junta de espuma |

### 3.4 Zona 3 — cuerpo impreso (z = 78,75 a 132)

| Pieza | Función |
|---|---|
| Cuerpo Ø139 × 53, pared 3 mm | Tapa el protoboard y el driver; tapa superior de 6 mm con hueco Ø72 y 3 torres roscadas **M3 (taladro Ø2,5 × 5,5)** para la cabeza; **4 torres de fijación a la placa** en (±45,3, ±45,3) con taladro Ø3,2 desde abajo; espalda plana con tapa para el driver; rejilla frontal de 21 huecos Ø4; escotilla USB de 15 × 9 mm; hueco Ø14 del escudo |
| Falda inferior (4 esquineros) | 37 × 6 × 30 y 28 × 6 × 30 c/u | Cierra las cuatro esquinas del hueco entre placas; las ventanas de ruedas, sensor y panel dejan libres los lados y el centro |
| Anillo superior Ø139/Ø72 | Recibe la cabeza, deja pasar el cable de la pantalla y aloja las 3 torres roscadas |

### 3.5 Zona 4 — cabeza (z = 132 a 273)

| Pieza | Medida | Nota |
|---|---|---|
| Cabeza Ø150 (dos mitades) | pared 2,5 mm | Corte inferior Ø72 a `z = 132`; cara plana Ø127 a `y = −40`; unión vertical en `y = 0` con brida interior y 4 M3; 2 pines de alineación **a 60°/240° (Ø3,8 en alojamiento Ø4,2)**, fuera del eje de los tornillos |
| Cara plana Ø121,2 × 4,5 | ventana 76 × 51,2 | Tapa el hueco de Ø127 con un bisel blanco de 2,5 mm; 3 M3 a la brida interior; es la **puerta de servicio** de la pantalla |
| Pantalla TFT ST7796S | PCB 94,8 × 59,2 | 6 mm detrás de la cara, pegada con cinta de doble cara |
| Cable de pantalla | 9 hilos + 2 de reserva | Conector de 12 pines en el cuello, con 3 cm de holgura |
| Orejas Ø36 × 6 (2) | vástago Ø9 × 7, asiento esférico R75 | Se pegan en los taladros Ø10 de los costados, a `y = +8` |

### 3.6 Archivos listos para imprimir

Están en `../../mecanica/imprimibles/`, ya orientados con la cara de apoyo en `z = 0`:

| Archivo | Medida (mm) | Orientación | Soportes | Cant. |
|---|---|---|---|---|
| `cuerpo.stl` | Ø139 × 53 | de pie, base en la cama | sí, bajo el anillo de la tapa superior (30 mm de luz) | 1 |
| `cabeza_delantera.stl` | 150 × 141 × 43,6 | cara abajo; el corte y los pines quedan arriba | sí, bajo el anillo interior | 1 |
| `cabeza_trasera.stl` | 150 × 141 × 75 | corte abajo, cúpula arriba | **sí, de árbol dentro de la cúpula** (9.760 mm² a más de 45°) | 1 |
| `cara_pantalla.stl` | Ø121,2 × 4,5 | plana | no | 1 |
| `oreja.stl` | Ø36 × 13 | plana, disco en la cama | no | 2 |
| `falda_inferior.stl` | 4 piezas, alto 29,7, canto superior con chaflán de 1,0 | de pie, en fila | brim, sin soportes | 4 |
| `panel_trasero.stl` | 60 × 12,3 × 29,7 | de pie, base en la cama | no | 1 |
| `soporte_sensor.stl` | 50 × 22 × 29 | de pie | no | 1 |
| `escudo_led.stl` | Ø13,8 × 2 | plana | no | 1 |

> [!warning] Cambios del 30/11/2026 — modelos corregidos
> Se rehicieron las 10 piezas tras una auditoría DFAM. Lo que cambió respecto a la versión anterior: taladros M3 pasantes de Ø2,80 → **roscado Ø2,50**, pines de la cabeza **fuera del eje de los tornillos (60°/240°)**, cara de pantalla **Ø121,2 × 4,5** (entraba 0,31 mm forzada), calado del KCD1 **18,0 × 13,2** (antes el interruptor se caía), jack **radial Ø8,3**, oreja con **vástago de 7 mm y asiento esférico**, falda de **29,7** de alto y **Ø140,7** interior, y las dos piezas que flotaban sobre la cama (`cabeza_delantera`, `cuerpo_alto`) ya apoyan en `z = 0`. Informe completo: `../../auditoria/informe_correcciones.md`.

> [!tip] Ajustes de impresión
> **Perfil de referencia: Ender 3 V3** (cama 220 × 220, altura 250, boquilla 0,4): todas las piezas caben y ninguna pasa de 79 mm de alto. PLA, capa 0,2 mm, 3 paredes, 15–20 % de relleno y 4 capas sólidas. **Soportes de árbol solo donde se indica en la tabla** (cúpula de la cabeza trasera y anillo de la tapa del cuerpo): son zonas interiores que no se ven y sin ellos la cúpula pandea. Brim de 8 mm en el cuerpo y en la mitad delantera de la cabeza: ambos apoyan en un anillo delgado. Cuerpo y cabeza en blanco; falda, orejas y escudo en azul; cara en negro mate. Todo el conjunto pesa unos 353 g (385 g con el cuerpo alto). Los encastres ya traen la holgura calculada en el modelo — **no la añadas en el laminador** (no uses compensación horizontal negativa).

![[render_falda.png]]
*La falda no es un anillo: son cuatro esquineros curvos que quedan entre las ventanas de las ruedas, del sensor y del panel. Se imprimen de pie y con brim.*

**Plan de impresión en la cama de la Ender 3 V3 (220 × 220 mm):**

Los cuatro archivos de `imprimibles/placas/` ya traen las piezas colocadas, separadas y apoyadas en `z = 0`; no hay que recolocar nada en el laminador.

| Cama | Archivo | Contenido | Ocupa |
|---|---|---|---|
| 1 | `placas/placa_1_cuerpo_y_menudos.stl` | cuerpo + panel + soporte del sensor + 2 orejas + escudo | 196 × 173 mm |
| 2 | `placas/placa_2_cabeza_delantera_y_falda.stl` | cabeza delantera + los 4 esquineros de la falda | 180 × 175 mm |
| 3 | `placas/placa_3_cabeza_trasera.stl` | cabeza trasera | 150 × 141 mm |
| 4 | `placas/placa_4_cara_pantalla.stl` | cara de pantalla | 121 × 121 mm |

**Cambios de montaje respecto a la guía sin imprimir:**

1. **Cuerpo:** taladra 4 agujeros Ø3,2 en la placa superior en (±45,3, ±45,3) y atornilla desde abajo con 4 M3 × 10.
2. **Cabeza:** se fija con 3 M3 × 8 desde dentro de la cabeza hacia las torres del cuerpo (se accede quitando la cara). Las dos mitades se unen con 4 M3 × 8 desde la mitad trasera; los pines de alineación entran solos a 60°/240°.
3. **Cara:** 3 M3 × 8 desde el frente hacia la brida interior de la cabeza; la pantalla va pegada por detrás con cinta de doble cara.
4. **Orejas:** una gota de silicón en el vástago de 7 mm; el asiento esférico ya copia la curva de la cabeza, así que apoya en todo el borde. Se pueden quitar sin desarmar.
5. **Falda:** no lleva tornillos; queda aprisionada entre las dos placas acrílicas (29,7 mm de alto en un hueco de 30).
6. **Panel trasero:** 2 M3 × 10 desde abajo de la placa inferior; el interruptor, el fusible y el jack entran a presión en sus calados. El jack es radial: la tuerca asienta plana.
7. **Soporte del sensor:** 2 M3 × 10 desde abajo, en (±15, −60). El HC-SR04 se pega (o se atornilla con M1,6) por sus **4 orificios Ø1,6** a la placa; el hueco superior de 16 × 8 deja libre el conector de 4 pines, que queda dentro del hueco entre placas.

---

## 4. Antes de armar (etapa M0, sobre la mesa)

1. **Inventario.** Extiende las 22 piezas de la lista y marca lo que falta. Bloqueantes hoy: **batería 2S**, **interruptor + fusible**, **cable AWG 22**, **tornillería/sujetadores** y **cabeza impresa**.
2. **Suelda solo headers.** ESP32 (dos tiras, pines hacia abajo), TFT (1 × 9 en la cara de componentes), INMP441 (1 × 6 **del lado de los componentes**, para que al enchufarlo el puerto quede arriba) y MAX98357A (1 × 7). Nada de cables soldados a la placa: el resto sigue siendo protoboard.
3. **Prueba de mesa, módulo por módulo.** Secuencia obligatoria del plan F2:
   - ESP32: parpadeo del LED RGB interno y puerto serie.
   - TFT: patrón de colores y texto; si sale en blanco, revisar `RST`, `DC` y `BL`.
   - INMP441: lectura I2S con tono de voz.
   - MAX98357A + altavoz: tono de 1 kHz.
   - L298N: un motor por borne, avance y reversa, con fuente de mesa.
   - RF: pulsar el emisor y ver el cambio en GPIO.
   - HC-SR04: lecturas estables a 10 y 30 cm.
4. **Ajusta el LM2596 a 5,00 V con carga** (ESP32 conectado o una resistencia de 10 Ω / 2 W). Gira el potenciómetro con destornillador, mide en la salida y sella con una gota de silicón. **No se vuelve a tocar.**
5. **Taladra solo lo indispensable.** Usa las ranuras existentes del acrílico. Si hace falta un agujero nuevo, marca con el módulo como plantilla, perfora a baja velocidad con broca para plástico y pon cinta del otro lado para que no estalle.

> [!warning] Verificación M0
> Cada módulo funciona por separado y el regulador entrega 5,0 ± 0,1 V. **No avances** si algún módulo falla: separar fallas de audio, red y mecánica después es el doble de trabajo.

---

## 5. Orden de ensamble

### M1 · Piso y tracción

1. Atornilla los dos soportes de motor en las ranuras laterales, con los ejes hacia afuera y a la misma altura.
2. Monta los motores y las ruedas. Aprieta el tornillo de tope sobre el eje plano.
3. Fija los **dos soportes de rueda loca** en el eje de la cara: uno al frente (0, −52) y otro al extremo opuesto (0, 52). Las dos locas quedan alineadas con el centro del robot.
4. Regula la altura de cada loca: deben quedar **0,3–0,5 mm más altas** que las ruedas motrices. Así el peso cae sobre las motrices (tracción) y las locas solo evitan que el robot se vuelque al acelerar o frenar.
5. Suelda 15 cm de cable a cada motor (es la única soldadura fuera de los headers), trenza cada par y etiqueta `M1` / `M2`.
6. Apoya el robot en la mesa: debe descansar en las dos ruedas motrices, sin balanceo, y las locas tocar solo al inclinarlo.

> **Cómo debe verse:** las dos ruedas sobresalen lo mismo a cada lado; las dos locas quedan en la línea central, una en cada extremo, y no se ven torcidas.
> **Verificación:** empuja el robot de lado; no debe arrastrar ni rozar. Con los motores apagados, empújalo hacia adelante: las ruedas deben girar, no patinar.

### M2 · Hueco entre placas

1. Pega la caja 2S a la placa inferior con velcro o abrazadera, centrada en el eje de las ruedas. El conector hacia atrás.
2. Atornilla el **panel trasero** impreso con 2 M3 × 10 desde abajo de la placa inferior. El interruptor va a la izquierda, el fusible al centro y el jack de carga a la derecha; los tres entran a presión en sus calados. Es la parada física obligatoria del §2.4 del plan.
3. Pega la **antena** de 17 cm al arco izquierdo, a ras de la placa y separada del driver. No la enrolles ni la cruces con el cable de motores.
4. Rutea el cable de potencia por el **canal derecho**, con bridas cada 40 mm. Deja 5 cm de sobra en cada extremo.

> [!warning] Verificación M2
> Con el interruptor en OFF no hay continuidad entre batería y driver. Antes de conectar, mide con el multímetro en modo continuidad: un corto aquí quema el pack.

### M3 · Tapa y electrónica

1. Atornilla las **4 patas de nylon de 16 mm** desde abajo en (±39, ±16). Comprueba que la protoboard queda horizontal y que las cabezas de los separadores no la toquen.
2. Pega o atornilla la protoboard a las patas. Los buses de alimentación quedan a los lados largos.
3. Fija el **LM2596 debajo**, girado 90°, en (0, −5), con 2 tornillos M3. Sus cables de entrada salen hacia atrás y los de salida suben a los buses.
4. Enchufa el **ESP32** en (0, −20) con los dos USB-C hacia la izquierda, apuntando a la escotilla del frente izquierdo. Deja libre el pin del botón de respaldo.
5. Enchufa el **INMP441** volteado en (34, −27): el puerto acústico debe mirar hacia arriba y quedar libre.
6. Enchufa el **MAX98357A** en (33,5, 4) con la bornera hacia la derecha.
7. Arma el **LED RGB** con sus tres resistencias en (34, −10) y saca un pigtail de 25 cm rotulado `R`, `G`, `B`, `GND`.
8. Atornilla el **L298N** en (0, 42). Bornes de motor hacia los lados; el header de lógica hacia el frente.
9. Pega el **receptor RF** en (−41, 30) con doble cara y una brida.
10. Conecta los motores a los bornes del driver **antes** de cerrar el cuerpo.

> **Cómo debe verse:** una sola placa de pruebas con cuatro módulos alineados, cables cortos y ningún módulo montado sobre otro.
> **Verificación:** presiona cada módulo hacia abajo; ninguno se hunde ni se mueve más de 1 mm. Mueve el robot 10 cm: ningún jumper se sale.

### M4 · Cuerpo impreso, altavoz y escudo

1. Presenta el cuerpo sobre la placa **sin tornillos**: debe entrar justo y no tocar la protoboard ni el driver. Marca con lápiz los 4 taladros de las torres.
2. Taladra Ø3,2 en esas marcas, a baja velocidad y con cinta del otro lado del acrílico.
3. Pega la **junta de espuma** de 2 mm en el marco del altavoz y atornilla el altavoz a su cuna, mirando al frente, a 5 mm de la rejilla.
4. Pasa el pigtail del LED y encaja el **escudo** en el hueco Ø14 del frente; una gota de silicón por dentro.
5. Atornilla el cuerpo **desde abajo** con 4 M3 × 12: la cabeza del tornillo queda bajo la placa y la torre impresa arriba.
6. Coloca la **falda inferior** con sus ventanas sobre las ruedas y la ventana frontal sobre la placa del sensor. Atornilla la placa a la placa inferior con 2 M3 y pega el HC-SR04 por sus 4 orificios; el conector de 4 pines sale por el hueco superior de la placa, hacia el interior.

> **Verificación:** con el cuerpo puesto, el interruptor se acciona sin herramientas, la escotilla USB deja entrar el cable y la falda no roza las ruedas al girar.

### M5 · Cabeza

1. Imprime las dos mitades, la cara y las dos orejas (ver §3.6). Lija la ventana y pinta el interior de negro mate.
2. Une las mitades: 2 pines de alineación y 4 M3 × 12 **desde atrás** (los taladros de la mitad trasera van avellanados).
3. Apoya la cabeza en el anillo Ø72 y gírala hasta que el bisel quede uniforme en todo el contorno.
4. Atornilla **3 M3 × 10 desde dentro de la cabeza** hacia las torres del cuerpo. Los taladros quedan al fondo, accesibles por la abertura de la cara.
5. Pega la **pantalla** por detrás de la cara con cinta de doble cara, centrada en la ventana, con el cable hacia la derecha.
6. Pasa el cable por el cuello, pon el **conector de 12 pines** a 3 cm y conéctalo.
7. Cierra la **cara** con 3 M3 × 10 desde el frente.
8. Pega las **orejas** con una gota de silicón en los taladros Ø10 de los costados.

> **Cómo debe verse:** la cara perfectamente vertical, centrada y sin escalón; el bisel blanco de 2,5 mm parejo; el cable no asoma por la ventana.
> **Verificación:** gira la cabeza a tope en ambos sentidos; el cable no se tensa ni roza el filo del cuello. Sacude suave: la cabeza no se mueve.

### M6 · Ruteo y etiquetado

1. **Canal izquierdo:** señales (I2S, SPI de la pantalla, RF, sensor). **Canal derecho:** potencia (batería, driver, regulador).
2. Etiqueta **los dos extremos** de cada cable con cinta o termocontráctil: `SCK`, `WS`, `SD`, `BCLK`, `LRC`, `DIN`, `IN1`…`IN4`, `ENA`, `ENB`, `TRIG`, `ECHO`, `RF`, `5V`, `GND`.
3. Sujeta los cables a las ranuras de la placa con bridas. Nada colgando dentro del hueco.
4. Deja un **lazo de servicio** de 30 mm en el cuello y otro de 20 mm en el panel trasero.

### M7 · Encendido y prueba final

1. Sin batería: continuidad entre `5V` y `GND` (no debe pitar) y entre `7,4 V` y `GND`.
2. Enciende con la fuente de mesa limitada a 500 mA. Debe quedar por debajo de 300 mA en reposo.
3. Sube el límite a 2 A y prueba: pantalla, audio, motores, sensor, RF.
4. Con batería: mide 5,0 V en el bus con todo encendido; si cae por debajo de 4,7 V, el pack o el fusible están flojos.
5. Corre la prueba completa del plan F6: pregunta → respuesta hablada → giro de saludo.

---

## 6. Cableado

| # | Desde | Hasta | Cable | Largo | Canal |
|---|---|---|---|---|---|
| 1 | Batería + | Fusible → interruptor → bus + | Rojo 22 AWG | 15 cm | Derecho |
| 2 | Bus + | L298N `+12V` | Rojo 22 AWG | 12 cm | Derecho |
| 3 | Bus + | LM2596 `IN+` | Rojo 22 AWG | 10 cm | Derecho |
| 4 | LM2596 `OUT+` | Bus 5 V de la protoboard | Rojo 24 AWG | 12 cm | Centro |
| 5 | Batería − / LM2596 `OUT−` / L298N `GND` | Estrella de masa única | Negro 22 AWG | 20 cm | Derecho |
| 6 | L298N `OUT1/OUT2` | Motor izquierdo | Par trenzado | 12 cm | Izquierdo |
| 7 | L298N `OUT3/OUT4` | Motor derecho | Par trenzado | 12 cm | Derecho |
| 8 | ESP32 GPIO | L298N `IN1–IN4`, `ENA`, `ENB` | Dupont 6 hilos | 22 cm | Izquierdo |
| 9 | ESP32 `3V3` | TFT `VCC`, `BL` | Dupont | 30 cm | Cuello, derecha |
| 10 | ESP32 | TFT `SCK/MOSI/CS/DC/RST` | Dupont 5 hilos | 30 cm | Cuello, derecha |
| 11 | ESP32 | INMP441 `SCK/WS/SD` + `L/R` a GND | Dupont 4 hilos | 6 cm | Centro |
| 12 | ESP32 | MAX98357A `BCLK/LRC/DIN` | Dupont 3 hilos | 8 cm | Centro |
| 13 | MAX98357A `SPK±` | Altavoz | Par trenzado | 18 cm | Derecho |
| 14 | ESP32 | Receptor RF datos + 5 V/GND | Dupont 3 hilos | 16 cm | Izquierdo |
| 15 | ESP32 | HC-SR04 `TRIG/ECHO` + divisor 1 k/2 k | Dupont 4 hilos | 25 cm | Izquierdo |
| 16 | ESP32 | LED RGB del escudo | 4 hilos | 25 cm | Frente |

**Reglas eléctricas del plan que no se negocian:**

- **Dos ramas:** motores a 7,4 V por el L298N; lógica a 5 V por el LM2596. Masa común en **un solo punto**.
- El **altavoz solo** a `SPK+` / `SPK−`; nunca a un GPIO.
- **ECHO** del HC-SR04 lleva divisor de 1 kΩ / 2 kΩ antes del GPIO: es de 5 V.
- El **LM2596** nunca se ajusta con el robot encendido y armado.
- El puerto USB del ESP32 y la batería **no se usan a la vez** para alimentar.
- Fusible de 3 A en serie con el pack; nunca cargar con el robot en uso.

---

## 7. Mapa de pines: hay que reasignarlo

> [!danger] El mapa del plan no aplica a esta placa
> El §1.2 de la guía de compra usa GPIO **26, 25, 33, 27, 34 y 32**. En el **ESP32-S3-WROOM-1 N16R8** los GPIO **26 a 37 los ocupa la memoria flash y la PSRAM** y no salen al header. Conectar ahí no falla de forma visible: el módulo arranca mal o se reinicia.
>
> Propuesta para esta placa (verifica con la serigrafía antes de cablear):

| Función | GPIO | Nota |
|---|---|---|
| I2S reloj `BCLK` / `LRC` | 4 / 5 | Compartidos por micrófono y amplificador |
| Micrófono `DIN` | 6 | `L/R` a GND |
| Amplificador `DIN` | 7 | |
| TFT `SCK` / `MOSI` / `CS` / `DC` / `RST` | 15 / 16 / 17 / 18 / 8 | `BL` directo a 3V3 |
| Motores `IN1–IN4` | 9 / 10 / 11 / 12 | |
| Motores `ENA` / `ENB` | 13 / 14 | PWM |
| HC-SR04 `TRIG` / `ECHO` | 1 / 39 | `ECHO` con divisor 1 k/2 k |
| RF datos `D8`–`D11` | 42 / 41 / 48 / 38 | Por el CD4050; 38 y 48 comparten LED RGB de la placa |
| RF trama válida (`VT`) | 40 | Por el CD4050 |
| Botón de respaldo | 3 | Pull-up interno; separado del RF |
| LED RGB `R` / `G` / `B` | 47 / 21 / 2 | 150 Ω + NPN S8050 |

**No usar:** 0, 45, 46 (arranque) · 19 y 20 (USB) · 35, 36, 37 (PSRAM) · 43 y 44 (serie). Ojo: GPIO 3 es de arranque, pero se usa para el botón de respaldo; no apretarlo al programar.

---

## 8. Checklist «se ve bien»

1. La cara queda vertical, centrada y sin inclinación; el voladizo de la cabeza es igual en todo el contorno.
2. Ningún cable cruza el frente ni asoma por la ventana de la pantalla.
3. Las ruedas sobresalen lo mismo a cada lado; las dos locas van en la línea central, una al frente y otra atrás.
4. La falda tapa el hueco: no se ven cables ni la batería desde el frente.
5. El escudo del LED enciende sin fugas de luz y se ve de frente.
6. La rejilla del altavoz está libre; el sonido sale hacia el alumno y no hacia la mesa.
7. La unión cuerpo-cabeza no tiene escalón ni holgura; no se ve el anillo impreso.
8. La tornillería es del mismo tipo y va en la misma orientación.
9. El robot se mantiene de pie si lo empujas suave; no se vuelca al frenar.
10. Todo se desarma con un destornillador y sin cortar cables: cuerpo (4), cara (3), cabeza (3).

---

## 9. Bloqueantes y riesgos de esta distribución

| Punto | Estado | Qué hacer |
|---|---|---|
| **Batería 2S** | Pendiente | Sin pack protegido no hay M7. La caja impresa ya está modelada (88 × 58 × 22) |
| **Altavoz 8 Ω / 1,5 W** | Pendiente: el que se encontró no es el del plan | Funciona con el MAX98357A pero suena bajo; medir en F6 y cambiar a 4 Ω / 3 W si no se oye en el aula |
| **Kit RF FS1000A + HT12E/D** | Comprado distinto al plan | No trae mando ni antena: armar el emisor con botón y pila, soldar 17 cm de alambre y usar `VT` del HT12D hacia GPIO 40 |
| **Headers sin soldar** | ESP32, TFT e INMP441 | Etapa M0, paso 2. Sin esto no hay prueba de mesa |
| **Mapa de pines** | Incompatible con S3 | Usar la tabla del §7 y validar con la serigrafía |
| **Driver entre placas** | No cabe | Va sobre la tapa; no intentes meterlo en el hueco de 30 mm |
| **Empaque altavoz / protoboard / driver** | 1–3 mm entre sí | Es el límite físico del cuerpo Ø139: fíjalos en ese orden y no los muevas |

---

## 10. Si algo no coincide con tu pieza

- **Diferencia menor a 5 mm:** mueve el módulo, no la estructura. Las holguras críticas son la cara (nada delante de `y = −40`) y el cuello (nada dentro de Ø72).
- **El módulo es más grande:** primero recorta el cuerpo impreso, nunca la placa de acrílico.
- **Un agujero no coincide:** usa una brida por la ranura más cercana antes de taladrar.
- **No hay impresora 3D:** el robot funciona sin cuerpo ni cabeza impresos; pierde la estética del diseño integral, pero conserva la distribución. Imprime al menos el anillo del cuello y deja la electrónica a la vista.

---

*Las posiciones son una propuesta verificada contra las medidas de los componentes y el modelo 3D, no una pieza fabricable: antes de imprimir, comprueba la pieza real con calibre y ajusta el modelo. Los planos están en `plano_distribucion.png`.*

---

## Relacionados

- [[Esquemas de conexión]]
- [[Lista de componentes]]
- [[Revisión de esquemas]]
- [[Mapa del proyecto]]
- [[ia-consulta|IA — cómo consultar]]
