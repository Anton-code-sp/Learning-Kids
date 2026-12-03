# ADR-007 — App del estudiante como PWA

- **Fecha:** 2026-12-03
- **Estado:** aceptada
- **Reemplaza:** `Declaraciones.md` §3.1 (React Native)

## Contexto

La constitución proponía React Native para la app del estudiante. La Fase 1
necesita login, contenido, actividades, retroalimentación, chat y mensajería;
no necesita cámara, Bluetooth, NFC, sensores ni procesos en segundo plano.

El proyecto prioriza bajo costo, facilidad de distribución y mantenibilidad. Una
app nativa obliga a configurar Android Studio o Xcode, generar binarios y
publicar en tiendas; una PWA se distribuye con un enlace o un QR y se actualiza
sola.

## Decisión

La app del estudiante será una **PWA** construida con:

- React
- TypeScript
- Vite
- Manifest e iconos
- Service worker para el shell de la aplicación
- HTTPS en producción

La app del docente comparte el mismo stack y puede ser instalable también. Si
más adelante la entrega exige un APK, la PWA se envuelve con **Capacitor** sin
reescribir la aplicación.

## Consecuencias

- Una sola base de código para docente y alumno, con componentes y tipos
  compartidos.
- No hay tiendas de aplicaciones, cuentas de desarrollador ni revisiones.
- La distribución es por enlace o QR.
- La PWA debe servirse por HTTPS (o `localhost` en desarrollo) para que el
  service worker funcione.
- La autenticación debe preferir cookies `httpOnly`, `Secure` y `SameSite`;
  si se usa Bearer, no se guarda en `localStorage` sin protección.
- El contenido y las entregas requieren conexión en Fase 1. El service worker
  cachea el shell, no el contenido completo.
- En iOS la instalación es manual desde Safari y las notificaciones push son más
  limitadas. No son requisitos de Fase 1.
- No hay acceso a hardware nativo avanzado. No se necesita en Fase 1.

## Alternativas descartadas

- **React Native:** más herramientas, builds nativos y tiendas; no aporta nada
  al alcance de Fase 1.
- **Android nativo:** duplica el trabajo y excluye iOS y escritorio.
- **Web responsive sin PWA:** funciona, pero no es instalable y no tiene el
  comportamiento de app.
- **Expo / React Native Web:** mantiene la complejidad de React Native sin las
  ventajas de una PWA pura.

## Lo que no cambia

- La API, el contrato, el modelo de datos y la autenticación.
- La app del docente.
- El robot y su firmware.
- La regla de que la app no contiene lógica crítica ni claves.

## Criterio para volver a nativo

Solo si aparece una necesidad real de hardware, push confiable en iOS,
funcionamiento offline completo o presencia en tiendas. En ese caso se evalúa
Capacitor antes que reescribir.
