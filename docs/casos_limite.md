# Casos límite y dónde se prueban

| Caso | Resultado | Prueba |
|------|-----------|--------|
| Presupuesto menor al mínimo del plan | 422 con el monto necesario | `test_itinerario.py::test_presupuesto_insuficiente_indica_minimo` |
| Grupo sin capacidad en ningún hospedaje | 422 | `test_grupo_sin_capacidad_no_tiene_hospedaje` |
| Localidad sin restaurantes | 422 | `test_localidad_sin_comida_falla` |
| Días fuera de 1–15, personas fuera de 1–20, presupuesto ≤ 0, sin intereses, interés o ritmo inválido | 422 | `test_datos_incompletos_o_invalidos` (7 casos) |
| Servicio sin cupo en esas fechas | 409 | `test_sin_capacidad_en_cotizacion`, `test_sin_capacidad_se_rechaza` (API) |
| Cancelada no ocupa cupo | El cupo vuelve a estar libre | `test_cancelada_no_ocupa_cupo` |
| Turista con reserva que se cruza con sus fechas | 409 | `test_cruce_de_fechas_del_turista` |
| Fecha pasada, salida igual o anterior a la entrada | 422 | `test_fecha_pasada_se_rechaza`, validador `CotizarIn` (API) |
| Servicio pausado | No aparece en búsqueda ni se reserva | `test_servicio_pausado_no_aparece_en_busqueda` |
| Cancelar reserva que ya empezó | 403 | `test_cancelar_reserva_pasada_no_permitido` |
| Valorar reserva no completada, valorada dos veces o con puntaje fuera de 1–5 | 422 | `test_no_se_valora_dos_veces`, `test_puntaje_fuera_de_rango` |
| Poblador que intenta gestionar reserva ajena | 403 | `test_flujo_completo` |
| Turista en ruta de poblador (y al revés) | 403 | `test_poblador_no_puede_usar_rutas_de_turista` (API) |
| Sin token | 401 | `test_sin_token_no_hay_acceso` (API) |
| Correo duplicado, contraseña corta, correo inválido | 400 o 422 | `test_registro_valida_y_protege_correo_duplicado` (API) |
| Plan de otro turista | No se muestra (404) | `test_itinerario_de_otro_turista_no_se_ve` |
| Ranking y demanda con datos de demostración | Se calculan sin error | `test_ranking_y_demanda` |
