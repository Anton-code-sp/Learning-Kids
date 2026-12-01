# SDD ledger — plan: C:\Learning kids\docs\superpowers\plans\2026-11-22-esquemas-conexion-kicad.md

Setup: no git repository exists in C:\Learning kids (verified in the environment block: "Is directory a git repo: no").
Ruling: no git, no worktree; versioning = snapshot copies into electronica\_historial\ per the plan's Global Constraints; BASE/HEAD tracking replaced by the snapshot stamps.
Cost if wrong: no diff-based review possible; the final review reads the .kicad_sch files and the netlist instead of a patch.

Spec: docs/obsidian-docs/Esquemas de conexión — diseño.md (read, present).

Pre-flight: no shared-interface conflicts found.
- Task 3 ports vs Tasks 4-11 consumption: 4+28+7+7+9+8+7 declared, each consumer's list matches its sheet's ports.
- Task 2 lib_ids vs Tasks 4-11: all 22 symbol names match by lib_id; Device:C_Polarized resolves through the Device entry of Task 1's table.
- Task 2 ESP32_S3 numbering (1..22 = J1, 23..44 = J3) vs Task 5 pin table: consistent.

Verified tool behaviour before starting (spike in %TEMP%\opencode\kicad-spike): create_symbol + add_symbol resolve only with a project sym-lib-table; add_wire connects only on exact pin coordinates; add_sheet creates child files with hierarchical labels at x=30, y=40+5i; export_schematic_svg/pdf and run_erc work via kicad-cli 10.0.8.

Task 1: complete (snapshot 2026-11-22-1428-t1, ERC 0 errores, SVG 67.971 B).
Task 1: Ruling: export_schematic_svg trata output_path como CARPETA y deja dentro un SVG con nombre aleatorio — se exporta a _export\<hoja>.svg como carpeta, se copia el unico svg a _export\svg\<hoja>.svg y se borra la carpeta — coste si me equivoco: una ruta de exportacion duplicada, trivial.
Task 2: Ruling: los nombres de pin puramente numericos ((name 1 ...)) hacen que KiCad rechace el archivo entero; el ESP32 usa IO0..IO48 en vez de 0..48 — coste: el lector ve IO4 donde esperaba 4, sin ambiguedad.
Task 2: complete (22 simbolos, todos resolved:true con el numero de pines esperado; snapshot 2026-11-22-1428-t1).
Task 3: complete (9 hojas, 70 puertos, 70 matched, 0 mismatches).
Task 4: complete (VBAT 3 nodos, 5V 3, GND 6, BAT_P/BAT_SW/CHG_P/CHG_N correctos; 3V3 sin nodos a proposito).
Task 5: Ruling: los pines con no_connect SI aparecen en el netlist como unconnected-(U1-...); la comprobacion del plan exigia "sin resultados" y era falsa — se verifica en cambio que las 28 redes con nombre existen y que ningun pin usado queda unconnected.
Task 5: complete (28 redes /ESP32/ correctas, 12 no_connect esperados).
Task 6: complete (BCLK con U2.3 y U3.6; SPK_P/N solo entre U3 y LS1; C4 en 5V/GND).
Task 7: complete (3V3 con U4.1, U4.8, J2.1, J2.8, J2.11; siete redes de pantalla 1:1 con el conector).
Task 8: complete (VBAT/5V/GND y ENA/ENB/IN1-4 en U5; M1A/M1B/M2A/M2B entre U5 y los motores).
Task 9: Ruling: los valores de simbolo puramente numericos se escriben sin comillas ((property "Value" 150)) y rompen la carga igual que los nombres de pin; "150" pasa a "150R" — coste: el valor lleva una R de mas.
Task 9: Ruling: la hoja se rehizo desde cero porque su archivo habia quedado ilegible; se conservo el uuid del hijo escribiendo el esqueleto a mano para no tocar el bloque del padre — coste: ninguno, la hoja es identica en contenido.
Task 9: Ruling: los capacitores y 3 de las resistencias de 01_alimentacion y 03_audio siguen usando Device:C y Device:C_Polarized porque esos dos archivos cargan y su netlist es correcto; solo se sustituyo Device:R por RES en la hoja rehecha — coste: el proyecto mezcla dos librerias; si mas adelante KiCad se queja, se sustituyen.
Task 9: complete (5V, ECHO con divisor R1/R2, LR/LG/LB, BR/BG/BB, LED_R/G/B, RF con B1; los 9 archivos cargan con kicad-cli).
Task 10: complete (RF_DATA con U9.2 y U7.14; OSC con R17; A0-A7 a GND; sin divisor en VT).
Task 11: complete (AD8..AD11 con pulsador, diodo y pull-up; TE con los cuatro catodos y R15; RF_TX entre U8 y U10).
Task 12: Ruling: los puertos jerarquicos de hojas distintas NO se conectan entre si en KiCad (habria que cablearlos en la raiz); se convierten todas las etiquetas locales a global_label por reescritura de texto — coste: si un nombre se repite entre hojas se unen redes que no debian, controlado porque todos los nombres son unicos.
Task 12: Revision final (subagente): 2 Criticos y 1 Importante, todos corregidos:
 - LED en anodo comun con NPN en el lado bajo (el catodo comun anterior dejaba el dado cortocircuitado). Hoja 06 rehecha.
 - OSC1/OSC2 estaban uniendo el mando con el receptor; renombrados a OSC1_RX/OSC2_RX y OSC1_TX/OSC2_TX. Hoja 07 y 08 rehechas.
 - Los diodos de TE estaban invertidos y dejaban TE siempre en bajo; ahora pulsador a GND, pull-up a VBTX y diodo con anodo en TE. Hoja 08 rehecha. Bits activos en bajo.
 - Ademas: receptor 433 y HT12D pasan a 3,3 V para no meter 5 V en cuatro GPIO; desaparecen los divisores de VT y de los bits. La masa del mando se separa como GND_TX.
Task 12: Ruling: la nota de la boveda y la lista de componentes se actualizan con los 3,3 V del bloque RF y sin las resistencias de 20k — coste: si el receptor a 3,3 V no alcanza, se vuelve a 5 V con cuatro divisores.
Task 12: complete (ERC 0 errores 0 avisos, 83 redes, 9 SVG y PDF exportados a docs/obsidian-docs/esquemas, snapshot 2026-11-22-1513-final).
Rebuild visual (peticion del usuario: mas espacio, mas intuitivo, cajas mayores):
- Libreria regenerada a mano: paso de pines 5,08 mm (antes 2,54), cuerpo 22-30 mm, pines de 5,08, texto de pin 1,5 mm.
- Eliminadas las columnas de puertos jerarquicos de las 8 hojas y los 169 pines de las hojas en la raiz.
- Cableado real (no etiquetas) en: cadena de potencia, altavoz, motores, divisor del sensor, las tres cadenas del LED y los canales del mando. Las etiquetas quedan solo para lo que viaja entre hojas.
- Ruling: select_sheet falla en silencio si la ruta no existe y las llamadas siguientes escriben en la hoja anterior; ahora cada bloque comprueba la respuesta y aborta. Coste: ninguno.
- Ruling: un (at None) en una etiqueta invalida el archivo entero y KiCad lo carga a medias sin avisar; el validador de lab() exige coordenadas numericas. Coste: ninguno.
- Ruling: el export de netlist puede quedar cacheado; se borra el .net antes de exportar. Coste: ninguno.
- Resultado: 9 archivos cargan, 84 redes, ERC 0 errores 0 avisos, 9 SVG y PDF reexportados.
Revision tecnica externa (22 nov): validada contra el netlist.
- 1.1 (boton en LED_R): FALSO en el netlist (B1 estaba en RF); el dibujo si era confuso. Se separo a GPIO 3 como BTN.
- 1.2 (SD del MAX al aire): cierta. SD pasa a Vin.
- 1.3 (LM2596 no regula cerca del corte): cierta. Se mantiene el modulo por decision del usuario; se documenta corte a 6,6 V y la salida buck-boost como cambio futuro.
- 2.2 (GPIO 3 y 46 de arranque): cierta. RF_D10 pasa a GPIO 48 y RF_D11 a GPIO 38 (pines del LED integrado, solo cosmetico); el boton usa GPIO 3.
- 2.3 (parada por perdida de RF): es firmware, no esquema; requisito anotado.
- 2.4 (osciladores a 3,3 V y sensibilidad): cierta. Bloque RF vuelve a 5 V con CD4050 (entradas 3,5,7,9,11; salidas 2,4,6,10,12; VCC 1; GND 8) alimentado a 3,3 V.
- Paginas 8-9 cortadas: cierta. Todas las hojas pasan a A3.
- Nuevo requisito: quinto pulsador "escuchar" en el mando, directo entre TE y GND_TX (patron 1111, sin GPIO extra).
- Resultado: 9 archivos cargan, 91 redes, ERC 0/0, 9 SVG y PDF reexportados.
