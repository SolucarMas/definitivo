# Pruebas V2.6

- Se generaron y revisaron visualmente las cuatro vistas iniciales, a partir de las mallas actualizadas.
- Chromium escritorio 1440×900 con red externa bloqueada y movimiento reducido: cuatro PNG, apertura automática, giro, restablecimiento mediante Home y cierre correctos en el respaldo 360°; sin errores JavaScript.
- La prueba móvil agotó el tiempo disponible; no se verificó esta versión en celular.
- WebGL no estuvo disponible en el entorno, por lo que el shader nuevo no se pudo ejecutar en navegador. No se ha verificado el despliegue en GitHub.
- Se mantienen las geometrías aproximadas de origen; los reflejos de gemas son una aproximación y no refracción física completa.
- Validación sintáctica de los seis scripts incluidos mediante Node: correcta.
