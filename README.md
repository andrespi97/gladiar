# Gladiar

Esta carpeta es el proyecto de la web de la empresa **Gladiar**, la marca con la que Andres Piñeiro vende software a medida en Galicia.

La web se enfoca en **resolver problemas con software**. Vende resultados, no tecnología: software que ahorra horas, ordena el negocio y ayuda a vender.

## La web

La landing está en [`recursos/landing-kimi.html`](recursos/landing-kimi.html). Es el borrador de la web de la empresa.

Título de la página: «Gladiar — Software que entrega resultados».

Recorre, en este orden: el problema, qué obtienes, el proceso, resultados, una calculadora de horas perdidas, precios, garantía y preguntas frecuentes.

## Referencias de la landing

Layout principal: [Curation by](https://curation-by.com/).

Captura del hero: [`recursos/referencias/curation-by-hero.png`](recursos/referencias/curation-by-hero.png).

Qué se toma de ese layout:

- **Arriba a la izquierda:** logo y nombre.
- **Arriba a la derecha:** botón de contacto y el control de sonido, el botón con las ondas que activa o silencia el audio.
- **Abajo a la izquierda:** un texto corto y un selector. En la referencia las opciones son Spaces, Brands y Events.
- **Abajo a la derecha:** el texto grande, que cambia según la opción elegida en el selector.
- **En el hero:** una pieza visual que representa la opción elegida. En la referencia es el fondo de partículas, que también cambia con el selector. En Gladiar, esa pieza irá previsiblemente encima del texto de la derecha.

El selector de Gladiar servirá para cambiar entre distintos problemas que resolvemos con software. Las opciones concretas aún no están decididas.

## Recursos

Todo el material visual está en `recursos/`:

- `gladiar.svg` y `gladiar-logo.png`: el logo, un glaciar geométrico dentro de un hexágono abierto.
- `iceberg/`: el iceberg de la sección de precios, en pixel art. La versión final está en `iceberg/final/`, con y sin textos, las capas por separado y una demo que las anima al hacer scroll.
- `pixel-a-vector/` y `svg-carga/`: animaciones de carga del logo.
- `referencias/curation-by-hero.png`: captura del hero de Curation by, referencia del layout principal.
