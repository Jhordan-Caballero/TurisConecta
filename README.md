# TurisConecta Arequipa (versión 3)

Plataforma de **turismo comunitario** para el valle del Colca y Arequipa. Conecta turistas con pobladores y artesanos, arma itinerarios según presupuesto, días e intereses, reparte las reservas entre pobladores y muestra cuánto ingreso se queda en la comunidad frente a una agencia.

## Tecnologías

| Capa | Tecnología |
|------|-----------|
| Frontend | **React 18** con **Vite**, **React Router**, **Axios**, **Bootstrap 5** y **Recharts** |
| Backend | **Python 3.12** con **FastAPI**, **Uvicorn**, **Pydantic**, **pymongo**, **pandas**, **passlib** (bcrypt) y **python-jose** (JWT) |
| Base de datos | **MongoDB 7** (conexión solo desde Python; revisar con **MongoDB Compass**) |
| Despliegue | **Docker** y **Docker Compose**: 3 contenedores (mongo, api, web con nginx) |
| Pruebas | **pytest** (lógica, servicios, API con TestClient) |

## Ejecutar con Docker

Requisitos: Docker Desktop (o Docker Engine con el plugin de Compose).

```bash
cp .env.example .env                 # opcional: cambiar el secreto JWT
docker compose up --build
```

| Qué | Dónde |
|-----|-------|
| Sitio web (React) | http://localhost:8080 |
| API y documentación Swagger | http://localhost:8000/docs |
| MongoDB (para Compass) | `mongodb://localhost:27017`, base `turisconecta` |

Al primer arranque la API crea las colecciones, los índices únicos y los datos de demostración.

**Cuentas de prueba** (clave `demo1234`):
- Turista: `turista@demo.pe`
- Pobladores: `juana@demo.pe` (tejidos, Yanque), `efrain@demo.pe` (guía, Chivay), `rosa@demo.pe` (comida, Maca), `walter@demo.pe` (trekking, Cabanaconde), `marisol@demo.pe` (hospedaje, Achoma)

## Ejecutar sin Docker (desarrollo)

Necesitas MongoDB en `localhost:27017` (puede ser el contenedor: `docker compose up mongo`).

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000

# Frontend (otra terminal)
cd frontend
npm install
npm run dev                                           # http://localhost:5173
```

El servidor de Vite envía `/api` a `localhost:8000`.

## Pruebas

```bash
cd backend
pytest -q
```

- `tests/test_modulos.py`, `test_itinerario.py`, `test_servicio.py`: lógica de negocio. No necesitan MongoDB ni FastAPI (usan un almacén en memoria).
- `tests/test_api.py`: pruebas HTTP con TestClient. Requiere `requirements-dev.txt`.

## Funciones

**Visitante:** buscar servicios con filtros, ver localidades, leer el blog, revisar el panel de impacto y el ranking, enviar el formulario de contacto.

**Turista:** planificar un viaje (presupuesto, días, personas, intereses, ritmo, localidad) y ver el plan por días; cotizar antes de reservar (temporada alta +15%, grupo de 4 o más −5%); cancelar reservas futuras; valorar reservas completadas.

**Poblador:** panel con ingresos, reservas por confirmar y ranking; publicar, pausar y reactivar servicios; confirmar, rechazar o completar reservas; reporte de ingresos con gráfico, análisis de demanda y descarga en CSV y Excel.

## Reglas de negocio

| Módulo | Archivo | Regla |
|--------|---------|-------|
| Generador de itinerarios | `backend/app/modules/itinerarios.py` | Calcula el costo mínimo antes de planear; reserva hospedaje para las noches; reparte el presupuesto entre los días; no repite servicios mientras haya alternativas. |
| Asignador equitativo | `backend/app/modules/asignador.py` | Prioriza al poblador con menos reservas activas; en empate, al que lleva más tiempo sin recibir. |
| Motor de reservas | `backend/app/modules/reservas.py` | Valida capacidad día por día, cruces de fechas del turista y servicios pausados. |
| Precios | `backend/app/modules/precios.py` | Hospedaje por noche, el resto por día; recargo de temporada alta y descuento de grupo. |
| Ranking | `backend/app/modules/ranking.py` | 60% calidad (promedio bayesiano), 25% volumen de reseñas, 15% antigüedad. |
| Impacto | `backend/app/modules/impacto.py` | Divide cada pago entre la comunidad y la comisión de agencia (30% por defecto). |
| Demanda | `backend/app/modules/demanda.py` | Pandas: temporada alta si un mes supera 1,2 veces el promedio y tiene al menos 3 reservas. |

## Estructura

```
TurisConecta-v3/
├── docker-compose.yml          # mongo + api + web
├── .env.example
├── backend/
│   ├── Dockerfile  requirements.txt  requirements-dev.txt  pytest.ini
│   ├── app/
│   │   ├── main.py             # FastAPI: crea la app, conecta MongoDB, siembra datos
│   │   ├── config.py           # variables de entorno
│   │   ├── almacen.py          # acceso a datos: MongoAlmacen y MemoriaAlmacen
│   │   ├── seed.py             # datos de demostración
│   │   ├── schemas.py          # validación de entrada (Pydantic)
│   │   ├── seguridad.py        # bcrypt, JWT y control por rol
│   │   ├── deps.py             # dependencias compartidas
│   │   ├── services/plataforma.py   # reglas de la plataforma
│   │   ├── modules/            # lógica pura: itinerarios, asignador, reservas, precios, ranking, impacto, demanda
│   │   └── routers/            # auth, publico, turista, poblador
│   └── tests/
├── frontend/
│   ├── Dockerfile  nginx.conf  package.json  vite.config.js  index.html
│   ├── public/                 # logo e ilustraciones
│   └── src/
│       ├── App.jsx  main.jsx  styles.css  constants.js
│       ├── components/         # Layout, Banner, CTA, TarjetaServicio, Redes, RutaProtegida…
│       ├── context/AuthContext.jsx
│       ├── services/api.js     # cliente Axios: todas las llamadas a la API
│       └── pages/              # públicas, turista/ y poblador/
└── docs/
    ├── partes_sitio_web.md     # las 18 partes del sitio y dónde están
    ├── API.md                  # endpoints
    ├── modelo_mongo.md         # colecciones e índices
    └── casos_limite.md         # casos límite y su prueba
```

## Decisiones

- **Python solo en el backend.** El frontend es React, como pide el proyecto. La lógica de negocio no está en el navegador: solo valida formularios y muestra resultados.
- **Contraseñas con bcrypt y sesiones con JWT**, tal como pide el documento (passlib y python-jose).
- **Validación en dos niveles:** Pydantic en la API (formato, rangos, fechas) y reglas de negocio en `modules/` (capacidad, cruces, presupuesto).
- **Fechas como intervalo [entrada, salida):** en hospedaje cuentan las noches y en el resto, los días de servicio.

## Limitaciones

- No hay pasarela de pago: la reserva queda pendiente hasta que el poblador la confirma.
- El video de la portada (`frontend/public/video/presentacion.mp4`) no está incluido; el bloque muestra un respaldo de texto.
- Redes sociales, teléfono y correo son de ejemplo. Los pobladores, precios y reservas son ficticios.


## Imágenes y vistas por rol (frontend)

- **Imágenes de servicios:** al publicar o editar un servicio, el poblador puede pegar un enlace `http(s)` de una foto de internet. Si no hay enlace o no carga, se muestra la ilustración de la categoría (`frontend/public/img/`).
- **Portada e inicio:** `HERO_IMAGEN` e `IMAGENES_LOCALIDAD` en `frontend/src/constants.js` permiten poner fotos de internet en el inicio y en cada localidad.
- **Vistas por rol:** visitante, turista y poblador ven una portada, un menú y un color de acento distintos (`data-rol` en `styles.css`).
- **Editar servicios:** `PUT /api/poblador/servicios/{id}` (ver `docs/API.md`).
- **Fuentes:** Fraunces e Instrument Sans, cargadas desde Google Fonts en `frontend/index.html`.
