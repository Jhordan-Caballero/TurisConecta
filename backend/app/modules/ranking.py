"""Ranking de reputación de pobladores.

Puntaje = promedio ponderado de tres factores, cada uno normalizado a 0..1:
- Calidad: promedio de estrellas (1..5) ajustado con una media bayesiana, para
  que un poblador con 1 reseña de 5 estrellas no quede arriba de uno con 40 reseñas de 4.8.
- Volumen: reseñas recibidas, con tope en 30.
- Antigüedad: días desde el registro, con tope en 365.
"""

from dataclasses import dataclass

PESO_CALIDAD = 0.6
PESO_VOLUMEN = 0.25
PESO_ANTIGUEDAD = 0.15
MEDIA_PRIOR = 3.5  # media previa de la plataforma
PESO_PRIOR = 5  # reseñas "ficticias" que empujan hacia la media previa


@dataclass
class Puntaje:
    poblador_id: int
    nombre: str
    promedio_bayes: float
    resenas: int
    dias_antiguedad: int
    puntaje: float


def promedio_bayesiano(suma: float, cantidad: int) -> float:
    return (suma + MEDIA_PRIOR * PESO_PRIOR) / (cantidad + PESO_PRIOR)


def puntaje_poblador(suma: float, cantidad: int, dias_antiguedad: int) -> float:
    calidad = (promedio_bayesiano(suma, cantidad) - 1) / 4  # 1..5 -> 0..1
    volumen = min(cantidad, 30) / 30
    antiguedad = min(max(dias_antiguedad, 0), 365) / 365
    total = PESO_CALIDAD * calidad + PESO_VOLUMEN * volumen + PESO_ANTIGUEDAD * antiguedad
    return round(total * 100, 1)


def ranking(pobladores: list[dict], valoraciones: list[dict]) -> list[Puntaje]:
    """`pobladores`: dicts con id, nombre y dias_antiguedad (días desde el alta).
    `valoraciones`: dicts con poblador_id y puntaje (1..5)."""
    acum: dict[int, list[float]] = {}
    for v in valoraciones:
        acum.setdefault(v["poblador_id"], []).append(float(v["puntaje"]))
    res = []
    for p in pobladores:
        notas = acum.get(p["id"], [])
        suma, n = sum(notas), len(notas)
        dias = max(p["dias_antiguedad"], 0)
        res.append(Puntaje(
            poblador_id=p["id"],
            nombre=p["nombre"],
            promedio_bayes=round(promedio_bayesiano(suma, n), 2),
            resenas=n,
            dias_antiguedad=dias,
            puntaje=puntaje_poblador(suma, n, dias),
        ))
    return sorted(res, key=lambda r: (-r.puntaje, r.poblador_id))
