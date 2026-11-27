"""Casos del generador de itinerarios: presupuesto, datos incompletos, reparto."""

import pytest

from app.modules.errores import DatosIncompletos, PresupuestoInsuficiente
from app.modules.itinerarios import Peticion, generar_itinerario


@pytest.fixture
def servicios(plataforma):
    return plataforma.servicios()


def _plan(pet, servicios, cargas=None, ultima=None):
    return generar_itinerario(pet, servicios, cargas if cargas is not None else {},
                              ultima if ultima is not None else {})


def test_plan_no_supera_presupuesto(servicios):
    plan = _plan(Peticion(500, 3, ["Aventura", "Comida"], 2), servicios)
    assert plan.total <= 500
    assert plan.sobrante >= 0
    assert {i.dia for i in plan.items} == {1, 2, 3}


def test_no_repite_servicios_mientras_haya_alternativas(servicios):
    plan = _plan(Peticion(600, 3, ["Cultura", "Naturaleza", "Comida"], 2, "intenso"), servicios)
    actividades = [i.servicio_id for i in plan.items if i.categoria not in ("Hospedaje", "Gastronomía")]
    assert len(actividades) == len(set(actividades))


def test_presupuesto_insuficiente_indica_minimo(servicios):
    with pytest.raises(PresupuestoInsuficiente) as exc:
        _plan(Peticion(80, 3, ["Cultura"], 2), servicios)
    assert "mínimo" in str(exc.value) and "S/" in str(exc.value)


def test_grupo_sin_capacidad_no_tiene_hospedaje(servicios):
    # Ningún hospedaje de la demo tiene capacidad para 9 personas.
    with pytest.raises(PresupuestoInsuficiente):
        _plan(Peticion(5000, 2, ["Cultura"], 9), servicios)


def test_localidad_sin_comida_falla(servicios):
    # Cabanaconde no tiene servicios de gastronomía en la demo.
    with pytest.raises(PresupuestoInsuficiente):
        _plan(Peticion(800, 2, ["Cultura"], 1, localidad="Cabanaconde"), servicios)


@pytest.mark.parametrize("pet", [
    Peticion(0, 3, ["Cultura"]),
    Peticion(500, 0, ["Cultura"]),
    Peticion(500, 16, ["Cultura"]),
    Peticion(500, 3, []),
    Peticion(500, 3, ["Playa"]),
    Peticion(500, 3, ["Cultura"], ritmo="rapido"),
    Peticion(500, 3, ["Cultura"], personas=0),
])
def test_datos_incompletos_o_invalidos(servicios, pet):
    with pytest.raises(DatosIncompletos):
        _plan(pet, servicios)


def test_reparto_equitativo_entre_pobladores(servicios):
    # Con cargas previas altas para un poblador, el plan debe usar a los demás.
    cargas = {1: 10, 2: 10}
    plan = _plan(Peticion(700, 3, ["Cultura", "Naturaleza", "Comida"], 2, "intenso"), servicios,
                 cargas=cargas, ultima={})
    pobladores_usados = {i.poblador_id for i in plan.items}
    assert len(pobladores_usados) >= 2
