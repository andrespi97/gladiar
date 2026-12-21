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

## Reglas de la landing

Criterios de conversión y estructura para la web (adaptados para una web de marca, sin caer en estética de embudo agresivo):

- **Regla de corte:** todo lo que no acerque a que un cliente cualificado contacte, se quita.
- **Titular y subtítulo:** el titular promete un resultado concreto y frena al visitante; el subtítulo aclara esa promesa y le da contexto.
- **Visual del hero como prueba:** la pieza visual que acompaña a cada opción del selector enseña el resultado o lo que el cliente va a recibir, no es un adorno vacío.
- **Botón explícito:** dice qué recibe el cliente y cómo, en lugar de un «Enviar» genérico.
- **Formulario que filtra:** pide solo los datos necesarios para recibir contactos cualificados (4 o 5 campos; si supera 5, se divide en varios pasos).
- **Solo 3 objeciones bajo el pliegue:** si hay preguntas frecuentes o puntos extra, se limitan a las 3 dudas más comunes, ordenadas de mayor a menor.
- **Prueba social real:** cuando haya casos reales con permiso, se muestran debajo (sin inventar logos ni cifras).
- **Página corta, móvil y rápida:** mucho espacio en blanco, optimizada para móvil, imágenes y animaciones comprimidas, y textos legales completos.

## Recursos

Todo el material visual está en `recursos/`:

- `gladiar.svg` y `gladiar-logo.png`: el logo, un glaciar geométrico dentro de un hexágono abierto.
- `iceberg/`: el iceberg de la sección de precios, en pixel art. La versión final está en `iceberg/final/`, con y sin textos, las capas por separado y una demo que las anima al hacer scroll.
- `pixel-a-vector/` y `svg-carga/`: animaciones de carga del logo.
- `referencias/curation-by-hero.png`: captura del hero de Curation by, referencia del layout principal.
