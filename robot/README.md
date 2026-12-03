# Robot

Robot móvil basado en ESP32-S3, con pantalla TFT como cara, micrófono,
altavoz, sensor de distancia y mando RF de 433 MHz. Sin brazos.

| Ruta | Qué es | Estado |
|---|---|---|
| `electronica/` | Esquemas KiCad, netlist, PDF y SVG | Diseño avanzado |
| `mecanica/` | FreeCAD, STEP y STL imprimibles | Diseño avanzado |
| `firmware/` | Firmware de producción del ESP32-S3 | Pendiente |
| `firmware-bench/` | Firmware de banco para probar voz, API e IA | Compila |
| `manuales/` | Bóveda Obsidian y manual de montaje | Disponible |
| `compras/` | Lista de compra y BOM | Parcial |
| `auditoria/` | Auditorías de impresión y bordes | Disponible |

## Documentos de entrada

- Guía de ensamble: `manuales/obsidian-docs/Guía de ensamble y distribución.md`
- Esquemas: `manuales/obsidian-docs/Esquemas de conexión.md`
- Montaje en protoboard: `manuales/montaje/index.html`
- Compra: `compras/guia_compra.md`

## Regla de seguridad

La IA nunca envía instrucciones directas a los GPIO. El firmware solo acepta
la lista blanca: `AVANZAR`, `RETROCEDER`, `GIRAR_IZQUIERDA`,
`GIRAR_DERECHA`, `SALUDAR`, `DETENER`.
