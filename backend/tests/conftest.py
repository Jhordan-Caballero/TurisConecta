import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.almacen import MemoriaAlmacen  # noqa: E402
from app.seed import cargar_demo  # noqa: E402
from app.services.plataforma import Plataforma  # noqa: E402


def hash_de_prueba(clave: str) -> str:
    """Hash rápido para pruebas. En producción se usa bcrypt (app/seguridad.py)."""
    return "hash:" + clave


@pytest.fixture
def plataforma():
    p = Plataforma(MemoriaAlmacen())
    cargar_demo(p, hash_fn=hash_de_prueba)
    return p
