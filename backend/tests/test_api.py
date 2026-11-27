"""Pruebas HTTP con FastAPI TestClient y almacén en memoria (requiere requirements-dev.txt)."""

from datetime import date, timedelta

import pytest

pytest.importorskip("fastapi")
from fastapi.testclient import TestClient  # noqa: E402

from app.almacen import MemoriaAlmacen  # noqa: E402
from app.main import crear_app  # noqa: E402

FUTURO = (date.today() + timedelta(days=90)).isoformat()
FUTURO_FIN = (date.today() + timedelta(days=92)).isoformat()


@pytest.fixture
def cliente():
    app = crear_app(almacen=MemoriaAlmacen())
    with TestClient(app) as c:
        yield c


def _token(cliente, email, clave="demo1234"):
    r = cliente.post("/api/auth/login", json={"email": email, "clave": clave})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


def test_salud_y_catalogo(cliente):
    assert cliente.get("/api/salud").json() == {"estado": "ok"}
    assert len(cliente.get("/api/localidades").json()) == 6
    assert len(cliente.get("/api/servicios?localidad=Chivay").json()) >= 3


def test_servicio_inexistente_404(cliente):
    assert cliente.get("/api/servicios/no-existe").status_code == 404


def test_registro_valida_y_protege_correo_duplicado(cliente):
    r = cliente.post("/api/auth/registro", json={"nombre": "Ana Ruiz", "email": "ana@ej.pe",
                                                 "clave": "clave-segura", "rol": "turista"})
    assert r.status_code == 201 and "token" in r.json()
    dup = cliente.post("/api/auth/registro", json={"nombre": "Ana Dos", "email": "ana@ej.pe",
                                                   "clave": "clave-segura", "rol": "turista"})
    assert dup.status_code == 400
    corta = cliente.post("/api/auth/registro", json={"nombre": "Ana", "email": "b@ej.pe",
                                                     "clave": "corta", "rol": "turista"})
    assert corta.status_code == 422


def test_login_incorrecto(cliente):
    r = cliente.post("/api/auth/login", json={"email": "turista@demo.pe", "clave": "mala-clave"})
    assert r.status_code == 401


def test_sin_token_no_hay_acceso(cliente):
    assert cliente.get("/api/itinerarios").status_code == 401


def test_poblador_no_puede_usar_rutas_de_turista(cliente):
    h = _token(cliente, "juana@demo.pe")
    assert cliente.get("/api/itinerarios", headers=h).status_code == 403


def test_plan_reserva_y_valoracion(cliente):
    h = _token(cliente, "turista@demo.pe")
    plan = cliente.post("/api/itinerarios", headers=h, json={
        "presupuesto": 500, "dias": 3, "personas": 2, "intereses": ["Aventura", "Comida"], "ritmo": "intenso"})
    assert plan.status_code == 201 and plan.json()["total"] <= 500
    sid = cliente.get("/api/servicios?localidad=Chivay").json()[0]["id"]
    cot = cliente.post("/api/reservas/cotizar", headers=h, json={
        "servicio_id": sid, "inicio": FUTURO, "fin": FUTURO_FIN, "personas": 2})
    assert cot.status_code == 200 and cot.json()["precio"]["total"] > 0
    r = cliente.post("/api/reservas", headers=h, json={
        "servicio_id": sid, "inicio": FUTURO, "fin": FUTURO_FIN, "personas": 2})
    assert r.status_code == 201 and r.json()["estado"] == "pendiente"
    # Sin capacidad: 999 personas no caben
    grande = cliente.post("/api/reservas/cotizar", headers=h, json={
        "servicio_id": sid, "inicio": FUTURO, "fin": FUTURO_FIN, "personas": 20})
    assert grande.status_code == 409
    # Fechas invertidas: validación de esquema
    mal = cliente.post("/api/reservas/cotizar", headers=h, json={
        "servicio_id": sid, "inicio": FUTURO_FIN, "fin": FUTURO, "personas": 1})
    assert mal.status_code == 422


def test_poblador_publica_y_gestiona(cliente):
    h = _token(cliente, "rosa@demo.pe")
    nuevo = cliente.post("/api/poblador/servicios", headers=h, json={
        "titulo": "Taller de cocina andina", "categoria": "Gastronomía", "precio": 35,
        "capacidad": 6, "intereses": ["Comida"]})
    assert nuevo.status_code == 201
    pausa = cliente.patch(f"/api/poblador/servicios/{nuevo.json()['id']}", headers=h, json={"activo": False})
    assert pausa.status_code == 200 and pausa.json()["activo"] is False


def test_poblador_edita_su_servicio_con_imagen(cliente):
    h = _token(cliente, "rosa@demo.pe")
    nuevo = cliente.post("/api/poblador/servicios", headers=h, json={
        "titulo": "Taller de cocina andina", "categoria": "Gastronomía", "precio": 35,
        "capacidad": 6, "intereses": ["Comida"]}).json()
    datos = {"titulo": "Taller de cocina andina con rocoto", "categoria": "Gastronomía", "precio": 40,
             "capacidad": 8, "intereses": ["Comida", "Cultura"], "descripcion": "Con producto local.",
             "imagen": "https://ejemplo.pe/foto.jpg"}
    ok = cliente.put(f"/api/poblador/servicios/{nuevo['id']}", headers=h, json=datos)
    assert ok.status_code == 200
    assert ok.json()["precio"] == 40 and ok.json()["imagen"] == "https://ejemplo.pe/foto.jpg"
    # una imagen que no es un enlace http(s) se rechaza
    mala = cliente.put(f"/api/poblador/servicios/{nuevo['id']}", headers=h, json={**datos, "imagen": "javascript:x"})
    assert mala.status_code == 422
    # otro poblador no puede editarlo
    otro = _token(cliente, "juana@demo.pe")
    assert cliente.put(f"/api/poblador/servicios/{nuevo['id']}", headers=otro, json=datos).status_code == 403


def test_exportaciones_para_poblador(cliente):
    h = _token(cliente, "juana@demo.pe")
    csv = cliente.get("/api/poblador/ingresos.csv", headers=h)
    assert csv.status_code == 200 and "precio_total" in csv.text
    xlsx = cliente.get("/api/poblador/ingresos.xlsx", headers=h)
    assert xlsx.status_code == 200


def test_contacto_valida_mensaje(cliente):
    assert cliente.post("/api/contacto", json={"nombre": "Ana", "email": "a@b.pe", "mensaje": "corto"}).status_code == 422
    assert cliente.post("/api/contacto", json={"nombre": "Ana", "email": "a@b.pe",
                                               "mensaje": "Me encantó la plataforma."}).status_code == 201
