// Ventas del plan Pro (Polar). La página de inicio y el editor leen este archivo.
//
// Mientras "abiertas" sea false, los botones de compra dicen "Muy pronto" y la
// versión gratis no tiene límite de descargas. Cuando Polar apruebe la cuenta y
// acepte pagos reales, se cambia a true y queda todo andando: los botones llevan
// al pago y la versión gratis pasa a 3 descargas por día.
window.VENTAS = {
  abiertas: false,
  organizationId: '58e2bfc7-820b-45c8-8f8c-455aa590dae3',
  benefitId: '08c81025-f395-4462-a4b7-5266a5f4452c', // "Clave de licencia Pro" en Polar
  checkout: {
    mensual: 'https://buy.polar.sh/polar_cl_BXoIU2qmZsvQd2AplKwf4K4abmZbPB09AsEIg46uMyk',
    anual: 'https://buy.polar.sh/polar_cl_NUsJcXFYFhOysPzxZwmniYyK24gCGer06L5pc2WZl5W',
    vida: 'https://buy.polar.sh/polar_cl_50l99WOCEsZVThiSDmqSROni5tP8EV9ruwZ5a0jlwuH',
  },
};
