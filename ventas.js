// Ventas del plan Pro (Polar). La página de inicio y el editor leen este archivo.
//
// Mientras "abiertas" sea false, los botones de compra dicen "Muy pronto" y la
// versión gratis no tiene límite de descargas. Cuando Polar apruebe la cuenta y
// acepte pagos reales, se cambia a true y queda todo andando: los botones llevan
// al pago y la versión gratis pasa a 3 descargas por día.
window.VENTAS = {
  abiertas: false,
  organizationId: 'acfa9924-57ae-4061-8655-0982a0d5bb6e',
  checkout: {
    mensual: 'https://buy.polar.sh/polar_cl_X48avIHjzFWYneoO68ly5F8c7DvY2mNjQIN4h1zYKfe',
    anual: 'https://buy.polar.sh/polar_cl_MNpxOU4g0SkrpREZBlcelEmP4rcJBJN0JLQKL1v0Da2',
    vida: 'https://buy.polar.sh/polar_cl_6prMRph0DT7CE2pHpUUZF4Fz24UKmapQKCS7c0dBPuh',
  },
};
