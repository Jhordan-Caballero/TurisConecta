"""Análisis de demanda y reportes con pandas (opcional de la rúbrica)."""

import io

import pandas as pd

MINIMO_RESERVAS_TEMPORADA = 3  # evita marcar meses con datos muy escasos

COLUMNAS = ["id", "inicio", "fin", "localidad", "categoria", "personas", "precio_total",
            "estado", "poblador_nombre", "turista_nombre", "servicio_titulo"]


def _df(reservas: list[dict]) -> pd.DataFrame:
    if not reservas:
        return pd.DataFrame(columns=COLUMNAS + ["mes"])
    df = pd.DataFrame(reservas)
    for c in COLUMNAS:
        if c not in df.columns:
            df[c] = None
    df["mes"] = pd.to_datetime(df["inicio"]).dt.month
    return df


def demanda_mensual(reservas: list[dict]) -> dict:
    """Cuenta reservas e ingreso por mes y localidad. Marca temporada alta cuando un mes
    supera 1.2 veces el promedio mensual y tiene al menos MINIMO_RESERVAS_TEMPORADA reservas."""
    df = _df(reservas)
    df = df[df["estado"].isin(["pendiente", "confirmada", "completada"])]
    if df.empty:
        return {"meses": [], "reservas": [], "ingreso": [], "temporada_alta": [], "por_localidad": {}}
    serie = df.groupby("mes").agg(reservas=("id", "count"), ingreso=("precio_total", "sum"))
    serie = serie.reindex(range(1, 13), fill_value=0)
    promedio = serie["reservas"].mean()
    alta = serie.index[(serie["reservas"] > 1.2 * promedio)
                       & (serie["reservas"] >= MINIMO_RESERVAS_TEMPORADA)].tolist() if promedio else []
    por_loc = (df.pivot_table(index="mes", columns="localidad", values="id", aggfunc="count",
                              fill_value=0).reindex(range(1, 13), fill_value=0))
    return {
        "meses": [int(m) for m in serie.index],
        "reservas": [int(v) for v in serie["reservas"]],
        "ingreso": [round(float(v), 2) for v in serie["ingreso"]],
        "temporada_alta": [int(m) for m in alta],
        "por_localidad": {loc: [int(v) for v in por_loc[loc]] for loc in por_loc.columns},
    }


def exportar_csv(reservas: list[dict]) -> bytes:
    """Hoja de cálculo (CSV) con las reservas, lista para abrir en Excel."""
    df = _df(reservas)[COLUMNAS]
    return df.to_csv(index=False).encode("utf-8-sig")


def exportar_excel(reservas: list[dict]) -> bytes:
    """Libro de Excel con dos hojas: detalle de reservas y resumen mensual."""
    df = _df(reservas)[COLUMNAS]
    resumen = (df[df["estado"].isin(["confirmada", "completada"])]
               .assign(mes=lambda d: d["inicio"].str[:7])
               .groupby("mes").agg(reservas=("id", "count"), ingreso=("precio_total", "sum"))
               .reset_index())
    buf = io.BytesIO()
    with pd.ExcelWriter(buf, engine="openpyxl") as escritor:
        df.to_excel(escritor, sheet_name="Reservas", index=False)
        resumen.to_excel(escritor, sheet_name="Resumen mensual", index=False)
    return buf.getvalue()
