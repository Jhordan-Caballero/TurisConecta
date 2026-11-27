# API REST (FastAPI)

Documentación interactiva (Swagger): http://localhost:8000/docs. Las rutas de la web pasan por nginx en `/api`.

Autenticación: `Authorization: Bearer <token>`, obtenido en `/api/auth/login` o `/api/auth/registro`.

## Cuentas

| Método | Ruta | Acceso | Función |
|--------|------|--------|---------|
| POST | `/api/auth/registro` | Público | Crear cuenta de turista o poblador |
| POST | `/api/auth/login` | Público | Iniciar sesión y recibir JWT |
| GET | `/api/auth/me` | Sesión | Usuario actual |
| PUT | `/api/auth/perfil` | Sesión | Actualizar nombre, teléfono, bio, idiomas |

## Público

| Método | Ruta | Función |
|--------|------|---------|
| GET | `/api/localidades` | Localidades turísticas |
| GET | `/api/servicios?localidad=&categoria=&interes=&precio_max=&personas=` | Buscar servicios activos |
| GET | `/api/servicios/{id}` | Detalle de un servicio |
| GET | `/api/pobladores` | Pobladores (datos públicos) |
| GET | `/api/ranking` | Ranking de reputación |
| GET | `/api/impacto` | Ingreso para la comunidad frente a una agencia |
| GET | `/api/blog` · `/api/blog/{slug}` | Artículos |
| POST | `/api/contacto` | Mensaje de contacto |
| GET | `/api/salud` | Estado de la API |

## Turista (rol turista)

| Método | Ruta | Función | Códigos de error |
|--------|------|---------|------------------|
| POST | `/api/itinerarios` | Generar plan por días | 422 presupuesto insuficiente o datos inválidos |
| GET | `/api/itinerarios` · `/api/itinerarios/{id}` | Mis planes | 404 |
| POST | `/api/reservas/cotizar` | Precio y disponibilidad sin guardar | 409 sin cupo o fechas cruzadas |
| POST | `/api/reservas` | Confirmar reserva (queda pendiente) | 409 · 422 |
| GET | `/api/reservas/mias` | Mis reservas | — |
| POST | `/api/reservas/{id}/cancelar` | Cancelar reserva futura | 403 |
| POST | `/api/reservas/{id}/valoracion` | Valorar reserva completada | 422 |

## Poblador (rol poblador)

| Método | Ruta | Función |
|--------|------|---------|
| GET | `/api/poblador/servicios` | Mis servicios (activos y pausados) |
| POST | `/api/poblador/servicios` | Publicar servicio |
| PUT | `/api/poblador/servicios/{id}` | Modificar un servicio propio (incluye `imagen`: enlace http/https opcional) |
| PATCH | `/api/poblador/servicios/{id}` | Pausar o reactivar |
| GET | `/api/poblador/reservas` | Reservas recibidas |
| PATCH | `/api/poblador/reservas/{id}` | Cambiar estado: confirmada, cancelada o completada |
| GET | `/api/poblador/ingresos` | Reporte de ingresos e impacto |
| GET | `/api/poblador/demanda` | Demanda mensual (pandas) |
| GET | `/api/poblador/ingresos.csv` · `.xlsx` | Descargar reservas |

Respuestas de error: `401` sin sesión o token vencido, `403` rol o permiso incorrecto, `404` no existe, `409` conflicto de cupo o fechas, `422` datos inválidos o regla de negocio.
