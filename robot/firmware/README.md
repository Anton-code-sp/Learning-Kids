# Firmware del robot

**Estado:** pendiente.

> Para probar voz, API e IA antes de la autenticación definitiva, usa
> [`../firmware-bench/`](../firmware-bench/). Ese firmware es solo de banco.

Objetivo: firmware para ESP32-S3 (PlatformIO, C++) que:

- Capture audio por I2S (INMP441).
- Reproduzca audio por I2S (MAX98357A).
- Se conecte por Wi-Fi y use HTTPS contra `/api/robot/*`.
- Controle motores y sensor de distancia.
- Lea el mando RF de 433 MHz y el botón de respaldo.
- Dibuje la cara en la pantalla TFT ST7796S.
- Valide los comandos contra la lista blanca y detenga los motores ante
  obstáculos, pérdida de conexión o parada física.

Contrato de referencia: `software/services/api/README.md` (sección Robot).
