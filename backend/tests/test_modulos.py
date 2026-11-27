"""Pruebas unitarias de la lógica: precios, reservas, asignador, ranking e impacto."""

from datetime import date, timedelta

import pytest

from app.modules import impacto, ranking
from app.modules.asignador import elegir_poblador, indice_equidad, ordenar_pobladores
from app.modules.errores import DatosIncompletos, FechasCruzadas, SinCapacidad
from app.modules.precios import calcular_precio
from app.modules.reservas import Reserva, hay_cruce, validar_y_cotizar

FUTURO = date.today() + timedelta(days=60)


def _servicio(**kw):
    base = {"id": 1, "poblador_id": 1, "precio": 50.0, "capacidad": 4, "categoria": "Guiado",
            "activo": True, "localidad": "Chivay"}
    base.update(kw)
    return base


# --- precios -------------------------------------------------------------
def test_precio_guiado_por_dia_y_persona():
    # Enero (no es temporada alta): del 10 al 12 (fin exclusivo) = 2 días x 2 personas x S/50
    r = calcular_precio(50, "Guiado", date(2027, 1, 10), date(2027, 1, 12), 2)
    assert r["unidades"] == 2 and r["subtotal"] == 200.0 and r["total"] == 200.0
    assert r["recargo_temporada"] == 0


def test_hospedaje_cobra_por_noche():
    r = calcular_precio(60, "Hospedaje", date(2027, 1, 10), date(2027, 1, 13), 1)
    assert r["unidades"] == 3 and r["total"] == 180.0


def test_temporada_alta_suma_recargo():
    r = calcular_precio(100, "Guiado", date(2027, 7, 1), date(2027, 7, 2), 1)
    assert r["temporada_alta"] is True
    assert r["recargo_temporada"] == 15.0  # 15% de 100 (1 día x S/100 x 1 persona)


def test_descuento_grupo_de_cuatro():
    r = calcular_precio(10, "Actividad", date(2027, 1, 10), date(2027, 1, 11), 4)
    assert r["descuento_grupo"] == 2.0  # 5% de 40 (1 día x 4 personas x S/10)
    assert r["total"] == 38.0


def test_salida_antes_de_entrada_es_error():
    with pytest.raises(DatosIncompletos):
        calcular_precio(50, "Guiado", date(2027, 1, 10), date(2027, 1, 9), 1)


# --- reservas ------------------------------------------------------------
def test_hay_cruce_intervalos_medio_abiertos():
    d = date(2027, 3, 1)
    assert hay_cruce(d, d + timedelta(2), d + timedelta(1), d + timedelta(3))
    assert not hay_cruce(d, d + timedelta(2), d + timedelta(2), d + timedelta(4))


def test_sin_capacidad_se_rechaza():
    existente = [Reserva(1, 1, 9, 1, FUTURO, FUTURO + timedelta(1), 3, 0, "confirmada")]
    with pytest.raises(SinCapacidad):
        validar_y_cotizar(_servicio(capacidad=4), FUTURO, FUTURO + timedelta(1), 2, existente, [])


def test_cancelada_no_ocupa_cupo():
    cancelada = [Reserva(1, 1, 9, 1, FUTURO, FUTURO + timedelta(1), 4, 0, "cancelada")]
    r = validar_y_cotizar(_servicio(capacidad=4), FUTURO, FUTURO + timedelta(1), 4, cancelada, [])
    assert r["total"] == 190.0  # 4 personas x S/50 con 5% de descuento de grupo


def test_turista_no_puede_cruzar_sus_fechas():
    propia = [Reserva(5, 2, 7, 1, FUTURO, FUTURO + timedelta(3), 1, 0, "pendiente")]
    with pytest.raises(FechasCruzadas):
        validar_y_cotizar(_servicio(), FUTURO + timedelta(1), FUTURO + timedelta(2), 1, [], propia)


def test_fecha_pasada_se_rechaza():
    with pytest.raises(DatosIncompletos):
        validar_y_cotizar(_servicio(), date(2020, 1, 1), date(2020, 1, 2), 1, [], [])


def test_servicio_pausado_se_rechaza():
    with pytest.raises(DatosIncompletos):
        validar_y_cotizar(_servicio(activo=False), FUTURO, FUTURO + timedelta(1), 1, [], [])


# --- asignador -----------------------------------------------------------
def test_asignador_prefiere_menor_carga():
    cands = [{"id": 1}, {"id": 2}, {"id": 3}]
    orden = ordenar_pobladores(cands, {1: 5, 2: 1, 3: 1}, {2: 4, 3: 9})
    assert [c["id"] for c in orden] == [2, 3, 1]


def test_asignador_rota_en_empate():
    servicios = [
        {"id": 10, "poblador_id": 1, "precio": 50},
        {"id": 11, "poblador_id": 2, "precio": 50},
    ]
    # Mismo carga; el poblador 2 recibió más recientemente (ultima mayor) -> gana el 1.
    elegido = elegir_poblador(servicios, {1: 0, 2: 0}, {1: 2, 2: 7})
    assert elegido["poblador_id"] == 1


def test_indice_equidad():
    assert indice_equidad({1: 3, 2: 3, 3: 3}) == 1.0
    assert indice_equidad({1: 9, 2: 0, 3: 0}) < 0.6


# --- itinerario (casos del enunciado) ------------------------------------
def test_ranking_nuevo_con_una_resena_no_supera_a_veterano():
    pobladores = [
        {"id": 1, "nombre": "Nuevo", "dias_antiguedad": 0},
        {"id": 2, "nombre": "Veterano", "dias_antiguedad": 400},
    ]
    valoraciones = [{"poblador_id": 1, "puntaje": 5}] + [{"poblador_id": 2, "puntaje": 5}] * 40
    lista = ranking.ranking(pobladores, valoraciones)
    assert lista[0].nombre == "Veterano"


def test_promedio_bayesiano_se_acerca_a_la_media_con_pocas_resenas():
    assert ranking.promedio_bayesiano(5, 1) < 4.0


def test_impacto_reparte_pago():
    d = impacto.desglose(100, comision=0.30)
    assert d["agencia"] == 30.0 and d["comunidad"] == 70.0
    resumen = impacto.resumen_localidad([{"localidad": "Chivay", "total": 100},
                                         {"localidad": "Maca", "total": 50}], 0.30)
    assert resumen["total"] == 150 and resumen["comunidad"] == 105.0
