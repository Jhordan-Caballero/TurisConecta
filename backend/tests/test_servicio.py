"""Flujo de la plataforma sobre almacén en memoria: reservas, valoraciones, reportes y casos límite."""

from datetime import date, timedelta

import pytest

from app.modules.errores import DatosIncompletos, FechasCruzadas, NoPermitido, PresupuestoInsuficiente, SinCapacidad
from app.modules.itinerarios import Peticion

FUTURO = (date.today() + timedelta(days=90)).isoformat()
FUTURO_FIN = (date.today() + timedelta(days=92)).isoformat()


def _turista(p):
    return p.usuario_por_email("turista@demo.pe")


def _poblador_de(p, sid):
    return p.usuario(p.servicio(sid)["poblador_id"])


def test_flujo_completo(plataforma):
    p = plataforma
    # 1) Poblador nuevo publica un servicio
    lucia = p.registrar({"nombre": "Lucía Apaza", "email": "Lucia@ej.pe", "rol": "poblador",
                         "localidad": "Maca"}, "hash:x")
    s = p.publicar_servicio(lucia, {"titulo": "Desayuno andino en Maca", "categoria": "Gastronomía",
                                    "precio": 20, "capacidad": 10, "intereses": ["Comida"]})
    assert s["poblador_id"] == lucia["id"] and s["activo"] is True

    # 2) Turista genera un plan
    turista = _turista(p)
    plan = p.generar_plan(turista["id"], Peticion(400, 2, ["Cultura"], 2, "relajado"))
    assert plan["total"] <= 400 and plan["turista_id"] == turista["id"]

    # 3) Cotiza y reserva
    sid = p.servicios()[0]["id"]
    cot = p.cotizar(sid, FUTURO, FUTURO_FIN, 2, turista["id"])
    assert cot["precio"]["total"] > 0
    reserva = p.reservar(turista["id"], sid, FUTURO, FUTURO_FIN, 2)
    assert reserva["estado"] == "pendiente"

    # 4) Otro poblador no puede gestionarla; el dueño sí
    dueño = _poblador_de(p, sid)
    with pytest.raises(NoPermitido):
        p.cambiar_estado(lucia, reserva["id"], "confirmada")
    p.cambiar_estado(dueño, reserva["id"], "confirmada")
    p.cambiar_estado(dueño, reserva["id"], "completada")
    assert p.reserva_completa(reserva["id"])["estado"] == "completada"

    # 5) Valoración de la reserva completada
    val = p.valorar(turista, reserva["id"], 5, "Excelente")
    assert val["valorada"] is True
    assert any(r.nombre == "Lucía Apaza" or r.resenas for r in p.ranking())

    # 6) Reporte e impacto
    rep = p.reporte_poblador(dueño["id"])
    assert rep["total"] > 0 and rep["impacto"]["comunidad"] + rep["impacto"]["agencia"] == pytest.approx(rep["total"], abs=0.01)
    assert p.impacto_global()["total"] > 0


def test_no_se_valora_dos_veces(plataforma):
    p = plataforma
    t = _turista(p)
    completada = [r for r in p.reservas_de(t) if r["estado"] == "completada"][0]
    with pytest.raises(DatosIncompletos):
        p.valorar(t, completada["id"], 4)


def test_puntaje_fuera_de_rango(plataforma):
    p = plataforma
    t = _turista(p)
    sid = p.servicios()[0]["id"]
    rid = p.db.insertar("reservas", {"servicio_id": sid, "turista_id": t["id"],
                                     "poblador_id": p.servicio(sid)["poblador_id"],
                                     "localidad": "Chivay", "inicio": "2020-01-01", "fin": "2020-01-02",
                                     "personas": 1, "precio_total": 10, "estado": "completada"})
    with pytest.raises(DatosIncompletos):
        p.valorar(t, rid, 9)


def test_cancelar_reserva_pasada_no_permitido(plataforma):
    p = plataforma
    t = _turista(p)
    rid = p.db.insertar("reservas", {"servicio_id": p.servicios()[0]["id"], "turista_id": t["id"],
                                     "poblador_id": p.servicios()[0]["poblador_id"],
                                     "localidad": "Chivay", "inicio": "2020-01-01", "fin": "2020-01-02",
                                     "personas": 1, "precio_total": 10, "estado": "pendiente"})
    with pytest.raises(NoPermitido):
        p.cambiar_estado(t, rid, "cancelada")


def test_turista_cancela_reserva_futura(plataforma):
    p = plataforma
    t = _turista(p)
    rid = p.reservar(t["id"], p.servicios()[0]["id"], FUTURO, FUTURO_FIN, 1)["id"]
    assert p.cambiar_estado(t, rid, "cancelada")["estado"] == "cancelada"


def test_sin_capacidad_en_cotizacion(plataforma):
    p = plataforma
    t = _turista(p)
    s = p.servicios()[0]
    with pytest.raises(SinCapacidad):
        p.cotizar(s["id"], FUTURO, FUTURO_FIN, s["capacidad"] + 1, t["id"])


def test_cruce_de_fechas_del_turista(plataforma):
    p = plataforma
    t = _turista(p)
    p.reservar(t["id"], p.servicios()[0]["id"], FUTURO, FUTURO_FIN, 1)
    with pytest.raises(FechasCruzadas):
        p.cotizar(p.servicios()[1]["id"], FUTURO, FUTURO_FIN, 1, t["id"])


def test_fechas_invalidas(plataforma):
    with pytest.raises(DatosIncompletos):
        plataforma.cotizar(plataforma.servicios()[0]["id"], "mal", "fecha", 1, _turista(plataforma)["id"])


def test_poblador_debe_indicar_localidad(plataforma):
    with pytest.raises(DatosIncompletos):
        plataforma.registrar({"nombre": "Sin Pueblo", "email": "x@ej.pe", "rol": "poblador"}, "h")


def test_correo_duplicado(plataforma):
    with pytest.raises(DatosIncompletos):
        plataforma.registrar({"nombre": "Otro", "email": "turista@demo.pe", "rol": "turista"}, "h")


def test_presupuesto_insuficiente_en_plan(plataforma):
    with pytest.raises(PresupuestoInsuficiente):
        plataforma.generar_plan(_turista(plataforma)["id"], Peticion(50, 3, ["Cultura"], 2))


def test_itinerario_de_otro_turista_no_se_ve(plataforma):
    p = plataforma
    t = _turista(p)
    plan = p.generar_plan(t["id"], Peticion(400, 2, ["Cultura"], 1))
    assert p.itinerario(plan["id"], "otro-id") is None
    assert p.itinerario(plan["id"], t["id"]) is not None


def test_servicio_pausado_no_aparece_en_busqueda(plataforma):
    p = plataforma
    dueño = _poblador_de(p, p.servicios()[0]["id"])
    sid = p.servicios()[0]["id"]
    p.cambiar_activo(dueño, sid, False)
    assert sid not in [s["id"] for s in p.buscar_servicios()]


def test_ranking_y_demanda(plataforma):
    assert plataforma.ranking()
    d = plataforma.demanda(plataforma.pobladores()[0]["id"])
    assert "meses" in d
