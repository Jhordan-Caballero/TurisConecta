export const CONTACTO = {
  telefono: '+51 054 000 000',
  correo: 'hola@turisconecta.pe',
  direccion: 'Av. Ejército 123, Arequipa, Perú',
  horario: 'Lunes a sábado, 8:00 a 18:00',
};
// Reemplazar por las cuentas reales del proyecto.
export const REDES = [
  { nombre: 'Facebook', url: 'https://www.facebook.com/' },
  { nombre: 'Instagram', url: 'https://www.instagram.com/' },
  { nombre: 'YouTube', url: 'https://www.youtube.com/' },
  { nombre: 'WhatsApp', url: 'https://wa.me/51000000000' },
];
export const ENLACES_EXTERNOS = [
  { texto: 'Promperú: portal oficial de turismo del Perú', url: 'https://www.peru.travel/' },
  { texto: 'SERNANP: áreas naturales protegidas', url: 'https://www.sernanp.gob.pe/' },
];
export const CATEGORIAS = ['Hospedaje', 'Guiado', 'Gastronomía', 'Actividad', 'Artesanía'];
export const INTERESES = ['Aventura', 'Cultura', 'Comida', 'Naturaleza'];
export const RITMOS = [
  { valor: 'relajado', texto: 'Relajado (1 actividad al día)' },
  { valor: 'equilibrado', texto: 'Equilibrado (2 al día)' },
  { valor: 'intenso', texto: 'Intenso (3 al día)' },
];
const IMAGEN = {
  Hospedaje: '/img/hospedaje.svg',
  Guiado: '/img/guiado.svg',
  Gastronomía: '/img/gastronomia.svg',
  Actividad: '/img/actividad.svg',
  Artesanía: '/img/artesania.svg',
};
export const imagenDe = (categoria) => IMAGEN[categoria] || '/img/actividad.svg';

// Imagen principal del inicio. Para usar una foto de internet, pega aquí su enlace (https://...).
export const HERO_IMAGEN = '';
// Fotos opcionales por localidad: { Chivay: 'https://...', Yanque: 'https://...' }. Si falta, se usa el paisaje por defecto.
export const IMAGENES_LOCALIDAD = {};
export const imagenLocalidad = (nombre) => IMAGENES_LOCALIDAD[nombre] || '/img/banner-colca.svg';

// Acepta solo enlaces http(s); sirve para mostrar la vista previa antes de guardar un servicio.
export const esUrlImagen = (texto) => {
  try {
    const u = new URL(String(texto).trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
};
export const soles = (n) => `S/ ${Number(n || 0).toFixed(2)}`;
export const esTemporadaAlta = () => [6, 7, 8, 12].includes(new Date().getMonth() + 1);
