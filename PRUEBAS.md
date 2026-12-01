# Pruebas V2.6.3
- Chromium escritorio 1440 × 900, WebGL desactivado: los cuatro productos abren en fotografía; con el botón activan el visor 360°, giran, acercan, restablecen la escala 0.72 y vuelven a la foto. Cierre y reapertura correctos, sin errores JS reportados.
- Prueba móvil interrumpida por límite de ejecución. WebGL no verificado. El modo 360° conserva los renders transparentes de V2.6.2; el fondo negro se aplica también a ellos. La nueva luz principal y relleno ambiental corresponden al shader WebGL.
- La transición automática de la ficha se sustituye por fundido al activar el 3D, respetando movimiento reducido.
