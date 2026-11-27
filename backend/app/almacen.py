"""Acceso a datos. Dos implementaciones con la misma interfaz:

- MongoAlmacen: MongoDB real (pymongo). Es la que usa la API en Docker.
- MemoriaAlmacen: listas en memoria, para las pruebas sin base de datos.

Las consultas usan solo filtros de igualdad ({"campo": valor}); la lógica
más compleja vive en services/plataforma.py.
"""

from collections import defaultdict
from uuid import uuid4


def _coincide(doc: dict, filtro: dict | None) -> bool:
    return all(doc.get(k) == v for k, v in (filtro or {}).items())


class MemoriaAlmacen:
    def __init__(self):
        self._datos: dict[str, list[dict]] = defaultdict(list)

    def insertar(self, coleccion: str, doc: dict) -> str:
        copia = dict(doc)
        copia.setdefault("id", uuid4().hex)
        self._datos[coleccion].append(copia)
        return copia["id"]

    def buscar(self, coleccion: str, filtro: dict | None = None) -> list[dict]:
        return [dict(d) for d in self._datos[coleccion] if _coincide(d, filtro)]

    def uno(self, coleccion: str, filtro: dict | None = None) -> dict | None:
        res = self.buscar(coleccion, filtro)
        return res[0] if res else None

    def actualizar(self, coleccion: str, filtro: dict, cambios: dict) -> None:
        for d in self._datos[coleccion]:
            if _coincide(d, filtro):
                d.update(cambios)

    def contar(self, coleccion: str) -> int:
        return len(self._datos[coleccion])


class MongoAlmacen:
    def __init__(self, base):
        self.base = base

    def preparar_indices(self) -> None:
        """Índices únicos que garantizan la integridad de los datos en MongoDB."""
        self.base["usuarios"].create_index("email", unique=True)
        self.base["localidades"].create_index("nombre", unique=True)
        self.base["valoraciones"].create_index("reserva_id", unique=True)
        self.base["blog"].create_index("slug", unique=True)
        self.base["servicios"].create_index([("localidad", 1), ("categoria", 1)])
        self.base["reservas"].create_index([("servicio_id", 1), ("estado", 1)])

    def insertar(self, coleccion: str, doc: dict) -> str:
        copia = dict(doc)
        copia.setdefault("id", uuid4().hex)
        copia["_id"] = copia["id"]
        self.base[coleccion].insert_one(copia)
        return copia["id"]

    def buscar(self, coleccion: str, filtro: dict | None = None) -> list[dict]:
        return list(self.base[coleccion].find(filtro or {}, {"_id": 0}))

    def uno(self, coleccion: str, filtro: dict | None = None) -> dict | None:
        return self.base[coleccion].find_one(filtro or {}, {"_id": 0})

    def actualizar(self, coleccion: str, filtro: dict, cambios: dict) -> None:
        self.base[coleccion].update_many(filtro, {"$set": cambios})

    def contar(self, coleccion: str) -> int:
        return self.base[coleccion].count_documents({})
