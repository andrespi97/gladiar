// Datos de la empresa usados en varias partes de la web (footer, SEO, páginas legales, formulario).
// Los marcados con TODO son provisionales: sustituir por los reales antes de publicar.

export const SITE = {
	name: 'Gladiar',
	title: 'Gladiar — Software que entrega resultados',
	description:
		'Webs que venden y software a medida para autónomos y PYMES. Del boceto al primer prototipo en 2 semanas, código 100 % tuyo y 30 días de garantía. Desde Redondela (Galicia).',
	// TODO: confirmar el email de contacto (sale del borrador de la landing).
	email: 'hola@gladiar.com',
	city: 'Redondela',
	region: 'Pontevedra',
	country: 'ES',
	// TODO: datos legales para aviso legal y privacidad.
	legal: {
		owner: 'Andrés Piñeiro', // TODO: razón social o nombre completo del titular
		taxId: '[NIF pendiente]', // TODO
		address: '[Dirección pendiente], 36800 Redondela (Pontevedra)', // TODO
	},
};

// Rutas internas con el prefijo `base` de astro.config (en GitHub Pages la web vive en /gladiar/).
// Úsalo para todo enlace o recurso que empiece por «/».
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (path: string) => `${BASE}${path}`;

// Access key de Web3Forms (https://web3forms.com): gratis, se obtiene con el email de destino.
// Ponla en .env como PUBLIC_WEB3FORMS_KEY=... (es pública por diseño: solo permite enviar a ese email).
export const WEB3FORMS_KEY: string = import.meta.env.PUBLIC_WEB3FORMS_KEY ?? '';

export const FAQ = [
	{
		q: '¿Cuánto tarda el desarrollo?',
		a: 'El prototipo lo tienes en 2 semanas. Un producto completo, listo para producción, tarda entre 4 y 8 semanas según el alcance. Verás avances cada semana, no una gran revelación al final.',
	},
	{
		q: '¿Cuánto cuesta?',
		a: 'Depende del alcance, así que te lo concretamos en tu hoja de ruta gratuita. Siempre con precio cerrado por proyecto: sabes lo que pagas antes de empezar, sin cuotas ni permanencias.',
	},
	{
		q: '¿Y si el resultado no me convence?',
		a: 'Tienes 30 días de garantía total: si el software no te ahorra tiempo o no te ayuda a vender más, te devolvemos el dinero. El riesgo es nuestro, no tuyo.',
	},
	{
		q: '¿El código es mío?',
		a: 'Sí, el 100 %. Sin licencias raras ni dependencias que te aten a nosotros. Si mañana quieres trabajar con otro equipo, te lo llevas todo.',
	},
	{
		q: 'Mi negocio no es tecnológico, ¿me servirá?',
		a: 'Mejor que a uno que sí lo es. Logística, comercio, servicios, educación: justo donde el software malo más horas roba. Hablamos tu idioma, no el de los técnicos.',
	},
	{
		q: '¿Puedo empezar pequeño y escalar después?',
		a: 'Es la forma habitual de trabajar con nosotros. Empezamos por un prototipo para validar la idea, lo ampliamos cuando ves que funciona y seguimos evolucionándolo a medida que tu negocio crece.',
	},
];
