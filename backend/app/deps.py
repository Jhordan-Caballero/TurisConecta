"""Dependencias compartidas de FastAPI."""

from fastapi import Request

from app.services.plataforma import Plataforma


def get_plataforma(request: Request) -> Plataforma:
    return request.app.state.plataforma
