"""Asignador equitativo: reparte reservas entre pobladores con menos carga.

Orden de prioridad: menor carga activa, luego quien lleva más tiempo sin
recibir reservas (rotación) y, por último, el id para que sea determinista.
"""

from collections.abc import Iterable


def ordenar_pobladores(
    candidatos: Iterable[dict], cargas: dict[int, int], ultima_asignacion: dict[int, int]
) -> list[dict]:
    return sorted(
        candidatos,
        key=lambda p: (
            cargas.get(p["id"], 0),
            ultima_asignacion.get(p["id"], -1),
            p["id"],
        ),
    )


def elegir_poblador(
    servicios: list[dict], cargas: dict[int, int], ultima_asignacion: dict[int, int]
) -> dict | None:
    """Elige el servicio cuyo poblador tiene menor carga.

    `servicios` trae `poblador_id` y `precio`; el empate se resuelve por
    rotación y luego por precio ascendente.
    """
    if not servicios:
        return None
    return min(
        servicios,
        key=lambda s: (
            cargas.get(s["poblador_id"], 0),
            ultima_asignacion.get(s["poblador_id"], -1),
            s["precio"],
            s["id"],
        ),
    )


def indice_equidad(cargas: dict[int, int]) -> float:
    """1.0 = reparto perfecto; baja cuando pocos concentran las reservas.

    Se calcula como 1 / (1 + coeficiente de variación).
    """
    valores = list(cargas.values())
    if not valores or sum(valores) == 0:
        return 1.0
    media = sum(valores) / len(valores)
    varianza = sum((v - media) ** 2 for v in valores) / len(valores)
    cv = (varianza ** 0.5) / media
    return round(1 / (1 + cv), 3)
