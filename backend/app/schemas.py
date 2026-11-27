"""Esquemas Pydantic: validan lo que llega desde el frontend antes de tocar la lógica."""

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, field_validator

Categoria = Literal["Hospedaje", "Guiado", "Gastronomía", "Actividad", "Artesanía"]
Interes = Literal["Aventura", "Cultura", "Comida", "Naturaleza"]
Ritmo = Literal["relajado", "equilibrado", "intenso"]


class RegistroIn(BaseModel):
    nombre: str = Field(min_length=3, max_length=80)
    email: str = Field(min_length=5, max_length=120)
    clave: str = Field(min_length=8, max_length=128)
    rol: Literal["turista", "poblador"]
    localidad: str | None = Field(default=None, max_length=80)
    telefono: str = Field(default="", max_length=20)
    bio: str = Field(default="", max_length=400)

    @field_validator("email")
    @classmethod
    def email_valido(cls, v: str) -> str:
        if "@" not in v or v.startswith("@") or v.endswith("@"):
            raise ValueError("El correo no tiene un formato válido.")
        return v.strip().lower()


class LoginIn(BaseModel):
    email: str
    clave: str


class PerfilIn(BaseModel):
    nombre: str | None = Field(default=None, min_length=3, max_length=80)
    telefono: str | None = Field(default=None, max_length=20)
    bio: str | None = Field(default=None, max_length=400)
    idiomas: str | None = Field(default=None, max_length=120)


class ServicioIn(BaseModel):
    titulo: str = Field(min_length=5, max_length=120)
    categoria: Categoria
    precio: float = Field(gt=0, le=10000)
    capacidad: int = Field(ge=1, le=100)
    descripcion: str = Field(default="", max_length=800)
    intereses: list[Interes] = Field(default_factory=list)
    imagen: str = Field(default="", max_length=500)

    @field_validator("imagen")
    @classmethod
    def imagen_valida(cls, v: str) -> str:
        """La imagen es opcional; si viene, debe ser un enlace http(s) de internet."""
        v = v.strip()
        if v and not (v.startswith("https://") or v.startswith("http://")):
            raise ValueError("La imagen debe ser un enlace que empiece con http:// o https://")
        return v


class ServicioEstadoIn(BaseModel):
    activo: bool


class CotizarIn(BaseModel):
    servicio_id: str
    inicio: date
    fin: date
    personas: int = Field(ge=1, le=20)

    @field_validator("fin")
    @classmethod
    def fin_despues_de_inicio(cls, fin: date, info):
        inicio = info.data.get("inicio")
        if inicio and fin <= inicio:
            raise ValueError("La salida debe ser posterior a la entrada.")
        return fin


class ItinerarioIn(BaseModel):
    presupuesto: float = Field(gt=0, le=100000)
    dias: int = Field(ge=1, le=15)
    personas: int = Field(default=1, ge=1, le=20)
    intereses: list[Interes] = Field(min_length=1)
    ritmo: Ritmo = "equilibrado"
    localidad: str | None = None


class ValoracionIn(BaseModel):
    puntaje: int = Field(ge=1, le=5)
    comentario: str = Field(default="", max_length=500)


class EstadoReservaIn(BaseModel):
    estado: Literal["confirmada", "cancelada", "completada"]


class ContactoIn(BaseModel):
    nombre: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=5, max_length=120)
    asunto: str = Field(default="Consulta general", max_length=80)
    mensaje: str = Field(min_length=10, max_length=2000)
