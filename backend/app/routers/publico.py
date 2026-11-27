"""Endpoints públicos: catálogo, localidades, blog, contacto, impacto y ranking."""

from fastapi import APIRouter, Depends, HTTPException, Query

from app.deps import get_plataforma
from app.schemas import ContactoIn
from app.services.plataforma import Plataforma

router = APIRouter()


@router.get("/localidades", summary="Localidades turísticas")
def localidades(p: Plataforma = Depends(get_plataforma)):
    return p.localidades()


@router.get("/servicios", summary="Buscar servicios con filtros")
def servicios(localidad: str | None = None, categoria: str | None = None,
              interes: str | None = None, precio_max: float | None = Query(default=None, gt=0),
              personas: int = Query(default=1, ge=1, le=20),
              p: Plataforma = Depends(get_plataforma)):
    return p.buscar_servicios(localidad, categoria, precio_max, personas, interes)


@router.get("/servicios/{sid}", summary="Detalle de un servicio")
def servicio(sid: str, p: Plataforma = Depends(get_plataforma)):
    s = p.servicio(sid)
    if not s or not s["activo"]:
        raise HTTPException(status_code=404, detail="Servicio no encontrado.")
    return s


@router.get("/blog", summary="Artículos del blog")
def blog(p: Plataforma = Depends(get_plataforma)):
    return p.entradas_blog()


@router.get("/blog/{slug}", summary="Un artículo del blog")
def blog_entrada(slug: str, p: Plataforma = Depends(get_plataforma)):
    e = p.entrada_blog(slug)
    if not e:
        raise HTTPException(status_code=404, detail="Artículo no encontrado.")
    return e


@router.post("/contacto", status_code=201, summary="Enviar mensaje de contacto")
def contacto(datos: ContactoIn, p: Plataforma = Depends(get_plataforma)):
    p.guardar_contacto(datos.model_dump())
    return {"mensaje": "Gracias. Te responderemos en 48 horas."}


@router.get("/impacto", summary="Ingreso que queda en la comunidad frente a una agencia")
def impacto(p: Plataforma = Depends(get_plataforma)):
    return p.impacto_global()


@router.get("/pobladores", summary="Pobladores registrados (datos públicos)")
def pobladores(p: Plataforma = Depends(get_plataforma)):
    return [{"id": u["id"], "nombre": u["nombre"], "localidad": u["localidad"], "bio": u.get("bio", "")}
            for u in p.pobladores()]


@router.get("/ranking", summary="Ranking de pobladores por reputación")
def ranking(p: Plataforma = Depends(get_plataforma)):
    return [r.__dict__ for r in p.ranking()]
