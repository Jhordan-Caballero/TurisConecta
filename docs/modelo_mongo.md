# Modelo de datos (MongoDB)

Base: `turisconecta`. Los identificadores son cadenas (UUID hexadecimal) guardadas en el campo `id`; `_id` contiene el mismo valor. Las fechas se guardan como texto ISO (`AAAA-MM-DD`).

| Colección | Contenido principal | Índices |
|-----------|--------------------|---------|
| `localidades` | nombre, provincia, descripción, atractivo | `nombre` único |
| `usuarios` | nombre, email, clave_hash (bcrypt), rol (`turista` o `poblador`), localidad, teléfono, bio, idiomas | `email` único |
| `servicios` | poblador_id, localidad, categoría, título, precio, capacidad, activo, intereses (lista) | localidad + categoría |
| `reservas` | servicio_id, turista_id, poblador_id, localidad, inicio, fin, personas, precio_total, estado | servicio_id + estado |
| `valoraciones` | reserva_id, turista_id, poblador_id, puntaje (1–5), comentario | `reserva_id` único |
| `itinerarios` | turista_id, presupuesto, días, intereses, personas, ritmo, total, sobrante, contenido (lista de ítems) | — |
| `blog` | slug, título, resumen, cuerpo, categoría, autor, publicado_en | `slug` único |
| `contactos` | nombre, email, asunto, mensaje, creado_en | — |

Estados de una reserva: `pendiente` → `confirmada` → `completada`; `cancelada` desde pendiente o confirmada.

Los reportes de ingresos, el ranking y el impacto se calculan en Python sobre estas colecciones. Si el curso exige aggregation pipelines, `Plataforma.reporte_poblador` y `impacto_global` son los lugares donde reemplazar el cálculo por `$group` y `$lookup`.
