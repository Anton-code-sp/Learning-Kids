# Estado del proyecto

**Actualizado:** 2026-12-01

| Parte | Estado | Evidencia | Siguiente paso |
|---|---|---|---|
| Fase 1 — alcance | Definido | `docs/producto/alcance-fase-1.md` y 11 especificaciones | Contrato OpenAPI y modelo de datos |
| Constitución | Ajustada a MongoDB | `Declaraciones.md` §3.4 y §10; ADR-001 | Revisar grupos y fundamentación de la IA |
| API | Funciona | 45/45 pruebas, versión 0.3.0 | Grupos, pertenencia, RAG, retroalimentación y mensajería |
| Servicio de voz | Funciona en Docker | Modo `stub` y modo local (Whisper + eSpeak) | Proveedor real, límites y tiempos de espera |
| App del docente | Especificada | `docs/especificaciones/08-app-docente.md` | Crear el proyecto contra el contrato |
| App del estudiante (PWA) | Especificada | `docs/especificaciones/09-app-estudiante.md` | Crear la PWA contra el contrato |
| Contrato de API | Incompleto | Tablas en el README de la API | OpenAPI, tipos compartidos y simulador del robot |
| Harness de IA | Definido | `docs/arquitectura/ia-harness.md` y especificación 12 | Implementar núcleo, RAG, adaptadores y evaluación |
| Autenticación del robot | Definida | `docs/arquitectura/autenticacion-robot.md` | Implementar `RobotDevice`, middleware y rotación |
| Electrónica | Diseño avanzado | 9 hojas KiCad, ERC 0/0, netlist y PDF | Cerrar pendientes P1 y armar en protoboard |
| Mecánica | Diseño avanzado | 10 piezas auditadas, watertight, 4 placas | Imprimir, armar y verificar en físico |
| Firmware de producción | No existe | — | Proyecto PlatformIO para ESP32-S3 |
| Firmware de banco | Agregado y compila | `robot/firmware-bench/` (PlatformIO) | Probar voz y API en hardware |
| Compras | Parcial | Lista de compra y BOM | Interruptor/fusible, batería y conectores |
| Entrega | No existe | — | Informe, presentación y guion de demo |

## Lectura del estado

- **Funciona**: hay código o diseño verificable y pruebas o mediciones.
- **Diseño avanzado**: el diseño está cerrado, pero falta la validación física.
- **Parcial**: hay piezas, pero no el conjunto completo.
- **No existe**: todavía no hay artefacto.

## Fase 1

El alcance aprobado está en [`docs/producto/alcance-fase-1.md`](docs/producto/alcance-fase-1.md).
Las especificaciones por entregable están en [`docs/especificaciones/`](docs/especificaciones/).
El primer bloqueante es el contrato y el modelo: sin ellos no empiezan las apps
ni el firmware.
