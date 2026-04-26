// ─── Datos del negocio ────────────────────────────────────────────────────────
// Cambiá estos valores y todo el sitio se actualiza solo.

export const BUSINESS_NAME = 'Impresión 3D Luján';
export const BUSINESS_TAGLINE = 'Servicio de impresión 3D con retiro en Luján';
export const BUSINESS_CITY = 'Luján, Buenos Aires';

// WhatsApp — formato internacional SIN "+" ni espacios ni guiones.
// Argentina: 54 + 9 (móvil) + código de área + número.
// Tu número: +54 2323 55 5288 → 5492323555288
export const BUSINESS_WHATSAPP = '5492323555288';

// Helper: genera un link wa.me con mensaje pre-cargado.
export const buildWhatsAppLink = (message = '') => {
  const base = `https://wa.me/${BUSINESS_WHATSAPP}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
};

// Mensaje por defecto para pedidos de producto.
export const productOrderMessage = (productName, price) => {
  const priceStr = price ? ` (${price})` : '';
  return `Hola! Me interesa pedir "${productName}"${priceStr}. ¿Me confirmás disponibilidad y cómo seguimos?`;
};

// Mensaje por defecto para consultas generales.
export const generalInquiryMessage = () => (
  'Hola! Quería hacer una consulta sobre impresión 3D.'
);
