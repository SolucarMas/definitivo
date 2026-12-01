# Ramce’s — Atelier digital

Rediseño integral de la propuesta original de joyería. Proyecto estático, listo para GitHub Pages.

## Cómo abrir o publicar
1. Extrae el ZIP completo. No cambies los nombres ni la estructura de las carpetas.
2. Abre `index.html` en Chrome o Edge para una vista local. Para el funcionamiento más consistente, sirve la carpeta mediante un servidor estático (p. ej., Live Server de VS Code).
3. En GitHub Desktop abre tu repositorio, copia `index.html`, `assets/`, `.nojekyll` y este documento en su carpeta raíz. Si quieres conservar los archivos fuente de Blender, copia también `fuentes-3d/`.
4. Haz commit y Push origin. En Settings > Pages, selecciona la rama correspondiente y la carpeta raíz.

## Cambios
- Identidad visual propia: marfil, champán, tonos ciruela y tipografía editorial.
- Portada con imágenes locales de las cuatro reconstrucciones existentes; filtros, tarjetas, navegación, ventanas y móvil rediseñados.
- Se conservan las 19 fichas de catálogo y los ocho productos de demostración.
- Las cuatro geometrías 3D se conservan sin modificar. Se carga el visor y la geometría de la pieza elegida al activar 3D. El visor existente ofrece una alternativa 360° cuando WebGL no está disponible.
- HTML separado de CSS y JavaScript. Previsualizaciones WebP locales; PNG originales preservados para las fichas.
- El directorio fuentes-3d conserva el OBJ/MTL y los mapas originales; no es necesario para ejecutar la web.

## Alcance y pruebas
- Prototipo no oficial: no cobra dinero ni tiene administración segura ni inventario real. Las reconstrucciones son ilustrativas.
- Las fotografías oficiales no incluidas en el ZIP siguen dependiendo de las URLs originales; cuando no cargan, se muestra un estado de imagen no disponible. El mapa también necesita conexión.
- Prueba local de interfaz mediante Chromium con HTML y recursos inyectados: 19 fichas, 8 productos demo, filtro Colgantes (6), búsqueda San Expedito (1), apertura de ficha, alternativa 360°, favoritos y navegación móvil de 390 px sin desbordamiento horizontal. Sin errores JavaScript detectados en esa prueba. Las restricciones de navegación del entorno impidieron probar la carga real desde un servidor y WebGL acelerado. La publicación en GitHub y la carga externa deben comprobarse en el navegador de destino.


## Actualización de catálogo
Diez imágenes retocadas con IA, extraídas de las vistas previas aprobadas, incorporadas como archivos WebP locales. Son representaciones ilustrativas; contrastar los detalles con las fotografías originales antes de publicar comercialmente. Los enlaces a las fichas oficiales se conservan.

## Escaparate interactivo
- El catálogo real ahora es una fila horizontal con cuatro tarjetas en escritorio, tres en pantallas medianas y dos en móvil. Flechas manuales, desplazamiento táctil y arrastre con ratón.
- Los filtros y el buscador reinician el carrusel; el indicador de rango y la barra muestran el avance. No hay reproducción automática.
- Las fichas sin modelo 3D abren una vista rápida con zoom y enlaces oficiales. Las cuatro piezas con 3D conservan su visor.
- Se respeta la preferencia de movimiento reducido. Los cambios se encuentran en index.html, assets/app.js, assets/atelier.css y assets/atelier.js.
- Para probar en local, ejecuta `python -m http.server 8000` desde la carpeta y abre http://localhost:8000.

## Cuatro fotografías adicionales
Se incorporan las versiones retocadas aprobadas de Colgante Cara de Cristo, Colgante San Expedito, Anillo floral con circones y Anillo con relieve de Cristo, en WebP local con transparencia. Se mantiene el resto de la versión interactiva. Las fotografías generadas pueden variar respecto de los originales; verificar antes de uso comercial.
