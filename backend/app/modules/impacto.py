"""Indicador de impacto: cuánto del ingreso queda en la comunidad frente a una agencia."""

from app import config


def desglose(total_pagado: float, comision: float | None = None) -> dict:
    """Divide un pago entre lo que se queda en la comunidad y la comisión que cobraría una agencia.

    La comunidad recibe el total menos lo que cobraría una agencia; por eso el
    mismo pago muestra cuánto se ahorra el poblador frente a una agencia."""
    tasa = config.COMISION_AGENCIA if comision is None else comision
    en_agencia = round(total_pagado * tasa, 2)
    en_comunidad = round(total_pagado - en_agencia, 2)
    return {
        "total": round(total_pagado, 2),
        "comunidad": en_comunidad,
        "agencia": en_agencia,
        "porcentaje_comunidad": round(100 * (1 - tasa), 1),
    }


def resumen_localidad(reservas_pagadas: list[dict], comision: float | None = None) -> dict:
    """Agrupa por localidad y devuelve totales e índice de impacto.

    `reservas_pagadas`: dicts con localidad y total (solo reservas confirmadas o completadas)."""
    por_loc: dict[str, float] = {}
    for r in reservas_pagadas:
        por_loc[r["localidad"]] = por_loc.get(r["localidad"], 0) + r["total"]
    filas = []
    for loc, total in sorted(por_loc.items(), key=lambda kv: -kv[1]):
        d = desglose(total, comision)
        filas.append({"localidad": loc, **d})
    total_general = round(sum(por_loc.values()), 2)
    return {
        "filas": filas,
        "total": total_general,
        "comunidad": round(sum(f["comunidad"] for f in filas), 2),
        "agencia": round(sum(f["agencia"] for f in filas), 2),
    }
