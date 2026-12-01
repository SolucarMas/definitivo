# Pruebas V2.5 Premium

- Validación de los scripts con node --check: correcta.
- Chromium a 1440 px con recursos HTTPS bloqueados: cuatro PNG de 1122 × 1402 cargados, apertura automática de las cuatro fichas, cambio de perspectiva con los controles y cierre; sin errores JavaScript.
- WebGL no disponible en el entorno, incluso con renderizado por software: se verificó el respaldo 360°, no la ejecución del shader.
- Pendiente: prueba de WebGL en el navegador del usuario y despliegue efectivo de GitHub Pages.

## V2.5.1
Chromium mediante HTML autocontenido (set_content), 1440×900 y 390×844, WebGL deshabilitado. Las cuatro fichas reales abren; transición visible, limpieza al finalizar, giro alternativo 360°, cierre y apertura posterior, movimiento reducido y ausencia de errores JS comprobados. Navegación file:// bloqueada por el entorno; no se verificó la publicación GitHub ni WebGL.

## V2.5.2 — Zoom focal
La apertura de las cuatro joyas premium usa coordenadas individuales de la pieza dentro del PNG, ampliación progresiva, desvanecimiento del estuche mediante una máscara suave y fundido hacia el visor activo (900 ms). No se modifican los PNG ni los modelos. No es una reconstrucción exacta de la parte oculta en el estuche: se trata de una transición visual. Se conserva el modo de movimiento reducido.

Prueba Chromium sin WebGL: las cuatro fichas, giro 360°, cierre, reapertura y movimiento reducido pasaron en 1440 y 390 px antes del ajuste final de opacidad. La repetición tras ajustar el fundido agotó el tiempo del entorno; falta verificar la última variante visual y WebGL en vivo.
