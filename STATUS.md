# Estado del proyecto

**Actualizado:** 2026-12-01

| Parte | Estado | Evidencia | Siguiente paso |
|---|---|---|---|
| Constitución | Ajustada a MongoDB | `Declaraciones.md` §3.4 y §10; ADR-001 | Revisar grupos y fundamentación de la IA |
| API | Funciona | 45/45 pruebas, versión 0.3.0 | Grupos, pertenencia, RAG, retroalimentación y mensajería |
| Servicio de voz | Funciona en Docker | Modo `stub` y modo local (Whisper + eSpeak) | Proveedor real, límites y tiempos de espera |
| App del docente | No existe | — | Escribir especificación y crear el proyecto |
| App del estudiante | No existe | — | Escribir especificación y crear el proyecto |
| Contrato de API | Incompleto | Tablas en el README de la API | OpenAPI, tipos compartidos y simulador del robot |
| Electrónica | Diseño avanzado | 9 hojas KiCad, ERC 0/0, netlist y PDF | Cerrar pendientes P1 y armar en protoboard |
| Mecánica | Diseño avanzado | 10 piezas auditadas, watertight, 4 placas | Imprimir, armar y verificar en físico |
| Firmware | No existe | — | Proyecto PlatformIO para ESP32-S3 |
| Compras | Parcial | Lista de compra y BOM | Interruptor/fusible, batería y conectores |
| Entrega | No existe | — | Informe, presentación y guion de demo |

## Lectura del estado

- **Funciona**: hay código o diseño verificable y pruebas o mediciones.
- **Diseño avanzado**: el diseño está cerrado, pero falta la validación física.
- **Parcial**: hay piezas, pero no el conjunto completo.
- **No existe**: todavía no hay artefacto.
