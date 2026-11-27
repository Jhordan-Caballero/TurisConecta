"""Cuentas: registro, inicio de sesión y perfil."""

from fastapi import APIRouter, Depends, HTTPException, status

from app.deps import get_plataforma
from app.modules.errores import DatosIncompletos
from app.schemas import LoginIn, PerfilIn, RegistroIn
from app.seguridad import crear_token, hash_clave, normalizar_email, usuario_actual, verificar_clave
from app.services.plataforma import Plataforma

router = APIRouter()


def _error(exc: Exception) -> HTTPException:
    return HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.post("/registro", status_code=201, summary="Crear cuenta de turista o poblador")
def registro(datos: RegistroIn, p: Plataforma = Depends(get_plataforma)):
    try:
        u = p.registrar(datos.model_dump(), hash_clave(datos.clave))
    except DatosIncompletos as exc:
        raise _error(exc)
    return {"token": crear_token(u), "usuario": u}


@router.post("/login", summary="Iniciar sesión y recibir un token JWT")
def login(datos: LoginIn, p: Plataforma = Depends(get_plataforma)):
    u = p.usuario_por_email(normalizar_email(datos.email))
    if not u or not verificar_clave(datos.clave, u["clave_hash"]):
        raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos.")
    limpio = {k: v for k, v in u.items() if k != "clave_hash"}
    return {"token": crear_token(limpio), "usuario": limpio}


@router.get("/me", summary="Usuario de la sesión actual")
def me(usuario: dict = Depends(usuario_actual)):
    return usuario


@router.put("/perfil", summary="Actualizar datos del perfil")
def perfil(datos: PerfilIn, usuario: dict = Depends(usuario_actual),
           p: Plataforma = Depends(get_plataforma)):
    return p.perfil(usuario["id"], datos.model_dump())
