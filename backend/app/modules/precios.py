"""Cálculo del precio final de una reserva: temporada, personas y noches."""

from datetime import date

from app import config
from app.modules.errores import DatosIncompletos


def es_temporada_alta(fecha: date) -> bool:
    return fecha.month in config.MESES_ALTA


def calcular_precio(
    precio_base: float,
    categoria: str,
    inicio: date,
    fin: date,
    personas: int,
    descuento_grupo: bool = True,
) -> dict:
    """Devuelve el desglose del precio.

    - Hospedaje se cobra por noche; el resto por día de servicio (fin exclusivo).
    - Temporada alta suma un recargo si cualquier noche/día cae en esos meses.
    - Grupos de 4 o más personas reciben 5% de descuento.
    """
    if personas < 1:
        raise DatosIncompletos("Debe haber al menos una persona.")
    if fin <= inicio:
        raise DatosIncompletos("La fecha de salida debe ser posterior a la de entrada.")
    # El intervalo es [inicio, fin): en hospedaje son las noches; en el resto, los días de servicio.
    unidades = (fin - inicio).days
    subtotal = precio_base * unidades * personas
    alta = any(es_temporada_alta(d) for d in _rango(inicio, fin))
    recargo = round(subtotal * config.RECARGO_TEMPORADA_ALTA, 2) if alta else 0.0
    descuento = round((subtotal + recargo) * 0.05, 2) if (descuento_grupo and personas >= 4) else 0.0
    total = round(subtotal + recargo - descuento, 2)
    return {
        "unidades": unidades,
        "subtotal": round(subtotal, 2),
        "recargo_temporada": recargo,
        "descuento_grupo": descuento,
        "total": total,
        "temporada_alta": alta,
    }


def _rango(inicio: date, fin: date):
    from datetime import timedelta

    d = inicio
    while d < fin:
        yield d
        d += timedelta(days=1)
