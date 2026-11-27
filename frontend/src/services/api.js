// Cliente HTTP (Axios) hacia la API de FastAPI. Todas las llamadas pasan por aquí.
import axios from 'axios';

const http = axios.create({ baseURL: '/api' });

const TOKEN_KEY = 'turisconecta_token';

export const token = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

http.interceptors.request.use((config) => {
  const t = token.get();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

// Mensaje legible a partir de un error de FastAPI (detail puede ser texto o lista).
export function mensajeError(err, porDefecto = 'Algo salió mal. Intenta de nuevo.') {
  const d = err?.response?.data?.detail;
  if (typeof d === 'string') return d;
  if (Array.isArray(d) && d.length) return d.map((e) => e.msg.replace(/^Value error, /, '')).join(' ');
  return porDefecto;
}

const get = (url, params) => http.get(url, { params }).then((r) => r.data);
const post = (url, data) => http.post(url, data).then((r) => r.data);
const patch = (url, data) => http.patch(url, data).then((r) => r.data);
const put = (url, data) => http.put(url, data).then((r) => r.data);

export const api = {
  // Cuentas
  registro: (datos) => post('/auth/registro', datos),
  login: (email, clave) => post('/auth/login', { email, clave }),
  me: () => get('/auth/me'),
  perfil: (datos) => put('/auth/perfil', datos),
  // Público
  localidades: () => get('/localidades'),
  servicios: (params) => get('/servicios', params),
  servicio: (id) => get(`/servicios/${id}`),
  blog: () => get('/blog'),
  blogEntrada: (slug) => get(`/blog/${slug}`),
  contacto: (datos) => post('/contacto', datos),
  impacto: () => get('/impacto'),
  ranking: () => get('/ranking'),
  pobladores: () => get('/pobladores'),
  // Turista
  planificar: (datos) => post('/itinerarios', datos),
  itinerarios: () => get('/itinerarios'),
  itinerario: (id) => get(`/itinerarios/${id}`),
  cotizar: (datos) => post('/reservas/cotizar', datos),
  reservar: (datos) => post('/reservas', datos),
  misReservas: () => get('/reservas/mias'),
  cancelar: (id) => post(`/reservas/${id}/cancelar`),
  valorar: (id, datos) => post(`/reservas/${id}/valoracion`, datos),
  // Poblador
  misServicios: () => get('/poblador/servicios'),
  publicar: (datos) => post('/poblador/servicios', datos),
  editarServicio: (id, datos) => put(`/poblador/servicios/${id}`, datos),
  pausarServicio: (id, activo) => patch(`/poblador/servicios/${id}`, { activo }),
  reservasRecibidas: () => get('/poblador/reservas'),
  cambiarEstado: (id, estado) => patch(`/poblador/reservas/${id}`, { estado }),
  ingresos: () => get('/poblador/ingresos'),
  demanda: () => get('/poblador/demanda'),
  descargar: (ruta) => http.get(`/poblador/${ruta}`, { responseType: 'blob' }).then((r) => r.data),
};
