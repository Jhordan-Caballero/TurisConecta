"""Generador de itinerarios: arma el plan por días dentro del presupuesto.

1. Valida la petición (presupuesto, días, intereses, ritmo).
2. Calcula el costo mínimo posible; si no alcanza, lanza PresupuestoInsuficiente
   indicando cuánto falta.
3. Reserva hospedaje (noches = días - 1), y luego por cada día asigna
   almuerzo y actividades según intereses, eligiendo al poblador con menos carga
   (asignador equitativo) y sin pasarse del presupuesto restante.
"""

from dataclasses import dataclass, field

from app.modules.asignador import elegir_poblador
from app.modules.errores import DatosIncompletos, PresupuestoInsuficiente

INTERESES_VALIDOS = ("Aventura", "Cultura", "Comida", "Naturaleza")
RITMOS = ("relajado", "equilibrado", "intenso")
# Categorías de actividad que aporta cada interés.
CATEGORIAS_POR_INTERES = {
    "Aventura": ["Guiado", "Actividad"],
    "Cultura": ["Guiado", "Artesanía"],
    "Naturaleza": ["Actividad", "Guiado"],
    "Comida": ["Artesanía"],
}
# Número de actividades por día según el ritmo.
ACTIVIDADES_POR_DIA = {"relajado": 1, "equilibrado": 2, "intenso": 3}


@dataclass
class Peticion:
    presupuesto: float
    dias: int
    intereses: list[str]
    personas: int = 1
    ritmo: str = "equilibrado"
    localidad: str | None = None

    def validar(self) -> None:
        if self.presupuesto <= 0:
            raise DatosIncompletos("El presupuesto debe ser mayor que cero.")
        if not 1 <= self.dias <= 15:
            raise DatosIncompletos("Los días deben estar entre 1 y 15.")
        if not 1 <= self.personas <= 20:
            raise DatosIncompletos("Las personas deben estar entre 1 y 20.")
        if not self.intereses:
            raise DatosIncompletos("Elige al menos un interés.")
        malos = [i for i in self.intereses if i not in INTERESES_VALIDOS]
        if malos:
            raise DatosIncompletos(f"Intereses no válidos: {', '.join(malos)}.")
        if self.ritmo not in RITMOS:
            raise DatosIncompletos("El ritmo debe ser relajado, equilibrado o intenso.")


@dataclass
class ItemItinerario:
    dia: int
    momento: str  # Noche, Mañana, Tarde, Comida
    categoria: str
    servicio_id: int
    titulo: str
    localidad: str
    poblador_id: int
    costo: float


@dataclass
class Plan:
    presupuesto: float
    items: list[ItemItinerario] = field(default_factory=list)

    @property
    def total(self) -> float:
        return round(sum(i.costo for i in self.items), 2)

    @property
    def sobrante(self) -> float:
        return round(self.presupuesto - self.total, 2)

    def por_poblador(self) -> dict[int, float]:
        resumen: dict[int, float] = {}
        for it in self.items:
            resumen[it.poblador_id] = round(resumen.get(it.poblador_id, 0) + it.costo, 2)
        return resumen


def _filtrar(servicios, categorias, personas, localidad):
    """Servicios activos de esas categorías con capacidad para el grupo."""
    return [
        s for s in servicios
        if s.get("activo", True)
        and s["categoria"] in categorias
        and s["capacidad"] >= personas
        and (not localidad or s["localidad"] == localidad)
    ]


def _costo(servicio: dict, personas: int, unidades: int) -> float:
    return round(servicio["precio"] * unidades * personas, 2)


def _minimo(peticion: Peticion, hosp, comidas, acts, noches: int) -> float:
    """Costo mínimo del plan: el servicio más barato de cada rubro necesario."""
    p, d = peticion.personas, peticion.dias
    total = 0.0
    if noches:
        total += min(s["precio"] for s in hosp) * noches * p
    total += min(s["precio"] for s in comidas) * d * p
    total += min(s["precio"] for s in acts) * p  # al menos una actividad
    return round(total, 2)


def generar_itinerario(peticion: Peticion, servicios: list[dict],
                       cargas: dict[int, int], ultima: dict[int, int]) -> Plan:
    """Arma el plan. `cargas` y `ultima` son los datos del asignador equitativo;
    se actualizan para reflejar las asignaciones del plan."""
    peticion.validar()
    p, d = peticion.personas, peticion.dias
    noches = d - 1

    hosp = _filtrar(servicios, ["Hospedaje"], p, peticion.localidad)
    comidas = _filtrar(servicios, ["Gastronomía"], p, peticion.localidad)
    cats = []
    for interes in peticion.intereses:
        for c in CATEGORIAS_POR_INTERES[interes]:
            if c not in cats:
                cats.append(c)
    acts = _filtrar(servicios, cats, p, peticion.localidad)

    if noches and not hosp:
        raise PresupuestoInsuficiente("No hay hospedaje para esa localidad y tamaño de grupo.")
    if not comidas:
        raise PresupuestoInsuficiente("No hay restaurantes para esa localidad y tamaño de grupo.")
    if not acts:
        raise PresupuestoInsuficiente("No hay actividades para tus intereses en esa localidad.")

    minimo = _minimo(peticion, hosp, comidas, acts, noches)
    if minimo > peticion.presupuesto:
        raise PresupuestoInsuficiente(
            f"Con S/{peticion.presupuesto:.0f} no alcanza. El mínimo para este plan es S/{minimo:.2f}."
        )

    plan = Plan(presupuesto=peticion.presupuesto)
    restante = peticion.presupuesto

    usados: set[int] = set()

    def registrar(s, dia, momento, unidades):
        nonlocal restante
        usados.add(s["id"])
        c = _costo(s, p, unidades)
        restante -= c
        plan.items.append(ItemItinerario(
            dia, momento, s["categoria"], s["id"], s["titulo"], s["localidad"],
            s["poblador_id"], c))
        cargas[s["poblador_id"]] = cargas.get(s["poblador_id"], 0) + 1
        ultima[s["poblador_id"]] = max(ultima.values(), default=0) + 1

    # 1) Hospedaje: una noche por cada día menos uno, con el poblador menos cargado.
    if noches:
        reserva_resto = _minimo(peticion, hosp, comidas, acts, 0)  # comidas + actividad
        dentro = [s for s in hosp if _costo(s, p, noches) <= restante - reserva_resto]
        if not dentro:
            raise PresupuestoInsuficiente("El hospedaje disponible deja sin presupuesto para comer y pasear.")
        elegido = elegir_poblador(dentro, cargas, ultima)
        registrar(elegido, 1, "Noche", noches)

    # 2) Cada día: reparte lo que queda en partes iguales entre los días restantes.
    # Antes de gastar, se reserva el mínimo de almuerzo de cada día que falta.
    comida_min = min(s["precio"] for s in comidas) * p
    for dia in range(1, d + 1):
        dias_rest = d - dia + 1
        cuota = max(restante - comida_min * dias_rest, 0) / dias_rest
        gastado = 0.0
        for k in range(ACTIVIDADES_POR_DIA[peticion.ritmo]):
            momento = "Mañana" if k == 0 else "Tarde"
            libre = restante - comida_min * dias_rest
            tope = min(cuota - gastado, libre)
            pool = [s for s in acts if s["id"] not in usados] or acts
            opciones = [s for s in pool if _costo(s, p, 1) <= tope]
            if not opciones:
                break
            preferidas = [s for s in opciones
                          if s["categoria"] == CATEGORIAS_POR_INTERES[peticion.intereses[0]][0]]
            elegido = elegir_poblador(preferidas or opciones, cargas, ultima)
            gastado += _costo(elegido, p, 1)
            registrar(elegido, dia, momento, 1)

        tope = restante - comida_min * (dias_rest - 1)
        pool = [s for s in comidas if s["id"] not in usados] or comidas
        opciones = [s for s in pool if _costo(s, p, 1) <= tope]
        if opciones:
            registrar(elegir_poblador(opciones, cargas, ultima), dia, "Comida", 1)

    return plan
