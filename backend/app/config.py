"""Configuración por variables de entorno (se definen en docker-compose.yml)."""

import os

MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
MONGO_DB = os.environ.get("MONGO_DB", "turisconecta")
JWT_SECRET = os.environ.get("JWT_SECRET", "cambia-este-secreto-en-produccion")
JWT_ALG = "HS256"
TOKEN_MINUTOS = int(os.environ.get("TOKEN_MINUTOS", "720"))
CORS_ORIGINS = [o for o in os.environ.get("CORS_ORIGINS", "http://localhost:5173,http://localhost:8080").split(",") if o]
# Comisión que cobraría una agencia tradicional (referencia del indicador de impacto).
COMISION_AGENCIA = float(os.environ.get("COMISION_AGENCIA", "0.30"))
# Recargo de temporada alta (junio a agosto y diciembre) sobre el precio base.
RECARGO_TEMPORADA_ALTA = 0.15
MESES_ALTA = {6, 7, 8, 12}
