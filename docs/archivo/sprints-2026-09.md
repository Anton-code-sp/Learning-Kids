# Sprints Reestructurados - Proyecto Learning Kids

## Alcance del Proyecto
Aplicación educativa para niños con funcionalidades web para docentes y alumnos, seguido de integración de móvil, escritorio y robot según dependencias tecnológicas.

## Sprint 0 - Configuración Inicial
- Configurar repositorio y entorno de desarrollo
- Definir arquitectura del sistema y base de datos
- Implementar autenticación y roles (docente/estudiante)
- Crear endpoints básicos de API
- **Entregable**: Estructura base del proyecto y login funcional

## Sprint 1 - MVP Aplicación Web (Profesores y Alumnos)
- **Backend**: CRUD de usuarios, estudiantes, grupos y actividades
- **Frontend**: Interfaz web responsive para docentes y alumnos
- **Funcionalidades básicas**:
  - Panel de control del docente
  - Lista y perfil de estudiantes
  - Creación y consulta de actividades
  - Mensajería básica docente-estudiante
- **Entregable**: MVP web funcional para usuarios docentes y alumnos

## Sprint 2 - Integración Móvil
- Conectar aplicación móvil con la API del Sprint 1
- Autenticación móvil y sesión persistente
- Perfil de estudiante en móvil
- Consulta de actividades y entregas
- **Entregable**: Aplicación móvil funcional conectada al MVP web

## Sprint 3 - Integración Escritorio
- Conectar aplicación escritorio con la API
- Gestión de estudiantes y grupos desde escritorio
- Creación y consulta de actividades
- Comunicación docente-estudiante
- **Entregable**: Aplicación escritorio funcional integrada

## Sprint 4 - Funcionalidades Avanzadas - Robot
- Integración ESP-32 con la API
- Configuración y prueba de motores
- Prueba de sensores
- Ensamblaje de circuito
- **Entregable**: Sistema robot básico controlado por la API

## Sprint 5 - IA y Chat
- Integrar endpoint de chat con IA
- Historial de conversaciones
- Filtros de contenido
- Pruebas de IA
- **Entregable**: Chat con IA funcional en la plataforma web

## Sprint 6 - Integración Completa y Testing
- Probar base de datos completa
- Probar autenticación en todas las plataformas
- Probar actividades y entregas
- Probar chat IA
- Probar comunicación docente-estudiante
- Probar robot
- Corregir errores críticos
- **Entregable**: Plataforma estable con todas las funcionalidades

## Sprint 7 - Preparación de Entrega
- Documentación: manual de usuario y técnico
- Preparar presentación y demostración final
- Pruebas de seguridad y usabilidad
- **Entregable**: Versión final lista para presentar

### Nota sobre dependencias tecnológicas:
1. MVP web es la base sobre la cual se construyen todas las demás
2. Móvil y escritorio son paralelos y pueden ocurrir en secuencia corta
3. Robot y IA son funcionalidades avanzadas que requieren estabilidad del sistema base
4. El orden respeta la complejidad creciente y las dependencias de infraestructura