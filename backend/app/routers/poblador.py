"""Área del poblador: servicios, reservas, ingresos, demanda y exportaciones."""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response

from app.deps import get_plataforma
from app.modules import demanda as mod_demanda
from app.modules.errores import ErrorNegocio
from app.schemas import EstadoReservaIn, ServicioEstadoIn, ServicioIn
from app.seguridad import requiere_rol
from app.services.plataforma import Plataforma
from app.routers.turista import _traducir

router = APIRouter()
solo_poblador = requiere_rol("poblador")


@router.get("/servicios", summary="Mis servicios (activos y pausados)")
def mis_servicios(usuario: dict = Depends(solo_poblador), p: Plataforma = Depends(get_plataforma)):
    return p.servicios(activos=False, poblador_id=usuario["id"])


@router.post("/servicios", status_code=201, summary="Publicar un servicio")
def publicar(datos: ServicioIn, usuario: dict = Depends(solo_poblador), p: Plataforma = Depends(get_plataforma)):
    try:
        return p.publicar_servicio(usuario, datos.model_dump())
    except ErrorNegocio as exc:
        raise _traducir(exc)


@router.put("/servicios/{sid}", summary="Modificar un servicio propio")
def editar(sid: str, datos: ServicioIn, usuario: dict = Depends(solo_poblador),
           p: Plataforma = Depends(get_plataforma)):
    try:
        return p.editar_servicio(usuario, sid, datos.model_dump())
    except ErrorNegocio as exc:
        raise _traducir(exc)


@router.patch("/servicios/{sid}", summary="Pausar o reactivar un servicio")
def cambiar_activo(sid: str, datos: ServicioEstadoIn, usuario: dict = Depends(solo_poblador),
                   p: Plataforma = Depends(get_plataforma)):
    try:
        return p.cambiar_activo(usuario, sid, datos.activo)
    except ErrorNegocio as exc:
        raise _traducir(exc)


@router.get("/reservas", summary="Reservas recibidas")
def reservas(usuario: dict = Depends(solo_poblador), p: Plataforma = Depends(get_plataforma)):
    return p.reservas_de(usuario)


@router.patch("/reservas/{rid}", summary="Confirmar, cancelar o completar una reserva")
def estado_reserva(rid: str, datos: EstadoReservaIn, usuario: dict = Depends(solo_poblador),
                   p: Plataforma = Depends(get_plataforma)):
    try:
        return p.cambiar_estado(usuario, rid, datos.estado)
    except ErrorNegocio as exc:
        raise _traducir(exc)


@router.get("/ingresos", summary="Reporte de ingresos e impacto")
def ingresos(usuario: dict = Depends(solo_poblador), p: Plataforma = Depends(get_plataforma)):
    return p.reporte_poblador(usuario["id"])


@router.get("/demanda", summary="Demanda mensual (análisis con pandas)")
def demanda(usuario: dict = Depends(solo_poblador), p: Plataforma = Depends(get_plataforma)):
    return p.demanda(usuario["id"])


@router.get("/ingresos.csv", summary="Descargar reservas en CSV")
def descargar_csv(usuario: dict = Depends(solo_poblador), p: Plataforma = Depends(get_plataforma)):
    return Response(mod_demanda.exportar_csv(p.reservas_de(usuario)), media_type="text/csv",
                    headers={"Content-Disposition": "attachment; filename=reservas.csv"})


@router.get("/ingresos.xlsx", summary="Descargar reservas en Excel")
def descargar_xlsx(usuario: dict = Depends(solo_poblador), p: Plataforma = Depends(get_plataforma)):
    return Response(
        mod_demanda.exportar_excel(p.reservas_de(usuario)),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=reservas.xlsx"})
