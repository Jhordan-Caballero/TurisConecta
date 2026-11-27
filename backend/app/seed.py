"""Datos de demostración. Pobladores, turistas y reservas son ficticios.

Se cargan solo si la base está vacía."""

from datetime import date, datetime, timedelta

CLAVE_DEMO = "demo1234"

LOCALIDADES = [
    ("Chivay", "Caylloma", "Capital del valle del Colca, con mercado, termas y buen acceso a los miradores.", "Pueblo, mercado y termas"),
    ("Yanque", "Caylloma", "Pueblo tranquilo a orillas del río Colca, con tejidos y caminatas por el valle.", "Artesanía y caminatas"),
    ("Maca", "Caylloma", "Pueblo de casas de piedra cerca de las terrazas agrícolas del Colca.", "Cultura y paisaje"),
    ("Achoma", "Caylloma", "Pueblo de agricultura en terrazas, ideal para vivir la vida rural.", "Naturaleza y vida rural"),
    ("Cabanaconde", "Caylloma", "Puerta de bajada al cañón del Colca y al mirador Cruz del Cóndor.", "Trekking y aventura"),
    ("Yura", "Arequipa", "Distrito cercano a la ciudad con baños termales y zonas de descanso.", "Termas y descanso"),
]

POBLADORES = [
    ("Juana Quispe Mamani", "juana@demo.pe", "Yanque", "951000001",
     "Teje con lana de alpaca desde niña. Trabaja con su familia en el taller del pueblo.", "Español, Quechua"),
    ("Efraín Ticona", "efrain@demo.pe", "Chivay", "951000002",
     "Guía local del valle. Conoce los miradores y las rutas de caminata.", "Español, Quechua, Inglés básico"),
    ("Rosa Huanca", "rosa@demo.pe", "Maca", "951000003",
     "Cocina platos tradicionales con productos de su chacra: rocoto relleno, chupe y patachi.", "Español, Quechua"),
    ("Walter Calla", "walter@demo.pe", "Cabanaconde", "951000004",
     "Acompaña a viajeros en la bajada al cañón y en el mirador Cruz del Cóndor.", "Español, Inglés"),
    ("Marisol Choque", "marisol@demo.pe", "Achoma", "951000005",
     "Ofrece hospedaje familiar con vista a las terrazas agrícolas.", "Español, Quechua"),
]

SERVICIOS = [
    ("marisol@demo.pe", "Achoma", "Hospedaje", "Habitación familiar con desayuno",
     "Cuarto con baño privado, desayuno casero y vista a las terrazas.", 90, 4, ["Naturaleza", "Cultura"]),
    ("juana@demo.pe", "Yanque", "Hospedaje", "Casa de huéspedes en Yanque",
     "Dos habitaciones, cocina compartida y acceso directo al río.", 70, 6, ["Cultura", "Naturaleza"]),
    ("walter@demo.pe", "Cabanaconde", "Hospedaje", "Hospedaje junto a la plaza",
     "Habitaciones sencillas con agua caliente, ideal para viajeros de trekking.", 60, 5, ["Aventura", "Naturaleza"]),
    ("efrain@demo.pe", "Chivay", "Guiado", "Recorrido por los miradores del valle",
     "Medio día con guía local por miradores y pueblos del valle.", 80, 8, ["Cultura", "Naturaleza"]),
    ("walter@demo.pe", "Cabanaconde", "Guiado", "Bajada guiada al cañón del Colca",
     "Caminata guiada de dos horas de bajada con paradas para descanso y fotos.", 120, 6, ["Aventura", "Naturaleza"]),
    ("efrain@demo.pe", "Chivay", "Guiado", "Visita cultural a Chivay y su mercado",
     "Recorrido por el mercado, la plaza y la historia del pueblo.", 50, 10, ["Cultura", "Comida"]),
    ("rosa@demo.pe", "Maca", "Gastronomía", "Almuerzo de rocoto relleno",
     "Menú del día con rocoto relleno, papa y ensalada de la chacra.", 25, 12, ["Comida", "Cultura"]),
    ("rosa@demo.pe", "Maca", "Gastronomía", "Cena de chupe de habas y patachi",
     "Platos tradicionales preparados en fogón con productos locales.", 30, 10, ["Comida", "Cultura"]),
    ("juana@demo.pe", "Yanque", "Gastronomía", "Desayuno de pan y queso de la zona",
     "Desayuno casero con pan de horno, queso fresco y mate de coca.", 15, 8, ["Comida"]),
    ("marisol@demo.pe", "Achoma", "Gastronomía", "Almuerzo en la chacra",
     "Almuerzo al aire libre entre terrazas de maíz y papa.", 28, 10, ["Comida", "Naturaleza"]),
    ("juana@demo.pe", "Yanque", "Artesanía", "Taller de tejido con lana de alpaca",
     "Aprende un punto básico de tejido y llévate una pieza hecha por ti.", 40, 6, ["Cultura"]),
    ("juana@demo.pe", "Yanque", "Artesanía", "Compra directa de chompas y chalinas",
     "Tejidos de alpaca hechos a mano por las familias del taller.", 30, 20, ["Cultura", "Comida"]),
    ("efrain@demo.pe", "Chivay", "Actividad", "Termas de Chivay al atardecer",
     "Acceso a las aguas termales con toalla y casillero incluidos.", 20, 15, ["Naturaleza"]),
    ("walter@demo.pe", "Cabanaconde", "Actividad", "Caminata al mirador Cruz del Cóndor",
     "Subida guiada al mirador para ver cóndores al amanecer.", 45, 8, ["Aventura", "Naturaleza"]),
    ("marisol@demo.pe", "Achoma", "Actividad", "Clase de agricultura andina",
     "Participa en la siembra o cosecha de papa y maíz con una familia.", 35, 6, ["Cultura", "Naturaleza"]),
    ("efrain@demo.pe", "Chivay", "Actividad", "Ciclismo por caminos del valle",
     "Alquiler de bicicleta y ruta guiada por caminos rurales.", 55, 5, ["Aventura", "Naturaleza"]),
]

BLOG = [
    ("viajar-colca-sin-intermediarios", "Cómo viajar al Colca comprando directo a la comunidad",
     "Qué ganas y qué cuidas cuando reservas hospedaje, guía y comida con pobladores.",
     "Reservar directo con la familia que te recibe hace que el dinero llegue a la comunidad. "
     "Pregunta por el servicio, confirma capacidad y acuerda horarios por la plataforma.", "Consejos"),
    ("tres-dias-presupuesto-500", "Tres días en el valle con S/500",
     "Un ejemplo de plan con hospedaje, guía y comidas dentro de un presupuesto ajustado.",
     "Con S/500, dos noches de hospedaje, un recorrido guiado y tres almuerzos son posibles. "
     "El generador de itinerarios muestra cuánto sobra y cuánto se queda en cada pueblo.", "Planificación"),
    ("respeto-cultural-comunidades", "Buenas prácticas al visitar comunidades",
     "Pide permiso antes de fotografiar, respeta los horarios y compra artesanía con precio justo.",
     "Las comunidades reciben visitas todo el año. Usa un lenguaje respetuoso, pregunta antes de "
     "tomar fotos de personas y acuerda los precios de antemano.", "Viaje responsable"),
    ("temporada-alta-planificar", "Temporada alta: cuándo reservar",
     "Junio, julio, agosto y diciembre tienen más visitantes. Reserva con anticipación.",
     "En temporada alta algunos servicios se agotan. Reservar con semanas de anticipación evita "
     "cruces de fechas y garantiza lugares para grupos.", "Planificación"),
]


def cargar_demo(plataforma, hash_fn=None) -> None:
    """`hash_fn` permite usar otra función de hash en pruebas (por defecto, bcrypt)."""
    if hash_fn is None:
        from app.seguridad import hash_clave as hash_fn
    db = plataforma.db
    if db.contar("localidades"):
        return
    for nombre, prov, desc, atractivo in LOCALIDADES:
        db.insertar("localidades", {"nombre": nombre, "provincia": prov,
                                    "descripcion": desc, "atractivo": atractivo})
    clave = hash_fn(CLAVE_DEMO)
    ids = {}
    for nombre, email, loc, tel, bio, idiomas in POBLADORES:
        ids[email] = db.insertar("usuarios", {
            "nombre": nombre, "email": email, "clave_hash": clave, "rol": "poblador",
            "localidad": loc, "telefono": tel, "bio": bio, "idiomas": idiomas,
            "creado_en": (date.today() - timedelta(days=200)).isoformat()})
    turista = db.insertar("usuarios", {
        "nombre": "Turista Demo", "email": "turista@demo.pe", "clave_hash": clave,
        "rol": "turista", "localidad": None, "telefono": "999000000", "bio": "Viajero de prueba.",
        "idiomas": "Español", "creado_en": date.today().isoformat()})
    for email, loc, cat, titulo, desc, precio, cap, intereses in SERVICIOS:
        db.insertar("servicios", {
            "poblador_id": ids[email], "localidad": loc, "categoria": cat, "titulo": titulo,
            "descripcion": desc, "precio": precio, "capacidad": cap, "activo": True,
            "intereses": intereses, "imagen": "", "creado_en": date.today().isoformat()})
    for slug, titulo, resumen, cuerpo, cat in BLOG:
        db.insertar("blog", {"slug": slug, "titulo": titulo, "resumen": resumen, "cuerpo": cuerpo,
                             "categoria": cat, "autor": "Equipo TurisConecta",
                             "publicado_en": date.today().isoformat()})
    # Reservas completadas en el pasado con valoración: alimentan reportes y ranking.
    hoy = date.today()
    servicios = db.buscar("servicios")
    historial = [(1, 30, 2, 4), (0, 44, 1, 5), (2, 58, 2, 3), (5, 72, 1, 4)]
    for k, (idx, dias_atras, personas, puntaje) in enumerate(historial):
        s = servicios[idx * 3 % len(servicios)]
        inicio = (hoy - timedelta(days=dias_atras + k)).isoformat()
        fin = (hoy - timedelta(days=dias_atras + k - 2)).isoformat()
        rid = db.insertar("reservas", {
            "servicio_id": s["id"], "turista_id": turista, "poblador_id": s["poblador_id"],
            "localidad": s["localidad"], "inicio": inicio, "fin": fin, "personas": personas,
            "precio_total": round(s["precio"] * personas * 2, 2), "estado": "completada",
            "creado_en": datetime.now().isoformat(timespec="seconds")})
        db.insertar("valoraciones", {"reserva_id": rid, "turista_id": turista,
                                     "poblador_id": s["poblador_id"], "puntaje": puntaje,
                                     "comentario": "Buena experiencia, la familia fue muy amable.",
                                     "creado_en": hoy.isoformat()})
