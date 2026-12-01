# Guía de armado — robot Learning Kids

> **Documento reemplazado.** El 22 de noviembre de 2026 esta guía se sustituyó por una versión verificada contra las medidas reales de los componentes y el modelo 3D.

**Guía vigente:** [Guía de ensamble y distribución](../../robot/manuales/obsidian-docs/Guía%20de%20ensamble%20y%20distribución.md) — bóveda de Obsidian, con el plano a escala `robot/manuales/obsidian-docs/plano_distribucion.png`.

## Por qué cambió

- La pantalla TFT y el altavoz se atravesaban en `Armado_Robot.FCStd`.
- El L298N no cabe en el hueco de 30 mm entre placas (mide 27 mm más los bornes).
- La protoboard chocaba con las cabezas de los separadores M3.
- El mapa de pines del plan de compra no existe en el ESP32-S3 N16R8 (GPIO 26–37 ocupados por flash y PSRAM).
- Faltaba definir la cabeza impresa y el criterio de distribución de cada zona.

## Qué sigue vigente de este directorio

| Archivo | Uso |
|---|---|
| `Armado_Robot_v2.FCStd` | Distribución con envolventes a medida (46 objetos) |
| `Armado_Robot_v3_esqueleto.FCStd` | **Esqueleto con los STEP reales** de `componentes/` (36 objetos) |
| `Piezas_imprimibles.FCStd` | Cuerpo, cabeza, cara, orejas, falda y escudo (montaje + cama de impresión) |
| `imprimibles/` | STL y STEP listos para imprimir |
| `Armado_Robot.FCStd` | Modelo anterior, solo como referencia de piezas importadas |
| `modelados_blender/` | Caja 2S, rueda, cubo y soporte de rueda loca listos para imprimir |
| `componentes/` | STEP/STP originales de cada módulo |
| `Guia_de_armado.md` | Este puntero |
