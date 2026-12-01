# Propuesta técnica: Robot asistente para Learning Kids

**Versión:** 1.0  
**Tipo de proyecto:** Prototipo académico de robótica educativa  
**Presupuesto estimado de hardware:** $1,500–$3,000 MXN  
**Plataforma de control:** ESP32  
**Procesamiento de voz e inteligencia artificial:** En la nube

---

## 1. Resumen de la propuesta

Se propone desarrollar un robot educativo móvil que funcione como interfaz física para **Learning Kids**, una aplicación en la que los docentes cargan materiales de clase y los estudiantes de sexto grado pueden hacer preguntas para reforzar lo aprendido.

El robot recibirá preguntas mediante un micrófono, enviará el audio a un backend conectado a servicios de voz e inteligencia artificial y reproducirá la respuesta mediante un altavoz. También podrá realizar movimientos sencillos, como avanzar, girar y mover los brazos para saludar.

La característica central no será únicamente que el robot hable o se mueva, sino que **sus respuestas se basen en el contenido que el docente haya proporcionado a Learning Kids**. Si no encuentra información suficiente en ese material, deberá reconocerlo en lugar de inventar una explicación.

Para mantener el desarrollo dentro del presupuesto y reducir riesgos, la primera versión utilizará comunicación por turnos: el estudiante pulsa un botón, formula una pregunta, espera el procesamiento y escucha la respuesta. La conversación continua podrá evaluarse en una etapa posterior.

## 2. Problemática que busca atender

Learning Kids busca apoyar a estudiantes de sexto grado mediante un asistente que refuerce los contenidos trabajados en clase. Una interfaz exclusivamente digital puede limitar la interacción para estudiantes que se benefician de estímulos físicos, respuestas audibles y actividades más dinámicas.

El robot propone una forma tangible de interactuar con el asistente educativo. El alumno podrá formular preguntas hablando, escuchar explicaciones y observar respuestas físicas sencillas, como un saludo o un movimiento de brazos.

La propuesta debe mantener el enfoque educativo: el robot no sustituirá al docente ni funcionará como un chatbot de conocimiento general sin restricciones. Su propósito será facilitar el acceso al material de clase y fomentar preguntas, comprensión y repaso.

## 3. Objetivo general

Diseñar e implementar un prototipo de robot educativo móvil integrado con Learning Kids, capaz de recibir preguntas por voz, generar respuestas basadas en materiales docentes mediante servicios en la nube y ejecutar movimientos básicos de forma segura.

### 3.1 Objetivos específicos

- Construir una plataforma móvil con ruedas y brazos accionados por servomotores.
- Integrar captura y reproducción de audio mediante un microcontrolador ESP32.
- Implementar comunicación segura entre el robot, un backend y los servicios de voz e inteligencia artificial.
- Consultar el contenido proporcionado por los docentes antes de generar respuestas.
- Incorporar controles de movimiento permitidos, detección básica de obstáculos y una parada física.
- Evaluar funcionamiento, latencia, autonomía, seguridad y utilidad educativa del prototipo.

## 4. ¿Cómo ayudará a Learning Kids?

### 4.1 Interacción oral

El estudiante podrá preguntar en voz alta sin tener que escribir toda la consulta. El robot capturará el audio cuando se pulse un botón y reproducirá la respuesta en un altavoz.

### 4.2 Refuerzo del contenido de clase

El backend consultará los materiales cargados por el docente y enviará a la IA los fragmentos pertinentes. De este modo, la explicación estará vinculada al curso y no dependerá únicamente del conocimiento general del modelo.

### 4.3 Retroalimentación accesible

La respuesta podrá presentarse mediante voz, mientras que un LED indicará si el robot está escuchando, procesando o respondiendo. Los gestos ayudarán a hacer más visible el estado de la interacción.

### 4.4 Participación y motivación

Los movimientos de brazos, los saludos y el desplazamiento limitado pueden convertir el repaso en una experiencia más participativa. Este beneficio deberá comprobarse con pruebas de uso; no debe asumirse que la presencia de un robot garantiza mejores resultados de aprendizaje.

### 4.5 Apoyo, no sustitución del docente

El robot facilitará el repaso y la resolución de dudas relacionadas con los materiales disponibles. Cuando no encuentre evidencia suficiente, deberá indicarlo y recomendar consultar al docente.

## 5. Valor agregado

El valor agregado se concentra en combinar una interfaz física, voz y contenido educativo controlado.

1. **Respuestas vinculadas al material docente:** el sistema recupera contenido de clase antes de responder.
2. **Interacción multimodal:** combina voz, indicadores luminosos y movimientos físicos.
3. **Acciones físicas acotadas:** el asistente puede saludar o ejecutar movimientos autorizados, sin permitir que la IA controle directamente los pines del hardware.
4. **Arquitectura modular:** el robot, el backend y Learning Kids se desarrollan por separado, facilitando mantenimiento y futuras mejoras.
5. **Prototipo ampliable:** más adelante se podrán añadir pantalla, mejores sensores, conversación con menor latencia o nuevas actividades educativas.
6. **Control y privacidad:** la captura de audio puede iniciarse mediante un botón físico y limitarse al tiempo necesario para procesar la pregunta.

El valor del proyecto no consiste en agregar movimiento por sí mismo, sino en ofrecer una nueva forma de acceder a los contenidos de Learning Kids manteniendo el control pedagógico del docente.

## 6. Diseño general del sistema

El sistema tendrá tres componentes de software principales.

### 6.1 Robot físico

El ESP32 controla los periféricos, captura el audio, se conecta por Wi-Fi, reproduce la respuesta y ejecuta comandos permitidos.

### 6.2 Backend

Un servidor —por ejemplo, Node.js con Express— recibe solicitudes del robot, autentica el dispositivo, administra la comunicación con los proveedores de IA y consulta los materiales educativos autorizados.

### 6.3 Learning Kids y servicios en la nube

Learning Kids proporciona el contenido docente y el contexto del curso. Los servicios en la nube realizan la transcripción de voz, la generación de respuestas y la conversión de texto a voz, según la arquitectura elegida.

### 6.4 Flujo de una interacción

1. El alumno pulsa el botón para hablar.
2. El ESP32 captura unos segundos de audio.
3. El robot envía el audio al backend mediante HTTPS.
4. El backend valida el dispositivo y la sesión.
5. El audio se transcribe a texto.
6. El backend recupera material docente relacionado con la pregunta.
7. La IA genera una respuesta apropiada para el nivel escolar y basada en el contenido recuperado.
8. Un servicio genera el audio de respuesta.
9. El backend devuelve el texto, el audio y, si corresponde, una acción de alto nivel permitida.
10. El robot reproduce la respuesta y ejecuta el gesto autorizado.

**Restricción fundamental:** la IA no debe enviar instrucciones directas a los GPIO. El backend y el firmware deben validar las acciones contra una lista fija de comandos, como `SALUDAR`, `AVANZAR` y `DETENER`.

## 7. Componentes propuestos

La siguiente lista es una configuración de referencia. Antes de comprar, se debe confirmar el contenido exacto del kit elegido, las características eléctricas de cada módulo y el precio final con envío.

| Componente | Cantidad | Función |
|---|---:|---|
| Base robótica con chasis, ruedas y motores DC | 1 | Plataforma móvil |
| Placa ESP32 o ESP32-S3 | 1 | Control del robot y conexión Wi-Fi |
| Driver de motores compatible, por ejemplo L298N si viene en el kit | 1 | Control de avance, retroceso y giros |
| Servomotores pequeños, por ejemplo MG90S | 2 | Movimiento de los brazos |
| Micrófono digital INMP441 | 1 | Captura de voz mediante I2S |
| Amplificador I2S MAX98357A | 1 | Reproducción de audio |
| Altavoz compatible, por ejemplo de 4 Ω y potencia adecuada | 1 | Salida de voz |
| Sensor de distancia, por ejemplo HC-SR04 | 1 | Detección básica de obstáculos |
| Botón físico | 1 | Inicio de la captura de voz |
| LED y resistencias | 1 conjunto | Indicadores de estado |
| Batería protegida y reguladores adecuados | 1 conjunto | Alimentación del sistema |
| Interruptor, fusible, conectores y cableado | 1 conjunto | Seguridad y montaje |
| Material para brazos y cubierta | 1 conjunto | Estructura mecánica |

### 7.1 Recomendación del microcontrolador

El ESP32 convencional puede ser suficiente si se utiliza una base que ya lo incluya y se transmite el audio por fragmentos. Para un diseño nuevo, el ESP32-S3 DevKitC-1 es preferible por sus recursos y compatibilidad con periféricos de audio digital.

El modelo de IA no se ejecutará en el ESP32; el microcontrolador se encargará del hardware y la comunicación con el servidor.

### 7.2 Presupuesto estimado

| Concepto | Estimación |
|---|---:|
| Base robótica con motores, driver y algunos actuadores | $1,700–$2,000 MXN |
| Micrófono INMP441 | $70–$100 MXN |
| Amplificador MAX98357A | $90–$140 MXN |
| Altavoz | $40–$80 MXN |
| Botón, LED, resistencias y cableado | $50–$100 MXN |
| Regulador de alimentación, si es necesario | $100–$180 MXN |
| Material para cubierta y brazos | $50–$120 MXN |
| Reserva para envío o piezas faltantes | $150–$250 MXN |
| **Total objetivo** | **$2,250–$2,970 MXN** |

Los precios son estimaciones de planificación, no cotizaciones garantizadas. La base debe seleccionarse verificando que incluya los elementos indicados. Si el kit supera el presupuesto o no incluye un ESP32 compatible, será necesario ajustar la lista antes de comprar.

El presupuesto corresponde al hardware. El consumo de las API, el alojamiento del backend y la conectividad a Internet deben estimarse por separado.

## 8. Conexiones eléctricas de referencia

Los GPIO definitivos dependen de la placa y de la base seleccionadas. El siguiente mapa es ilustrativo para un ESP32 convencional y debe validarse antes de conectar los componentes.

### 8.1 Micrófono INMP441

| Pin del módulo | Conexión propuesta |
|---|---|
| VDD | 3V3 |
| GND | GND |
| SCK/BCLK | GPIO 26 |
| WS/LRCL | GPIO 25 |
| SD | GPIO 33 |
| L/R | GND para seleccionar el canal correspondiente |

### 8.2 Amplificador MAX98357A

| Pin del módulo | Conexión propuesta |
|---|---|
| VIN | Alimentación compatible con el módulo |
| GND | GND común |
| BCLK | GPIO 26 |
| LRC/WS | GPIO 25 |
| DIN | GPIO 22 |
| SPK+ y SPK− | Terminales del altavoz |

El micrófono y el amplificador pueden compartir las señales de reloj I2S si el firmware configura correctamente el periférico. Sus señales de datos son independientes. El altavoz se conecta a la salida diferencial del amplificador, nunca directamente a un GPIO.

### 8.3 Driver de motores L298N

| Señal | GPIO de referencia |
|---|---|
| IN1 | GPIO 18 |
| IN2 | GPIO 19 |
| IN3 | GPIO 23 |
| IN4 | GPIO 5 |
| ENA | GPIO 21, mediante PWM |
| ENB | GPIO 4, mediante PWM |

Las salidas del driver se conectan a los motores de acuerdo con el esquema de la base. Si se reutiliza un shield, deben revisarse sus conexiones y no aplicar este mapa sin comprobarlo. El L298N presenta pérdidas de tensión; solo debe usarse si es adecuado para los motores disponibles.

### 8.4 Servos

| Servo | GPIO de referencia |
|---|---|
| Brazo izquierdo | GPIO 13 |
| Brazo derecho | GPIO 14 |

Los servos reciben señal de control del ESP32 y alimentación desde un regulador adecuado. No se deben alimentar desde el pin de 3V3.

### 8.5 Sensor HC-SR04

| Pin del sensor | Conexión |
|---|---|
| VCC | 5 V |
| GND | GND |
| TRIG | GPIO 27 |
| ECHO | GPIO 34 mediante divisor de tensión |

La señal ECHO puede ser de 5 V y debe reducirse a un nivel seguro para el ESP32. GPIO 34 es solo entrada en el ESP32 convencional.

### 8.6 Botón e indicadores

- Botón conectado a GPIO 32 y GND, utilizando una resistencia pull-up interna.
- LED RGB conectado a GPIO disponibles mediante resistencias apropiadas.
- Azul: grabación.
- Amarillo: procesamiento.
- Verde: respuesta lista.
- Rojo: error de conexión.

El mapa anterior es una propuesta inicial, no un esquema eléctrico final. Se debe verificar la distribución de pines de la placa real, los pines reservados por la base y los requisitos de tensión de cada módulo.

## 9. Alimentación y seguridad eléctrica

La alimentación debe separar los consumos de lógica, audio/servos y motores. Los picos de corriente de los motores y los servos pueden provocar reinicios si la fuente es insuficiente.

- Utilizar una batería protegida y un cargador compatible.
- Confirmar el voltaje y la configuración del portapilas del kit antes de conectar la placa.
- Seleccionar un regulador de 5 V según el consumo simultáneo de los servos y el amplificador; evaluar 3 A como punto de partida, verificando las corrientes reales.
- Alimentar los motores según su tensión nominal y los límites del driver.
- Compartir GND entre circuitos cuando corresponda, evitando que la corriente de los motores circule por pistas o cables de señal.
- Incorporar un interruptor general y una parada física de movimiento.
- Cubrir terminales, ruedas, engranajes y puntos de pellizco.
- No cargar baterías mientras el robot está en uso con estudiantes.

## 10. Arquitectura de software

### 10.1 Firmware del robot

**Tecnología:** Arduino IDE o PlatformIO con C++.

Responsabilidades:
- Captura de audio mediante I2S.
- Reproducción de audio mediante I2S.
- Conexión Wi-Fi y solicitudes HTTPS.
- Control de motores y servos.
- Lectura del sensor de distancia.
- Gestión de LED y botón.
- Validación de comandos permitidos y estados seguros.

### 10.2 Backend

**Tecnología sugerida:** Node.js + Express.

Responsabilidades:
- Autenticación del dispositivo y de la sesión.
- Recepción de audio.
- Transcripción mediante un servicio en la nube.
- Consulta del contenido docente autorizado.
- Solicitud de respuesta al modelo de IA.
- Generación o recuperación del audio de salida.
- Validación de las acciones permitidas.
- Aplicación de límites de uso y políticas de privacidad.

Las claves privadas de los proveedores de IA deben permanecer en el backend, nunca dentro del firmware del ESP32.

### 10.3 Integración con Learning Kids

El backend debe identificar el curso y recuperar los documentos que el docente haya autorizado. Para un primer prototipo, puede usarse una búsqueda textual en un conjunto pequeño de materiales. Si el volumen crece, puede incorporarse recuperación semántica o RAG (*Retrieval-Augmented Generation*).

La respuesta debe basarse en fragmentos recuperados y el sistema debe contemplar una salida de contingencia cuando no encuentre información suficiente, por ejemplo: “No encuentro esa información en el material de tu clase; vamos a consultarlo con tu profesor”.

No se debe prometer que la IA responderá exclusivamente con el material docente solo por incluir una instrucción en el prompt. Es necesario comprobar la recuperación, limitar las fuentes, evaluar respuestas y evitar citas inventadas.

## 11. Plan de implementación

### Etapa 1. Selección y validación de componentes

**Actividades**
- Confirmar la base robótica, el microcontrolador y los actuadores incluidos.
- Revisar tensiones, corrientes y conexiones.
- Cerrar la lista de compra y el presupuesto.

**Entregable:** lista de materiales definitiva y diagrama de conexiones validado.

### Etapa 2. Ensamblaje mecánico y movimiento

**Actividades**
- Montar el chasis y los motores.
- Programar avance, retroceso, giro y parada.
- Instalar los dos servos y construir brazos ligeros.
- Añadir botón de parada y sensor de distancia.

**Entregable:** robot capaz de moverse y saludar mediante comandos locales, sin depender de Internet.

### Etapa 3. Audio

**Actividades**
- Conectar el INMP441 y comprobar la captura de audio.
- Configurar el MAX98357A y probar la reproducción.
- Implementar el botón para iniciar y terminar la grabación.
- Mostrar los estados mediante el LED.

**Entregable:** captura y reproducción de audio estables.

### Etapa 4. Backend y servicios de voz

**Actividades**
- Crear el endpoint para recibir audio.
- Configurar la autenticación del dispositivo.
- Integrar transcripción, modelo conversacional y texto a voz.
- Gestionar errores, tiempos de espera y pérdida de conexión.

**Entregable:** el robot recibe una pregunta oral y reproduce una respuesta de prueba.

### Etapa 5. Integración con Learning Kids

**Actividades**
- Recuperar el material del curso correspondiente.
- Proporcionar fragmentos relevantes al modelo.
- Añadir instrucciones educativas y respuesta de contingencia.
- Evaluar preguntas respondibles y preguntas fuera del material.

**Entregable:** conversación funcional con respuestas fundamentadas en contenido docente.

### Etapa 6. Coordinación de voz y movimiento

**Actividades**
- Sincronizar la respuesta de voz con saludos y gestos.
- Validar todos los comandos de movimiento.
- Detener motores cuando se detecte un obstáculo o se active la parada.
- Evitar que una respuesta atrasada ejecute un movimiento fuera de contexto.

**Entregable:** robot integrado con movimientos controlados y predecibles.

### Etapa 7. Pruebas y evaluación

**Actividades**
- Medir latencia de respuesta y duración de batería.
- Probar estabilidad de audio y Wi-Fi.
- Revisar precisión de las respuestas respecto al material.
- Comprobar parada de emergencia y detección de obstáculos.
- Evaluar facilidad de uso bajo supervisión adulta.

**Entregable:** informe de pruebas, incidencias y mejoras para la siguiente versión.

## 12. Criterios de aceptación

| Área | Criterio inicial |
|---|---|
| Captura de voz | El robot graba preguntas sin fallos repetidos |
| Respuesta hablada | Reproduce audio recibido del backend |
| Contenido educativo | Las respuestas se fundamentan en material recuperado |
| Falta de evidencia | El sistema reconoce cuándo no puede responder con el material disponible |
| Movimiento | Avanza, gira y se detiene de forma predecible |
| Brazos | Ejecutan un saludo sin bloquearse |
| Seguridad | La parada física detiene el movimiento |
| Conectividad | Los errores de red no generan movimientos inesperados |
| Presupuesto | El hardware se mantiene entre $1,500 y $3,000 MXN |

Los objetivos de latencia, autonomía y distancia de frenado deben fijarse después de las primeras mediciones del prototipo.

## 13. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Reinicios por picos de corriente | Separar ramas de alimentación y dimensionar reguladores |
| Audio deficiente en el aula | Probar micrófono, ubicación, volumen y ruido ambiental |
| Respuestas no sustentadas | Recuperar fuentes docentes, evaluar respuestas y permitir abstención |
| Pérdida de Wi-Fi | Informar el error y detener los movimientos |
| Movimiento inesperado | Comandos permitidos, límites de tiempo, sensor y parada física |
| Exposición de datos de menores | Minimizar grabaciones, proteger accesos y definir políticas de retención |
| Sobrecosto | Validar el contenido del kit y los costos de envío antes de comprar |

## 14. Alcance y trabajo futuro

### Incluido en la primera versión
- Robot móvil de ruedas.
- Dos brazos móviles.
- Captura y reproducción de voz.
- Procesamiento de voz e IA en la nube.
- Integración con materiales docentes de Learning Kids.
- Movimientos básicos y detección frontal de obstáculos.
- Indicadores de estado y parada física.

### Fuera del alcance inicial
- Navegación autónoma avanzada.
- Cámara o reconocimiento facial.
- Conversación continua de baja latencia.
- Ejecución de modelos de IA localmente.
- Manipulación de objetos.
- Funcionamiento conversacional completo sin Internet.

Estas funciones pueden analizarse después de validar la utilidad educativa y la estabilidad del prototipo básico.

## 15. Conclusión

El robot asistente de Learning Kids ofrecerá una interfaz física y oral para que los estudiantes hagan preguntas y repasen contenidos escolares de una manera más interactiva. La combinación de ESP32, audio digital, servomotores, una base móvil y servicios de IA en la nube permite construir un prototipo dentro de un presupuesto limitado, siempre que se reutilicen componentes de un kit compatible.

La prioridad técnica y pedagógica será demostrar que el robot puede **capturar una pregunta, consultar el contenido docente, producir una respuesta fundamentada y reproducirla de forma segura**. Los movimientos y elementos visuales complementarán esa función, pero no la sustituirán.
