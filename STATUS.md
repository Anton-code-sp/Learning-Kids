# Estado del proyecto

**Actualizado:** 2026-12-04

| Parte | Estado | Evidencia | Siguiente paso |
|---|---|---|---|
| Fase 1 — alcance | Definido | `docs/producto/alcance-fase-1.md` y 11 especificaciones | Implementar la API del contrato e integrar las apps |
| Constitución | Ajustada a MongoDB | `Declaraciones.md` §3.4 y §10; ADR-001 | Revisar grupos y fundamentación de la IA |
| API | Sin cambios en este plan | 45/45 pruebas, versión 0.3.0; sigue con Bearer y rutas heredadas | Implementar los planes 2 y 7 del frontend (cookie auth, rutas nuevas, seed) |
| Servicio de voz | Funciona en Docker | Modo `stub` y modo local (Whisper + eSpeak) | Proveedor real, límites y tiempos de espera |
| Contrato de API | OpenAPI de apps y robot; mock | `software/packages/contrato/openapi.yaml` (3.1), cliente tipado, mock en 3001 y pruebas de contrato | Implementar el contrato en la API |
| Fundación frontend | Lista | Monorepo npm workspaces, `contrato` y `ui`, dos apps, E2E (7 pruebas), presupuesto de bundle (133,412 B gzip vs 204,800) y CI en Node 24 | Autoría, actividades, chat y mensajería |
| App del docente | Esqueleto funcional contra mock | Shell, login, sesión y lista de grupos; pruebas Vitest | Autoría de grupos, proyectos, material y actividades; revisión de entregas |
| App del estudiante (PWA) | PWA shell funcional contra mock | Login, registro, unión por código, proyectos, offline y service worker | Contenido, actividades, entregas, chat y mensajería |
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
La fundación frontend ya existe: monorepo, contrato, mock, paquete UI, dos
apps y CI. Lo que falta para cerrar la Fase 1 es implementar el contrato en la
API, completar autoría y actividades, y ejecutar los planes 2 a 7 de
[`docs/arquitectura/arquitectura-frontend.md`](docs/arquitectura/arquitectura-frontend.md).

## Línea base de Node

El piso real del toolchain es **Node.js 22.22.2+, 24.15+ o 26+** según
`engines.node` (se recomienda 24 LTS); el CI usa Node 24. Esto **reemplaza** el
"Node.js 20 o superior" que decía la primera versión de
[`docs/arquitectura/arquitectura-frontend.md`](docs/arquitectura/arquitectura-frontend.md):
Node 20 llegó a fin de vida; el piso lo impone jsdom 31, y Vitest 5 y React
Router 8 tampoco lo admiten. Vite 8 sí funciona desde Node 20.19, pero el
conjunto obliga a subir. Los comandos y puertos están en
[`docs/operacion/entorno-local.md`](docs/operacion/entorno-local.md).
