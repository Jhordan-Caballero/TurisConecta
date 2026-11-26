"""Generador de itinerarios: arma un plan claro de 3 momentos por día."""

from dataclasses import dataclass
from datetime import date, timedelta

from app.modules.asignador import clave_equidad, registrar_asignacion
from app.modules.errores import PresupuestoInsuficiente, SinOferta
from app.modules.reservas import calcular_precio, cupo_minimo

CATEGORIA_HOSPEDAJE = "Hospedaje"
CATEGORIAS_ACTIVIDAD = ("Guiado", "Gastronomía", "Artesanía")
CATEGORIAS_EXPERIENCIA = ("Guiado", "Artesanía")

MAPA_INTERES_CATEGORIA = {
    "Aventura": {"Guiado"},
    "Cultura": {"Guiado", "Artesanía"},
    "Comida": {"Gastronomía"},
    "Naturaleza": {"Guiado"},
}


@dataclass
class Solicitud:
    presupuesto: float
    dias: int
    personas: int
    intereses: list[str]
    localidad: str | None = None
    fecha_inicio: date | None = None


def puntaje_interes(servicio: dict, intereses: list[str]) -> int:
    etiquetas = set(servicio.get("intereses") or [])
    puntos = 0
    for interes in intereses:
        if interes in etiquetas:
            puntos += 2
        elif servicio["categoria"] in MAPA_INTERES_CATEGORIA.get(interes, set()):
            puntos += 1
    return puntos


def _costo(servicio: dict, personas: int, inicio: date, fin: date) -> float:
    return calcular_precio(servicio["precio"], servicio["categoria"], personas, inicio, fin)[
        "precio_final"
    ]


def _item(
    servicio: dict,
    personas: int,
    inicio: date,
    fin: date,
    puntaje: int = 0,
    momento: str = "",
    hora: str = "",
    detalle: str = "",
) -> dict:
    precio = calcular_precio(servicio["precio"], servicio["categoria"], personas, inicio, fin)
    return {
        "servicio_id": servicio["id"],
        "titulo": servicio["titulo"],
        "categoria": servicio["categoria"],
        "descripcion": servicio.get("descripcion") or "",
        "momento": momento,
        "hora": hora,
        "detalle": detalle,
        "localidad": servicio["localidad"],
        "poblador_id": servicio["poblador_id"],
        "poblador_nombre": servicio.get("poblador_nombre"),
        "imagenUrl": servicio.get("imagenUrl"),
        "precio_unitario": servicio["precio"],
        "unidades": precio["unidades"],
        "costo_total": precio["precio_final"],
        "fecha_inicio": inicio.isoformat(),
        "fecha_fin": fin.isoformat(),
        "puntaje_interes": puntaje,
    }


def generar_itinerario(
    sol: Solicitud,
    servicios: list[dict],
    *,
    hoy: date,
    carga: dict[str, int] | None = None,
    ocupacion: dict[str, list[dict]] | None = None,
) -> dict:
    if sol.dias < 1:
        raise ValueError("El número de días debe ser al menos 1.")

    carga = dict(carga or {})
    ultima: dict[str, int] = {}
    secuencia = [0]
    ocupacion = ocupacion or {}
    usados: set[str] = set()

    base = sol.fecha_inicio or hoy
    fechas = [base + timedelta(days=i) for i in range(sol.dias)]
    fin_alojamiento = base + timedelta(days=sol.dias - 1)

    def con_cupo(s: dict, inicio: date, fin: date) -> bool:
        libres = cupo_minimo(s["capacidad"], ocupacion.get(s["id"], []), inicio, fin)
        return libres >= sol.personas

    candidatos = [
        s
        for s in servicios
        if s["capacidad"] >= sol.personas
        and (not sol.localidad or s["localidad"] == sol.localidad)
    ]
    hospedajes = [s for s in candidatos if s["categoria"] == CATEGORIA_HOSPEDAJE]
    actividades = [s for s in candidatos if s["categoria"] in CATEGORIAS_ACTIVIDAD]

    pools = []
    for d in fechas:
        pool = [s for s in actividades if con_cupo(s, d, d + timedelta(days=1))]
        if not pool:
            raise SinOferta(
                f"No hay actividades disponibles el {d.isoformat()} "
                f"para {sol.personas} persona(s)."
            )
        pools.append(pool)

    # Mínimo diario realista: solo la actividad más económica de cada día
    min_act = [
        min(_costo(s, sol.personas, d, d + timedelta(days=1)) for s in pool)
        for d, pool in zip(fechas, pools)
    ]

    def asignar(s: dict) -> None:
        secuencia[0] += 1
        registrar_asignacion(s["poblador_id"], carga, ultima, secuencia[0])

    gasto = 0.0
    alojamiento = None

    # 1) Hospedaje base para la estadía (si son 2 días o más)
    if sol.dias > 1:
        pool_h = [h for h in hospedajes if con_cupo(h, base, fin_alojamiento)]
        if not pool_h:
            raise SinOferta(
                f"No hay alojamiento disponible del {base.isoformat()} "
                f"al {fin_alojamiento.isoformat()} para {sol.personas} persona(s)."
            )
        minimo_base = min(_costo(h, sol.personas, base, fin_alojamiento) for h in pool_h) + sum(
            min_act
        )
        if minimo_base > sol.presupuesto:
            raise PresupuestoInsuficiente(minimo_base)

        orden_h = sorted(
            pool_h,
            key=lambda h: clave_equidad(h["poblador_id"], carga, ultima) + (-h.get("reputacion", 0),),
        )
        elegido = None
        for h in orden_h:
            costo = _costo(h, sol.personas, base, fin_alojamiento)
            if gasto + costo + sum(min_act) <= sol.presupuesto:
                elegido = h
                break
        if elegido is None:
            raise PresupuestoInsuficiente(minimo_base)

        gasto += _costo(elegido, sol.personas, base, fin_alojamiento)
        asignar(elegido)
        alojamiento = _item(
            elegido,
            sol.personas,
            base,
            fin_alojamiento,
            momento="Noche · Hospedaje",
            hora="08:00 PM",
            detalle="Habitación asignada para descanso nocturno",
        )

    # 2) Por cada día, armar exactamente 3 cosas claras:
    #    - Pack Alimentación (Desayuno, Almuerzo y Cena)
    #    - Mediodía · Atracción y recorrido (qué va a hacer y a qué hora)
    #    - Noche · Hospedaje (qué va a hacer y a qué hora + tipo de cuarto)
    dias_out = []
    proveedores = {alojamiento["poblador_id"]} if alojamiento else set()

    for i, d in enumerate(fechas):
        fin_d = d + timedelta(days=1)
        restante_min = sum(min_act[i + 1 :])
        bloques = []

        def seleccionar_servicio(subpool: list[dict]) -> dict | None:
            if not subpool:
                return None
            orden = sorted(
                subpool,
                key=lambda s: (
                    s["id"] in usados,
                    -puntaje_interes(s, sol.intereses),
                    *clave_equidad(s["poblador_id"], carga, ultima),
                ),
            )
            for s in orden:
                costo = _costo(s, sol.personas, d, fin_d)
                if gasto + costo + restante_min <= sol.presupuesto:
                    return s
            return None

        experiencias_dia = [s for s in pools[i] if s["categoria"] in CATEGORIAS_EXPERIENCIA]
        gastro_dia = [s for s in pools[i] if s["categoria"] == "Gastronomía"]

        # Cosa 1: Pack Alimentación (Desayuno, Almuerzo y Cena) si cabe en presupuesto
        pack_comida = seleccionar_servicio(gastro_dia)
        if pack_comida is not None:
            gasto += _costo(pack_comida, sol.personas, d, fin_d)
            asignar(pack_comida)
            usados.add(pack_comida["id"])
            proveedores.add(pack_comida["poblador_id"])
            bloques.append(
                _item(
                    pack_comida,
                    sol.personas,
                    d,
                    fin_d,
                    puntaje_interes(pack_comida, sol.intereses),
                    momento="Pack Alimentación · Desayuno, Almuerzo y Cena",
                    hora="Todo el día (Desayuno / Almuerzo / Cena)",
                    detalle="Incluye desayuno, almuerzo y cena en el restaurante/hotel del pack",
                )
            )

        # Cosa 2: Mediodía · Atracción y recorrido (obligatorio)
        atraccion = seleccionar_servicio(experiencias_dia or pools[i])
        if atraccion is None:
            raise PresupuestoInsuficiente(gasto + sum(min_act[i:]))

        gasto += _costo(atraccion, sol.personas, d, fin_d)
        asignar(atraccion)
        usados.add(atraccion["id"])
        proveedores.add(atraccion["poblador_id"])
        bloques.append(
            _item(
                atraccion,
                sol.personas,
                d,
                fin_d,
                puntaje_interes(atraccion, sol.intereses),
                momento="Mediodía · Atracción y recorrido",
                hora="12:00 PM",
                detalle="Actividad y recorrido programado para el mediodía",
            )
        )

        # Cosa 3: Noche · Hospedaje (para las noches de estadía)
        if alojamiento and i < sol.dias - 1:
            bloques.append(
                {
                    **alojamiento,
                    "momento": "Noche · Hospedaje",
                    "hora": "08:00 PM",
                    "detalle": "Descanso en hospedaje (elige tipo de habitación)",
                    "fecha_inicio": d.isoformat(),
                    "fecha_fin": fin_d.isoformat(),
                    "incluido_en_estadia": True,
                }
            )

        dias_out.append(
            {
                "dia": i + 1,
                "fecha": d.isoformat(),
                "actividad": atraccion,
                "bloques": bloques,
            }
        )

    total = round(gasto, 2)
    return {
        "fecha_inicio": base.isoformat(),
        "presupuesto": round(sol.presupuesto, 2),
        "total": total,
        "restante": round(sol.presupuesto - total, 2),
        "alojamiento": alojamiento,
        "dias": dias_out,
        "pobladores_beneficiados": len(proveedores),
    }