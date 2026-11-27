"""Capa de servicios: reglas de la plataforma sobre el almacén (Mongo o memoria).

Las rutas de FastAPI solo validan la entrada y llaman a estos métodos."""

from datetime import date, datetime

from app.modules import demanda as mod_demanda
from app.modules import impacto as mod_impacto
from app.modules import ranking as mod_ranking
from app.modules.errores import DatosIncompletos, NoPermitido
from app.modules.itinerarios import Peticion, generar_itinerario
from app.modules.reservas import Reserva, validar_y_cotizar

CATEGORIAS = ["Hospedaje", "Guiado", "Gastronomía", "Actividad", "Artesanía"]
TRANSICIONES_POBLADOR = {
    "pendiente": {"confirmada", "cancelada"},
    "confirmada": {"completada", "cancelada"},
}
ESTADOS_ACTIVOS = ("pendiente", "confirmada")


def _hoy_iso() -> str:
    return date.today().isoformat()


def _fecha(texto, campo: str) -> date:
    try:
        return date.fromisoformat(str(texto))
    except ValueError as exc:
        raise DatosIncompletos(f"La fecha de {campo} no es válida.") from exc


def _sin_clave(u: dict | None) -> dict | None:
    if not u:
        return None
    return {k: v for k, v in u.items() if k != "clave_hash"}


class Plataforma:
    def __init__(self, almacen):
        self.db = almacen

    # --- cuentas ----------------------------------------------------------
    def registrar(self, datos: dict, clave_hash: str) -> dict:
        email = datos["email"].strip().lower()
        if self.db.uno("usuarios", {"email": email}):
            raise DatosIncompletos("Ya existe una cuenta con ese correo.")
        if datos["rol"] == "poblador" and not datos.get("localidad"):
            raise DatosIncompletos("El poblador debe indicar su localidad.")
        doc = {
            "nombre": datos["nombre"].strip(), "email": email, "clave_hash": clave_hash,
            "rol": datos["rol"], "localidad": datos.get("localidad"),
            "telefono": datos.get("telefono", ""), "bio": datos.get("bio", ""),
            "idiomas": datos.get("idiomas", "Español"), "creado_en": _hoy_iso(),
        }
        uid = self.db.insertar("usuarios", doc)
        return _sin_clave(self.db.uno("usuarios", {"id": uid}))

    def usuario_por_email(self, email: str) -> dict | None:
        return self.db.uno("usuarios", {"email": email})

    def usuario(self, uid: str) -> dict | None:
        return self.db.uno("usuarios", {"id": uid})

    def perfil(self, uid: str, cambios: dict) -> dict:
        permitidos = {k: v for k, v in cambios.items()
                      if k in {"nombre", "telefono", "bio", "idiomas"} and v is not None}
        if permitidos:
            self.db.actualizar("usuarios", {"id": uid}, permitidos)
        return _sin_clave(self.usuario(uid))

    def pobladores(self) -> list[dict]:
        return [_sin_clave(u) for u in self.db.buscar("usuarios", {"rol": "poblador"})]

    # --- catálogo ---------------------------------------------------------
    def localidades(self) -> list[dict]:
        return sorted(self.db.buscar("localidades"), key=lambda l: l["nombre"])

    def _con_poblador(self, s: dict) -> dict:
        p = self.usuario(s["poblador_id"]) or {}
        return {**s, "poblador_nombre": p.get("nombre", "")}

    def publicar_servicio(self, poblador: dict, datos: dict) -> dict:
        if poblador["rol"] != "poblador":
            raise NoPermitido("Solo los pobladores publican servicios.")
        if len(datos["titulo"].strip()) < 5:
            raise DatosIncompletos("El título debe tener al menos 5 caracteres.")
        if datos["categoria"] not in CATEGORIAS:
            raise DatosIncompletos("Elige una categoría válida.")
        doc = {
            "poblador_id": poblador["id"], "localidad": poblador["localidad"],
            "categoria": datos["categoria"], "titulo": datos["titulo"].strip(),
            "descripcion": datos.get("descripcion", ""), "precio": round(float(datos["precio"]), 2),
            "capacidad": int(datos["capacidad"]), "activo": True,
            "intereses": list(datos.get("intereses", [])), "imagen": datos.get("imagen", ""),
            "creado_en": _hoy_iso(),
        }
        sid = self.db.insertar("servicios", doc)
        return self._con_poblador(self.db.uno("servicios", {"id": sid}))

    def editar_servicio(self, usuario: dict, sid: str, datos: dict) -> dict:
        """El poblador modifica un servicio propio. No cambia la localidad ni el estado activo."""
        s = self.db.uno("servicios", {"id": sid})
        if not s or s["poblador_id"] != usuario["id"]:
            raise NoPermitido("Ese servicio no es tuyo.")
        if len(datos["titulo"].strip()) < 5:
            raise DatosIncompletos("El título debe tener al menos 5 caracteres.")
        if datos["categoria"] not in CATEGORIAS:
            raise DatosIncompletos("Elige una categoría válida.")
        cambios = {
            "categoria": datos["categoria"], "titulo": datos["titulo"].strip(),
            "descripcion": datos.get("descripcion", ""), "precio": round(float(datos["precio"]), 2),
            "capacidad": int(datos["capacidad"]), "intereses": list(datos.get("intereses", [])),
            "imagen": datos.get("imagen", ""),
        }
        self.db.actualizar("servicios", {"id": sid}, cambios)
        return self._con_poblador(self.db.uno("servicios", {"id": sid}))

    def servicio(self, sid: str) -> dict | None:
        s = self.db.uno("servicios", {"id": sid})
        return self._con_poblador(s) if s else None

    def servicios(self, activos: bool = True, poblador_id: str | None = None) -> list[dict]:
        filtro = {}
        if activos:
            filtro["activo"] = True
        if poblador_id:
            filtro["poblador_id"] = poblador_id
        return [self._con_poblador(s) for s in self.db.buscar("servicios", filtro)]

    def buscar_servicios(self, localidad=None, categoria=None, precio_max=None, personas=1,
                         interes=None) -> list[dict]:
        res = []
        for s in self.servicios():
            if localidad and s["localidad"] != localidad:
                continue
            if categoria and s["categoria"] != categoria:
                continue
            if precio_max and s["precio"] > precio_max:
                continue
            if s["capacidad"] < personas:
                continue
            if interes and interes not in s["intereses"]:
                continue
            res.append(s)
        return sorted(res, key=lambda s: s["precio"])

    def cambiar_activo(self, usuario: dict, sid: str, activo: bool) -> dict:
        s = self.db.uno("servicios", {"id": sid})
        if not s or s["poblador_id"] != usuario["id"]:
            raise NoPermitido("Ese servicio no es tuyo.")
        self.db.actualizar("servicios", {"id": sid}, {"activo": activo})
        return self._con_poblador(self.db.uno("servicios", {"id": sid}))

    # --- reservas ---------------------------------------------------------
    def _como_reserva(self, r: dict) -> Reserva:
        return Reserva(r["id"], r["servicio_id"], r["turista_id"], r["poblador_id"],
                       _fecha(r["inicio"], "inicio"), _fecha(r["fin"], "fin"),
                       r["personas"], r["precio_total"], r["estado"])

    def cotizar(self, sid: str, inicio_txt, fin_txt, personas, turista_id: str) -> dict:
        servicio = self.db.uno("servicios", {"id": sid})
        if not servicio:
            raise DatosIncompletos("El servicio no existe.")
        inicio, fin = _fecha(inicio_txt, "entrada"), _fecha(fin_txt, "salida")
        por_servicio = [self._como_reserva(r) for r in self.db.buscar("reservas", {"servicio_id": sid})]
        por_turista = [self._como_reserva(r) for r in self.db.buscar("reservas", {"turista_id": turista_id})]
        precio = validar_y_cotizar(servicio, inicio, fin, int(personas), por_servicio, por_turista)
        return {"servicio": self._con_poblador(servicio), "inicio": inicio.isoformat(),
                "fin": fin.isoformat(), "personas": int(personas), "precio": precio}

    def reservar(self, turista_id: str, sid: str, inicio_txt, fin_txt, personas) -> dict:
        cot = self.cotizar(sid, inicio_txt, fin_txt, personas, turista_id)
        servicio = self.db.uno("servicios", {"id": sid})
        rid = self.db.insertar("reservas", {
            "servicio_id": sid, "turista_id": turista_id, "poblador_id": servicio["poblador_id"],
            "localidad": servicio["localidad"], "inicio": cot["inicio"], "fin": cot["fin"],
            "personas": cot["personas"], "precio_total": cot["precio"]["total"],
            "estado": "pendiente", "creado_en": datetime.now().isoformat(timespec="seconds"),
        })
        return self.reserva_completa(rid)

    def reserva_completa(self, rid: str) -> dict | None:
        r = self.db.uno("reservas", {"id": rid})
        if not r:
            return None
        s = self.db.uno("servicios", {"id": r["servicio_id"]}) or {}
        t = self.usuario(r["turista_id"]) or {}
        p = self.usuario(r["poblador_id"]) or {}
        val = self.db.uno("valoraciones", {"reserva_id": rid})
        return {**r, "servicio_titulo": s.get("titulo", ""), "categoria": s.get("categoria", ""),
                "turista_nombre": t.get("nombre", ""), "poblador_nombre": p.get("nombre", ""),
                "valorada": bool(val)}

    def reservas_de(self, usuario: dict) -> list[dict]:
        campo = "turista_id" if usuario["rol"] == "turista" else "poblador_id"
        filas = [self.reserva_completa(r["id"]) for r in self.db.buscar("reservas", {campo: usuario["id"]})]
        return sorted(filas, key=lambda r: r["inicio"], reverse=True)

    def cambiar_estado(self, usuario: dict, rid: str, nuevo: str) -> dict:
        r = self.db.uno("reservas", {"id": rid})
        if not r:
            raise DatosIncompletos("La reserva no existe.")
        if usuario["rol"] == "poblador":
            if r["poblador_id"] != usuario["id"]:
                raise NoPermitido("Solo puedes gestionar reservas de tus servicios.")
            if nuevo not in TRANSICIONES_POBLADOR.get(r["estado"], set()):
                raise DatosIncompletos(f"No puedes pasar de {r['estado']} a {nuevo}.")
        else:
            if r["turista_id"] != usuario["id"]:
                raise NoPermitido("Esa reserva no es tuya.")
            if nuevo != "cancelada" or r["estado"] not in ESTADOS_ACTIVOS:
                raise NoPermitido("Solo puedes cancelar reservas pendientes o confirmadas.")
            if _fecha(r["inicio"], "inicio") <= date.today():
                raise NoPermitido("Ya no puedes cancelar una reserva que empezó hoy o antes.")
        self.db.actualizar("reservas", {"id": rid}, {"estado": nuevo})
        return self.reserva_completa(rid)

    def valorar(self, turista: dict, rid: str, puntaje, comentario: str = "") -> dict:
        r = self.db.uno("reservas", {"id": rid})
        if not r or r["turista_id"] != turista["id"]:
            raise NoPermitido("Solo puedes valorar tus propias reservas.")
        if r["estado"] != "completada":
            raise DatosIncompletos("Solo puedes valorar reservas completadas.")
        if self.db.uno("valoraciones", {"reserva_id": rid}):
            raise DatosIncompletos("Esta reserva ya fue valorada.")
        p = int(puntaje)
        if not 1 <= p <= 5:
            raise DatosIncompletos("El puntaje debe estar entre 1 y 5.")
        self.db.insertar("valoraciones", {
            "reserva_id": rid, "turista_id": turista["id"], "poblador_id": r["poblador_id"],
            "puntaje": p, "comentario": comentario.strip()[:500], "creado_en": _hoy_iso()})
        return self.reserva_completa(rid)

    def valoraciones(self, poblador_id: str | None = None) -> list[dict]:
        filtro = {"poblador_id": poblador_id} if poblador_id else {}
        return self.db.buscar("valoraciones", filtro)

    # --- itinerarios ------------------------------------------------------
    def _cargas(self) -> tuple[dict, dict]:
        cargas, ultima = {}, {}
        activas = [r for r in self.db.buscar("reservas") if r["estado"] in ESTADOS_ACTIVOS]
        for i, r in enumerate(sorted(activas, key=lambda r: r["creado_en"]), start=1):
            cargas[r["poblador_id"]] = cargas.get(r["poblador_id"], 0) + 1
            ultima[r["poblador_id"]] = i
        return cargas, ultima

    def generar_plan(self, turista_id: str, peticion: Peticion) -> dict:
        cargas, ultima = self._cargas()
        plan = generar_itinerario(peticion, self.servicios(), cargas, ultima)
        doc = {
            "turista_id": turista_id, "presupuesto": peticion.presupuesto, "dias": peticion.dias,
            "intereses": peticion.intereses, "personas": peticion.personas, "ritmo": peticion.ritmo,
            "total": plan.total, "sobrante": plan.sobrante,
            "contenido": [i.__dict__ for i in plan.items],
            "creado_en": datetime.now().isoformat(timespec="seconds"),
        }
        iid = self.db.insertar("itinerarios", doc)
        return self.itinerario(iid)

    def itinerario(self, iid: str, turista_id: str | None = None) -> dict | None:
        it = self.db.uno("itinerarios", {"id": iid})
        if not it or (turista_id and it["turista_id"] != turista_id):
            return None
        return it

    def itinerarios_de(self, turista_id: str) -> list[dict]:
        return sorted(self.db.buscar("itinerarios", {"turista_id": turista_id}),
                      key=lambda i: i["creado_en"], reverse=True)

    # --- reportes ---------------------------------------------------------
    def reporte_poblador(self, poblador_id: str) -> dict:
        pagadas = [r for r in self.reservas_de({"id": poblador_id, "rol": "poblador"})
                   if r["estado"] in ("confirmada", "completada")]
        por_mes, por_categoria = {}, {}
        for r in pagadas:
            mes = r["inicio"][:7]
            por_mes[mes] = round(por_mes.get(mes, 0) + r["precio_total"], 2)
            por_categoria[r["categoria"]] = round(por_categoria.get(r["categoria"], 0) + r["precio_total"], 2)
        total = round(sum(r["precio_total"] for r in pagadas), 2)
        vals = self.valoraciones(poblador_id)
        return {
            "total": total, "reservas": len(pagadas),
            "por_mes": dict(sorted(por_mes.items())), "por_categoria": por_categoria,
            "impacto": mod_impacto.desglose(total),
            "promedio": round(sum(v["puntaje"] for v in vals) / len(vals), 2) if vals else None,
        }

    def demanda(self, poblador_id: str) -> dict:
        return mod_demanda.demanda_mensual(self.reservas_de({"id": poblador_id, "rol": "poblador"}))

    def ranking(self) -> list:
        hoy = date.today()
        pobladores = [{"id": p["id"], "nombre": p["nombre"],
                       "dias_antiguedad": (hoy - date.fromisoformat(p["creado_en"])).days}
                      for p in self.pobladores()]
        return mod_ranking.ranking(pobladores, self.valoraciones())

    def impacto_global(self) -> dict:
        pagadas = [r for r in self.db.buscar("reservas") if r["estado"] in ("confirmada", "completada")]
        return mod_impacto.resumen_localidad(
            [{"localidad": r["localidad"], "total": r["precio_total"]} for r in pagadas])

    # --- blog y contacto --------------------------------------------------
    def entradas_blog(self) -> list[dict]:
        return sorted(self.db.buscar("blog"), key=lambda e: e["publicado_en"], reverse=True)

    def entrada_blog(self, slug: str) -> dict | None:
        return self.db.uno("blog", {"slug": slug})

    def guardar_contacto(self, datos: dict) -> None:
        self.db.insertar("contactos", {**datos, "creado_en": datetime.now().isoformat(timespec="seconds")})
