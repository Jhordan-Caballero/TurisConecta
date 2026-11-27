"""Motor de reservas: valida datos, capacidad y cruces de fechas."""

from dataclasses import dataclass
from datetime import date

from app.modules.errores import DatosIncompletos, FechasCruzadas, SinCapacidad
from app.modules.precios import calcular_precio

ESTADOS = ("pendiente", "confirmada", "cancelada", "completada")


@dataclass
class Reserva:
    id: int | None
    servicio_id: int
    turista_id: int
    poblador_id: int
    inicio: date
    fin: date
    personas: int
    precio_total: float
    estado: str = "pendiente"


def hay_cruce(inicio: date, fin: date, otro_inicio: date, otro_fin: date) -> bool:
    """Dos intervalos [inicio, fin) se cruzan si se solapan al menos un día."""
    return inicio < otro_fin and otro_inicio < fin


def personas_ocupadas(reservas_activas: list[Reserva], inicio: date, fin: date) -> int:
    """Máximo de personas comprometidas en un mismo día dentro del intervalo."""
    if not reservas_activas:
        return 0
    maximo = 0
    dia = inicio
    from datetime import timedelta

    while dia < fin:
        total = sum(
            r.personas for r in reservas_activas if r.inicio <= dia < r.fin
        )
        maximo = max(maximo, total)
        dia += timedelta(days=1)
    return maximo


def validar_y_cotizar(
    servicio: dict,
    inicio: date,
    fin: date,
    personas: int,
    reservas_servicio: list[Reserva],
    turista_reservas: list[Reserva],
) -> dict:
    """Valida una reserva nueva y devuelve el precio. No guarda nada.

    Reglas:
    - Datos completos y fechas coherentes.
    - El turista no puede tener otra reserva activa que se cruce con sus fechas.
    - El servicio debe tener capacidad libre cada día del intervalo.
    """
    if not servicio or not servicio.get("activo", True):
        raise DatosIncompletos("El servicio no existe o está pausado.")
    if inicio < date.today():
        raise DatosIncompletos("No se puede reservar en una fecha pasada.")
    activas = [r for r in reservas_servicio if r.estado in ("pendiente", "confirmada")]
    tur_activas = [r for r in turista_reservas if r.estado in ("pendiente", "confirmada")]
    for r in tur_activas:
        if hay_cruce(inicio, fin, r.inicio, r.fin):
            raise FechasCruzadas("Ya tienes una reserva que se cruza con esas fechas.")
    ocupadas = personas_ocupadas(activas, inicio, fin)
    if ocupadas + personas > servicio["capacidad"]:
        libres = max(servicio["capacidad"] - ocupadas, 0)
        raise SinCapacidad(f"Solo quedan {libres} lugares en esas fechas.")
    precio = calcular_precio(servicio["precio"], servicio["categoria"], inicio, fin, personas)
    return precio
