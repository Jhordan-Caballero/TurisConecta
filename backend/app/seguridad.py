"""Contraseñas (bcrypt con passlib), tokens JWT (python-jose) y control por rol."""

from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from passlib.context import CryptContext

from app import config
from app.deps import get_plataforma
from app.services.plataforma import Plataforma

_pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
_bearer = HTTPBearer(auto_error=False)


def normalizar_email(email: str) -> str:
    return email.strip().lower()


def hash_clave(clave: str) -> str:
    return _pwd.hash(clave)


def verificar_clave(clave: str, guardado: str) -> bool:
    return _pwd.verify(clave, guardado)


def crear_token(usuario: dict) -> str:
    vence = datetime.now(timezone.utc) + timedelta(minutes=config.TOKEN_MINUTOS)
    return jwt.encode({"sub": usuario["id"], "rol": usuario["rol"], "exp": vence},
                      config.JWT_SECRET, algorithm=config.JWT_ALG)


def usuario_actual(creds: HTTPAuthorizationCredentials | None = Depends(_bearer),
                   plataforma: Plataforma = Depends(get_plataforma)) -> dict:
    no_autorizado = HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                                  detail="Inicia sesión para continuar.",
                                  headers={"WWW-Authenticate": "Bearer"})
    if creds is None:
        raise no_autorizado
    try:
        payload = jwt.decode(creds.credentials, config.JWT_SECRET, algorithms=[config.JWT_ALG])
    except JWTError as exc:
        raise no_autorizado from exc
    u = plataforma.usuario(payload["sub"])
    if not u:
        raise no_autorizado
    return {k: v for k, v in u.items() if k != "clave_hash"}


def requiere_rol(rol: str):
    """Dependencia: exige un token válido de ese rol (turista o poblador)."""
    def verificar(usuario: dict = Depends(usuario_actual)) -> dict:
        if usuario["rol"] != rol:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,
                                detail=f"Esta acción es solo para {rol}s.")
        return usuario
    return verificar
