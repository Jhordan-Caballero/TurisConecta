"""Punto de entrada de la API: FastAPI + MongoDB.

Ejecutar en local:  uvicorn app.main:app --reload --port 8000
Documentación interactiva (Swagger): http://localhost:8000/docs
"""

import time
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import config
from app.almacen import MemoriaAlmacen, MongoAlmacen
from app.routers import poblador, publico, turista
from app.routers import auth as rutas_auth
from app.seed import cargar_demo
from app.services.plataforma import Plataforma

DESCRIPCION = """
API del turismo comunitario en Arequipa. Conecta turistas con pobladores,
arma itinerarios según presupuesto y reparte las reservas de forma equitativa.
"""


def _conectar_mongo():
    from pymongo import MongoClient

    cliente = MongoClient(config.MONGO_URL, serverSelectionTimeoutMS=3000)
    for intento in range(15):  # Mongo puede tardar unos segundos en levantar en Docker
        try:
            cliente.admin.command("ping")
            break
        except Exception:
            if intento == 14:
                raise
            time.sleep(2)
    almacen = MongoAlmacen(cliente[config.MONGO_DB])
    almacen.preparar_indices()
    return almacen


def crear_app(almacen=None) -> FastAPI:
    """`almacen`: MemoriaAlmacen para pruebas; si es None se usa MongoDB."""

    @asynccontextmanager
    async def ciclo_de_vida(app: FastAPI):
        if app.state.almacen is None:
            app.state.almacen = _conectar_mongo()
        app.state.plataforma = Plataforma(app.state.almacen)
        cargar_demo(app.state.plataforma)
        yield

    app = FastAPI(title="TurisConecta API", version="3.0.0", description=DESCRIPCION,
                  lifespan=ciclo_de_vida)
    app.state.almacen = almacen
    app.add_middleware(CORSMiddleware, allow_origins=config.CORS_ORIGINS,
                       allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
    app.include_router(rutas_auth.router, prefix="/api/auth", tags=["Cuentas"])
    app.include_router(publico.router, prefix="/api", tags=["Público"])
    app.include_router(turista.router, prefix="/api", tags=["Turista"])
    app.include_router(poblador.router, prefix="/api/poblador", tags=["Poblador"])

    @app.get("/api/salud", tags=["Sistema"])
    def salud():
        return {"estado": "ok"}

    return app


app = crear_app()
