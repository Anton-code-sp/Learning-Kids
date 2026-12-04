# Learning Kids

Plataforma educativa para sexto grado de primaria y robot asistente.

El docente carga el material; el alumno lo consulta, practica y pregunta;
la IA responde fundamentada en ese material. El robot lleva la misma
interacción al aula con voz, pantalla y movimientos acotados.

El mapa del segundo cerebro está en
[Mapa del proyecto](Mapa%20del%20proyecto.md).

## Mapa del repositorio

| Ruta | Qué es | Estado |
|---|---|---|
| `Declaraciones.md` | Constitución del proyecto | Vigente, ajustada a MongoDB |
| `docs/` | Producto, decisiones, especificaciones, arquitectura y operación | Fase 1 definida |
| `software/services/api/` | API REST Node/Express + MongoDB | Funciona (45 pruebas) |
| `software/services/voz/` | Servicio Python de STT/TTS | Funciona en Docker |
| `software/apps/docente-web/` | Plataforma del docente (React + TS) | Esqueleto funcional contra el mock |
| `software/apps/estudiante-pwa/` | App del estudiante (PWA, React + TS) | PWA shell funcional contra el mock |
| `software/packages/contrato/` | OpenAPI 3.1, tipos, cliente y mock | Contrato y mock funcionan |
| `software/packages/ui/` | Tokens y primitivas compartidas | Primitivas accesibles |
| `robot/electronica/` | Esquemas KiCad y netlist | Diseño avanzado |
| `robot/mecanica/` | FreeCAD, STEP y STL | Diseño avanzado |
| `robot/firmware/` | Firmware de producción del ESP32-S3 | Pendiente |
| `robot/firmware-bench/` | Firmware de banco para voz, API e IA | Compila |
| `robot/manuales/` | Bóveda Obsidian y manual de montaje | Disponible |
| `robot/compras/` | Lista de compra y BOM | Parcial |
| `robot/auditoria/` | Auditorías de impresión y bordes | Disponible |
| `entregables/` | Informe, presentación y evidencias | Pendiente |

El estado detallado está en [`STATUS.md`](STATUS.md).

## Fase 1

El alcance aprobado está en
[`docs/producto/alcance-fase-1.md`](docs/producto/alcance-fase-1.md). Cada
entregable tiene su especificación en
[`docs/especificaciones/`](docs/especificaciones/), y el criterio de cierre es la
demo de [`docs/operacion/demo-fase-1.md`](docs/operacion/demo-fase-1.md).

## Empezar

### Apps web

Requiere una versión admitida por `engines.node`: Node 22.22.2+, 24.15+ o 26+
(se recomienda 24 LTS). El piso lo impone jsdom 31; Vitest 5 y React Router 8
tampoco admiten Node 20, que ya está fuera de soporte. Vite 8 sí funciona
desde Node 20.19, pero el conjunto obliga a subir.

Desde la raíz:

```bash
npm install
npm run mock           # API simulada en http://localhost:3001
npm run dev:docente    # http://localhost:5173
npm run dev:estudiante # http://localhost:5174
```

Credenciales de la demo: `ana.docente`, `alumno.6a` o `alumno.6b` con
`Demo1234!`. La PWA se prueba con `build + preview`; los detalles están en
[`docs/operacion/entorno-local.md`](docs/operacion/entorno-local.md).

### API

```bash
cd software/services/api
npm install
npm test
npm run dev
```

La API escucha en `http://localhost:3000`. Copia `.env.example` a `.env`
y completa al menos `MONGODB_URI`.

### Servicio de voz

```bash
cd software/services/api
docker compose up --build
```

Levanta la API y el servicio de voz (Whisper + eSpeak/Piper). Para usar voz
simulada: `VOICE_PROVIDER=stub docker compose up --build`.

### Robot

- Esquemas: `robot/electronica/` (abrir `robot_learning_kids.kicad_pro`).
- Piezas: `robot/mecanica/imprimibles/` (STL y STEP).
- Armado: `robot/manuales/obsidian-docs/Guía de ensamble y distribución.md`.
- Montaje en protoboard: `robot/manuales/montaje/index.html`.

## Documentos clave

- [`Declaraciones.md`](Declaraciones.md) — constitución, principios y MVP.
- [`Mapa del proyecto`](Mapa%20del%20proyecto.md) — entrada del segundo cerebro en Obsidian.
- [`docs/arquitectura/ia-consulta.md`](docs/arquitectura/ia-consulta.md) — cómo consulta la IA y qué fuentes usa.
- [`docs/arquitectura/arquitectura-frontend.md`](docs/arquitectura/arquitectura-frontend.md) — apps, contrato, autenticación y PWA.
- [`docs/decisiones/ADR-009-autenticacion-cookie.md`](docs/decisiones/ADR-009-autenticacion-cookie.md) — sesión de personas con cookie httpOnly.
- [`docs/superpowers/plans/2026-12-03-frontend-fundacion.md`](docs/superpowers/plans/2026-12-03-frontend-fundacion.md) — plan ejecutable de la fundación.
- [`docs/producto/alcance-fase-1.md`](docs/producto/alcance-fase-1.md) — alcance de la Fase 1.
- [`docs/especificaciones/`](docs/especificaciones/) — una especificación por entregable.
- [`docs/arquitectura/`](docs/arquitectura/) — modelo, flujos y contrato.
- [`docs/operacion/demo-fase-1.md`](docs/operacion/demo-fase-1.md) — demo y criterios de cierre.
- [`docs/decisiones/`](docs/decisiones/) — decisiones registradas (ADR).
- [`robot/manuales/`](robot/manuales/) — documentación del robot.

## Regla de trabajo

Toda funcionalidad nueva sigue el ciclo de `Declaraciones.md` §11:

1. Especificación.
2. Plan técnico.
3. Lista de tareas.
4. Implementación.
5. Pruebas.

No se implementa una funcionalidad solo a partir de una descripción informal.
