# LabLira 8-Bit — El protocolo perdido

Juego web de **lógica bioquímica** con estética pixel art de 8 bits. Sin plataformas, sin combate y sin reflejos: cada prueba se resuelve con clics, selección de opciones o controles lentos de pH/temperatura.

## Cómo ejecutarlo

Abre `index.html` en cualquier navegador moderno. No necesita servidor, instalación ni conexión a internet. Todo está en HTML, CSS y JavaScript puro.

## Contenido

- **Pantalla de título**, breve narrativa y mensaje final con informe de resultados.
- **16 pruebas** repartidas en 5 estaciones de dificultad creciente (aprox. 15–45 min):
  1. Emparejar enzimas con sustratos (3, 4 y 5 parejas).
  2. Balancear reacciones con contador de átomos en vivo.
  3. Ajustar pH y temperatura / asignar ambientes a enzimas.
  4. Ordenar rutas metabólicas (glucólisis, ciclo de Krebs, cadena respiratoria).
  5. Elegir el método de purificación adecuado con pistas y explicaciones.
- **Guardado automático** en `localStorage`: puedes cerrar y continuar después.
- **Pista opcional** en cada prueba y explicaciones educativas tras cada respuesta, acierto o error.
- Sonido opcional con Web Audio y respeto a `prefers-reduced-motion`.

## Controles

| Acción | Control |
| --- | --- |
| Emparejar | Clic en enzima y clic en sustrato |
| Balancear | Botones `−` / `+` de cada coeficiente |
| Condiciones | Deslizadores (también funcionan con flechas del teclado) o selector |
| Ordenar | Clic en los pasos y botones `▲` `▼` `×` |
| Purificar | Clic en la opción elegida |
| Comprobar | Botón `✓ COMPROBAR` (en las pruebas que no se validan solas) |
| Sonido | Botón 🔊 o tecla `M` |

No hay vidas, penalizaciones de tiempo ni fallos definitivos: equivocarse muestra una explicación y permite intentarlo de nuevo.
