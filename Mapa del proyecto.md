---
tipo: mapa
estado: vigente
tags:
  - learning-kids
  - segundo-cerebro
---

# Mapa del proyecto

Punto de entrada del segundo cerebro de Learning Kids. Cada enlace lleva a una
fuente de verdad. Si una nota contradice a [[Declaraciones]], manda la
constitución.

## Cómo usar este mapa

1. Para entender el producto, empieza por [[alcance-fase-1]].
2. Para construir una pieza, abre su especificación en la sección 3.
3. Para la IA, abre [[ia-consulta|IA — cómo consultar]].
4. Para el robot, abre [[Guía de ensamble y distribución]].
5. Si una decisión cambia, registra un ADR en la sección 5.

## 1. Constitución y producto

- [[Declaraciones]] — principios, roles, MVP y reglas de desarrollo.
- [[alcance-fase-1|Alcance de la Fase 1]] — qué se construye y qué no.
- [[glosario]] — términos NEM y del producto.
- [[roles-y-permisos]] — matriz de acceso e invariantes.
- [[fuera-de-alcance]] — lo que queda para Fase 2.
- [[STATUS]] — estado real del proyecto.

## 2. Arquitectura e IA

- [[modelo-datos]] — entidades, relaciones e índices.
- [[arquitectura-frontend|Arquitectura frontend]] — apps, monorepo, contrato, auth y PWA.
- [[flujos]] — recorridos del docente, alumno, IA, mensajería y robot.
- [[contrato-api]] — convenciones y mapa de endpoints.
- [[ia-consulta|IA — cómo consultar]] — qué puede y qué no puede consultar la IA.
- [[ia-harness|Harness de IA]] — núcleo compartido, adaptadores y evaluación.
- [[autenticacion-robot|Autenticación del robot]] — token, contexto y rotación.

## 3. Especificaciones

- [[00-indice|Índice de especificaciones]]
- [[01-proyectos-nem|Proyectos NEM]]
- [[02-grupos-y-pertenencia|Grupos y pertenencia]]
- [[03-contenido|Contenido del proyecto]]
- [[04-actividades-y-entregas|Actividades y entregas]]
- [[05-retroalimentacion|Retroalimentación]]
- [[06-chat-ia|Chat con IA]]
- [[07-mensajeria|Mensajería]]
- [[08-app-docente|App docente]]
- [[09-app-estudiante|App estudiante]]
- [[10-robot|Robot]]
- [[11-contrato-y-calidad|Contrato y calidad]]
- [[12-harness-ia|Harness de IA]]

## 4. Operación

- [[demo-fase-1|Demo de la Fase 1]]
- [[entorno-local|Entorno local]]
- [[evaluacion-ia|Evaluación de IA]]
- [README del repositorio](README.md)
- [API](software/services/api/README.md)
- [App docente](software/apps/docente-web/README.md)
- [App estudiante (PWA)](software/apps/estudiante-pwa/README.md)

## 5. Decisiones

- [[ADR-001-base-de-datos|ADR-001 — MongoDB]]
- [[ADR-002-organizacion|ADR-002 — Organización del repositorio]]
- [[ADR-003-proyecto-nem-y-grupo|ADR-003 — Proyecto NEM y grupo]]
- [[ADR-004-alcance-fase-1|ADR-004 — Alcance de la Fase 1]]
- [[ADR-005-robot-en-paralelo|ADR-005 — Robot en paralelo]]
- [[ADR-006-mensajeria-delgada|ADR-006 — Mensajería delgada]]
- [[ADR-007-pwa-app-estudiante|ADR-007 — App estudiante PWA]]
- [[ADR-008-harness-ia-unico|ADR-008 — Harness de IA único]]
- [[ADR-009-autenticacion-cookie|ADR-009 — Autenticación con cookie httpOnly]]

## 6. Robot

- [[Guía de ensamble y distribución]]
- [[Esquemas de conexión]]
- [[Esquemas de conexión — diseño]]
- [[Lista de componentes]]
- [[Lista específica de componentes y materiales a comprar]]
- [[Referencias de los componentes]]
- [[Lectura comentada de los esquemas]]
- [[Etiquetas de los esquemas]]
- [[Cómo se conecta cada esquema]]
- [[Revisión de esquemas]]
- [[Plan de estudio — electrónica y firmware]]
- [[auditoria_impresion|Auditoría de impresión]]
- [[guia_compra|Guía de compra]]
- [[lista_compra|Lista de compra]]
- [Manual de montaje en protoboard](robot/manuales/montaje/README.md)
- [Abrir manual de montaje](robot/manuales/montaje/index.html)
- [Proyecto KiCad](robot/electronica/robot_learning_kids.kicad_pro)
- [Firmware de banco (voz/API)](robot/firmware-bench/README.md)
- [Piezas imprimibles](robot/mecanica/imprimibles/)

## 7. Código y contrato

- [API](software/services/api/README.md)
- [Servicio de voz](software/services/voz/)
- [Contrato](software/packages/contrato/README.md)
- [Firmware](robot/firmware/README.md)

## Regla de oro

Si una nota, un documento o un comentario de código contradice a
[[Declaraciones]], manda la constitución. Si la constitución cambia, se registra
un ADR y se actualiza el resto.
