"""Área del turista: itinerarios, cotización, reservas y valoraciones."""

from fastapi import APIRouter, Depends, HTTPException

from app.deps import get_plataforma
from app.modules.errores import ErrorNegocio
from app.modules.itinerarios import Peticion
from app.schemas import CotizarIn, ItinerarioIn, ValoracionIn
from app.seguridad import requiere_rol
from app.services.plataforma import Plataforma

router = APIRouter()
solo_turista = requiere_rol("turista")


def _traducir(exc: ErrorNegocio) -> HTTPException:
    # 422 para datos y presupuesto, 409 para conflictos de cupo o fechas, 403 para permisos.
    tipo = type(exc).__name__
    codigo = {"SinCapacidad": 409, "FechasCruzadas": 409, "NoPermitido": 403}.get(tipo, 422)
    return HTTPException(status_code=codigo, detail=str(exc))


@router.post("/itinerarios", status_code=201, summary="Generar un plan por días")
def crear_itinerario(datos: ItinerarioIn, usuario: dict = Depends(solo_turista),
                     p: Plataforma = Depends(get_plataforma)):
    try:
        peticion = Peticion(presupuesto=datos.presupuesto, dias=datos.dias,
                            intereses=list(datos.intereses), personas=datos.personas,
                            ritmo=datos.ritmo, localidad=datos.localidad)
        return p.generar_plan(usuario["id"], peticion)
    except ErrorNegocio as exc:
        raise _traducir(exc)


@router.get("/itinerarios", summary="Mis itinerarios")
def mis_itinerarios(usuario: dict = Depends(solo_turista), p: Plataforma = Depends(get_plataforma)):
    return p.itinerarios_de(usuario["id"])


@router.get("/itinerarios/{iid}", summary="Un itinerario mío")
def itinerario(iid: str, usuario: dict = Depends(solo_turista), p: Plataforma = Depends(get_plataforma)):
    it = p.itinerario(iid, usuario["id"])
    if not it:
        raise HTTPException(status_code=404, detail="Itinerario no encontrado.")
    return it


@router.post("/reservas/cotizar", summary="Ver precio y disponibilidad sin reservar")
def cotizar(datos: CotizarIn, usuario: dict = Depends(solo_turista), p: Plataforma = Depends(get_plataforma)):
    try:
        return p.cotizar(datos.servicio_id, datos.inicio.isoformat(), datos.fin.isoformat(),
                         datos.personas, usuario["id"])
    except ErrorNegocio as exc:
        raise _traducir(exc)


@router.post("/reservas", status_code=201, summary="Confirmar una reserva (queda pendiente)")
def reservar(datos: CotizarIn, usuario: dict = Depends(solo_turista), p: Plataforma = Depends(get_plataforma)):
    try:
        return p.reservar(usuario["id"], datos.servicio_id, datos.inicio.isoformat(),
                          datos.fin.isoformat(), datos.personas)
    except ErrorNegocio as exc:
        raise _traducir(exc)


@router.get("/reservas/mias", summary="Mis reservas")
def mis_reservas(usuario: dict = Depends(solo_turista), p: Plataforma = Depends(get_plataforma)):
    return p.reservas_de(usuario)


@router.post("/reservas/{rid}/cancelar", summary="Cancelar una reserva futura")
def cancelar(rid: str, usuario: dict = Depends(solo_turista), p: Plataforma = Depends(get_plataforma)):
    try:
        return p.cambiar_estado(usuario, rid, "cancelada")
    except ErrorNegocio as exc:
        raise _traducir(exc)


@router.post("/reservas/{rid}/valoracion", status_code=201, summary="Valorar una reserva completada")
def valorar(rid: str, datos: ValoracionIn, usuario: dict = Depends(solo_turista),
            p: Plataforma = Depends(get_plataforma)):
    try:
        return p.valorar(usuario, rid, datos.puntaje, datos.comentario)
    except ErrorNegocio as exc:
        raise _traducir(exc)
