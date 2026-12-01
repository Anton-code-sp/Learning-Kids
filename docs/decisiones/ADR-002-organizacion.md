# ADR-002 — Organización del repositorio

- **Fecha:** 2026-12-01
- **Estado:** aceptada

## Contexto

El proyecto tenía la API, la electrónica, la mecánica y los documentos en
carpetas separadas, con tres roadmaps distintos y documentos duplicados.
Solo la API estaba bajo Git. La raíz no tenía repositorio.

## Decisión

Un solo repositorio en la raíz, dividido en cuatro mundos y un transversal:

```
docs/        producto, decisiones, especificaciones, arquitectura, operación, archivo
software/    apps, services, packages, infra
robot/       electronica, mecanica, firmware, manuales, compras, auditoria
entregables/ informe, presentación, evidencias
Declaraciones.md
```

Reglas:

1. Una fuente de verdad por parte.
2. `Declaraciones.md` manda sobre el producto; los ADR registran los cambios.
3. El contrato de API es un artefacto versionado, no una tabla suelta.
4. Lo superado va a `docs/archivo/`; no se borra.
5. La API entra al repositorio raíz con su historia de Git.
6. Los binarios grandes se versionan tal cual por ahora; si el repositorio
   crece, se migran a Git LFS.

## Consecuencias

- La historia de la API se conserva mediante una fusión de subárbol.
- El repositorio anterior `https://github.com/kmlb2005-web/Api-Learning-Kids`
  queda como referencia; su `main` remoto estaba 9 commits por detrás de la
  copia local.
- La bóveda de Obsidian del robot se mueve a `robot/manuales/` y sus enlaces
  relativos se actualizan.
- Los scripts de auditoría se actualizan a las rutas nuevas.
