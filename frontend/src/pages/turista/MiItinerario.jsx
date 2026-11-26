import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import NavbarTurista from '../../components/NavbarTurista';

const IMAGEN_POR_CATEGORIA = {
  Hospedaje:
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=300&q=80',
  Guiado:
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=300&q=80',
  Gastronomía:
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=300&q=80',
  Artesanía:
    'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=300&q=80',
};

const TIPOS_CUARTO = [
  { id: 'Simple', extraPorNoche: 0 },
  { id: 'Doble', extraPorNoche: 15 },
  { id: 'Matrimonial', extraPorNoche: 25 },
  { id: 'Ejecutivo', extraPorNoche: 40 },
];

const soles = (n) => `S/ ${Number(n || 0).toFixed(2)}`;

export default function MiItinerario() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const plan = state?.plan;

  const [selecciones, setSelecciones] = useState({});
  const [tipoCuarto, setTipoCuarto] = useState('Doble');
  const [extras, setExtras] = useState([]);

  useEffect(() => {
    if (!plan) return;
    const inicial = {};
    if (plan.alojamiento) {
      inicial.alojamiento = plan.alojamiento;
    }
    (plan.dias || []).forEach((d) => {
      const listaBloques = d.bloques?.length ? d.bloques : d.actividad ? [d.actividad] : [];
      listaBloques.forEach((b, i) => {
        if (b.incluido_en_estadia) return;
        inicial[`dia-${d.dia}-${i}`] = b;
      });
    });
    setSelecciones(inicial);
    setTipoCuarto('Doble');
    setExtras([]);
  }, [plan]);

  const presupuesto = Number(plan?.presupuesto ?? state?.presupuesto ?? 0);
  const personas = Number(state?.personas ?? 1);
  const infoCuarto = TIPOS_CUARTO.find((c) => c.id === tipoCuarto) || TIPOS_CUARTO[0];

  const itemsSeleccionados = useMemo(() => {
    if (!plan) return [];
    const baseLista = [];

    if (plan.alojamiento) {
      const alojBase = selecciones.alojamiento || plan.alojamiento;
      const noches = Math.max(1, Number(alojBase.unidades || (plan.dias?.length || 2) - 1));
      const costoAloj = Number(alojBase.costo_total || 0) + infoCuarto.extraPorNoche * noches;
      baseLista.push({
        clave: 'alojamiento',
        encabezado: `Hospedaje (${tipoCuarto})`,
        categoria: 'Hospedaje',
        fecha_inicio: plan.alojamiento.fecha_inicio,
        fecha_fin: plan.alojamiento.fecha_fin,
        item: {
          ...alojBase,
          tipo_cuarto: tipoCuarto,
          costo_total: costoAloj,
        },
      });
    }

    (plan.dias || []).forEach((d) => {
      const listaBloques = d.bloques?.length ? d.bloques : d.actividad ? [d.actividad] : [];
      listaBloques.forEach((b, i) => {
        if (b.incluido_en_estadia) return;
        const clave = `dia-${d.dia}-${i}`;
        const actual = selecciones[clave] || b;
        baseLista.push({
          clave,
          encabezado: `Día ${d.dia} (${d.fecha}) · ${actual.momento || 'Actividad'}`,
          categoria: actual.categoria,
          fecha_inicio: d.fecha,
          fecha_fin: d.fecha,
          item: actual,
        });
      });
    });

    return [...baseLista, ...extras];
  }, [plan, selecciones, extras, tipoCuarto, infoCuarto]);

  const diasVisuales = useMemo(() => {
    if (!plan) return [];
    const alojBase = plan.alojamiento ? selecciones.alojamiento || plan.alojamiento : null;
    const noches = alojBase ? Math.max(1, Number(alojBase.unidades || (plan.dias?.length || 2) - 1)) : 1;
    const costoAlojTotal = alojBase
      ? Number(alojBase.costo_total || 0) + infoCuarto.extraPorNoche * noches
      : 0;
    const precioPorNoche = alojBase ? costoAlojTotal / noches : 0;

    return (plan.dias || []).map((d) => {
      const listaBloques = d.bloques?.length ? d.bloques : d.actividad ? [d.actividad] : [];
      const tarjetas = listaBloques.map((b, i) => {
        if (b.incluido_en_estadia && alojBase) {
          return {
            clave: 'alojamiento',
            momento: 'Noche · Hospedaje',
            hora: b.hora || '08:00 PM',
            esHospedaje: true,
            precioNoche: precioPorNoche,
            item: {
              ...alojBase,
              tipo_cuarto: tipoCuarto,
              costo_total: costoAlojTotal,
            },
          };
        }
        const clave = `dia-${d.dia}-${i}`;
        const actual = selecciones[clave] || b;
        return {
          clave,
          momento: actual.momento || 'Mediodía · Atracción y recorrido',
          hora: actual.hora || '12:00 PM',
          esHospedaje: false,
          precioNoche: 0,
          item: actual,
        };
      });

      return {
        dia: d.dia,
        fecha: d.fecha,
        tarjetas,
      };
    });
  }, [plan, selecciones, tipoCuarto, infoCuarto]);

  const totalSeleccionado = useMemo(
    () => itemsSeleccionados.reduce((acc, entry) => acc + Number(entry.item?.costo_total || 0), 0),
    [itemsSeleccionados]
  );

  const restanteActual = useMemo(
    () => Number((presupuesto - totalSeleccionado).toFixed(2)),
    [presupuesto, totalSeleccionado]
  );

  if (!plan) {
    return (
      <div className="min-h-screen bg-slate-50">
        <NavbarTurista />
        <div className="max-w-xl mx-auto p-10 text-center space-y-3">
          <h1 className="text-xl font-bold text-slate-900">Aún no hay un plan para mostrar</h1>
          <p className="text-xs text-slate-500">
            Genera un itinerario desde el planificador para verlo aquí.
          </p>
          <Link
            to="/turista/planificar"
            className="inline-block bg-[#1b4332] text-white px-4 py-2.5 rounded-xl text-xs font-bold"
          >
            Planificar viaje
          </Link>
        </div>
      </div>
    );
  }

  const opcionesPorCategoria = plan.opciones_por_categoria || {};
  const fechaInicioBase = plan.fecha_inicio || new Date().toISOString().slice(0, 10);

  const cambiarOpcion = (clave, opcion, itemAnterior) => {
    const costoAnterior = Number(itemAnterior?.costo_total || 0);
    const costoNuevo = Number(opcion.costo_total || 0);
    const nuevoTotal = totalSeleccionado - costoAnterior + costoNuevo;
    if (nuevoTotal > presupuesto) {
      alert(`Esta opción supera tu presupuesto de ${soles(presupuesto)}.`);
      return;
    }
    setSelecciones((prev) => ({
      ...prev,
      [clave]: {
        ...itemAnterior,
        servicio_id: opcion.servicio_id,
        titulo: opcion.titulo,
        categoria: opcion.categoria,
        descripcion: opcion.descripcion,
        imagenUrl: opcion.imagenUrl,
        localidad: opcion.localidad,
        poblador_id: opcion.poblador_id,
        poblador_nombre: opcion.poblador_nombre,
        precio_unitario: opcion.precio_unitario,
        costo_total: opcion.costo_total,
      },
    }));
  };

  const cambiarTipoCuartoSeguro = (nuevoTipo) => {
    const nuevoInfo = TIPOS_CUARTO.find((c) => c.id === nuevoTipo) || TIPOS_CUARTO[0];
    const noches = Math.max(
      1,
      Number((plan.alojamiento?.unidades) || (plan.dias?.length || 2) - 1)
    );
    const diferencia = (nuevoInfo.extraPorNoche - infoCuarto.extraPorNoche) * noches;
    if (totalSeleccionado + diferencia > presupuesto) {
      alert(`Cambiar a habitación ${nuevoTipo} supera tu presupuesto de ${soles(presupuesto)}.`);
      return;
    }
    setTipoCuarto(nuevoTipo);
  };

  const agregarServicioExtra = (opcion) => {
    const costo = Number(opcion.costo_total || 0);
    if (totalSeleccionado + costo > presupuesto) {
      alert(`Agregar este servicio superaría tu presupuesto de ${soles(presupuesto)}.`);
      return;
    }
    setExtras((prev) => [
      ...prev,
      {
        clave: `extra-${opcion.servicio_id}-${prev.length + 1}`,
        encabezado: `Extra · ${opcion.categoria}`,
        categoria: opcion.categoria,
        fecha_inicio: fechaInicioBase,
        fecha_fin: fechaInicioBase,
        item: {
          servicio_id: opcion.servicio_id,
          titulo: opcion.titulo,
          categoria: opcion.categoria,
          imagenUrl: opcion.imagenUrl,
          localidad: opcion.localidad,
          poblador_id: opcion.poblador_id,
          poblador_nombre: opcion.poblador_nombre,
          precio_unitario: opcion.precio_unitario,
          unidades: opcion.unidades || 1,
          costo_total: costo,
          fecha_inicio: fechaInicioBase,
          fecha_fin: fechaInicioBase,
        },
      },
    ]);
  };

  const quitarExtra = (clave) => {
    setExtras((prev) => prev.filter((e) => e.clave !== clave));
  };

  const pobladoresUnicos = new Set(
    itemsSeleccionados.map((e) => e.item?.poblador_id || e.item?.poblador_nombre).filter(Boolean)
  ).size;

  const dentroDelLimite = totalSeleccionado <= presupuesto;

  return (
    <div className="min-h-screen bg-slate-50">
      <NavbarTurista />

      <div className="max-w-6xl mx-auto p-6 sm:p-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Tu Itinerario Personalizado</h1>
            <p className="text-xs text-slate-500">
              Cada día con su pack de alimentación, actividad al mediodía y hospedaje por la noche
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            🎯 Total: {soles(totalSeleccionado)} de {soles(presupuesto)}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {diasVisuales.map(({ dia, fecha, tarjetas }) => (
              <section
                key={fecha}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="bg-emerald-950 text-white px-5 py-3 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-emerald-300 font-bold">
                      Día {dia}
                    </span>
                    <h2 className="text-sm font-extrabold">{fecha}</h2>
                  </div>
                  <span className="text-[11px] text-emerald-200">
                    {tarjetas.length} {tarjetas.length === 1 ? 'actividad' : 'momentos del día'}
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  {tarjetas.map(({ clave, momento, hora, esHospedaje, precioNoche, item }, idx) => {
                    const alternativas = (opcionesPorCategoria[item.categoria] || []).filter(
                      (op) => {
                        const sinEsta = totalSeleccionado - Number(item.costo_total || 0);
                        return sinEsta + Number(op.costo_total || 0) <= presupuesto;
                      }
                    );

                    return (
                      <div
                        key={`${clave}-${idx}`}
                        className="relative pl-6 border-l-2 border-emerald-600"
                      >
                        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-emerald-800 uppercase tracking-wide">
                            {momento} · <span className="text-slate-700">{hora}</span>
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {item.localidad}
                          </span>
                        </div>

                        <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-4 items-center">
                          <img
                            src={
                              item.imagenUrl ||
                              IMAGEN_POR_CATEGORIA[item.categoria] ||
                              IMAGEN_POR_CATEGORIA.Hospedaje
                            }
                            alt={item.titulo}
                            className="w-full sm:w-28 h-20 rounded-xl object-cover shrink-0"
                          />

                          <div className="flex-1 text-xs w-full">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-bold text-slate-900">{item.titulo}</span>
                                {item.categoria === 'Gastronomía' && (
                                  <p className="text-[11px] text-slate-600 mt-0.5">
                                    Pack diario: Desayuno, Almuerzo y Cena ({soles(item.precio_unitario)} / persona)
                                  </p>
                                )}
                                {esHospedaje && (
                                  <p className="text-[11px] text-slate-600 mt-0.5">
                                    Precio por noche: <strong>{soles(precioNoche)}</strong> · Cuarto{' '}
                                    <strong>{tipoCuarto}</strong>
                                  </p>
                                )}
                              </div>

                              <span className="font-extrabold text-emerald-800 shrink-0">
                                {esHospedaje
                                  ? `${soles(precioNoche)} / noche`
                                  : soles(item.costo_total)}
                              </span>
                            </div>

                            <p className="text-slate-600 mt-1">
                              Poblador/Proveedor:{' '}
                              <strong>{item.poblador_nombre || 'Poblador local'}</strong>
                            </p>

                            {esHospedaje && (
                              <div className="mt-2.5 pt-2 border-t border-slate-200/80">
                                <span className="block text-[10px] font-bold text-slate-500 mb-1.5">
                                  Tipo de cuarto:
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {TIPOS_CUARTO.map((cuarto) => {
                                    const activo = cuarto.id === tipoCuarto;
                                    return (
                                      <button
                                        key={cuarto.id}
                                        type="button"
                                        onClick={() => cambiarTipoCuartoSeguro(cuarto.id)}
                                        className={`px-2.5 py-1 rounded-lg text-[11px] border transition cursor-pointer ${
                                          activo
                                            ? 'bg-[#1b4332] text-white border-[#1b4332] font-bold'
                                            : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
                                        }`}
                                      >
                                        {cuarto.id}
                                        {cuarto.extraPorNoche > 0
                                          ? ` (+${soles(cuarto.extraPorNoche)}/noche)`
                                          : ' (Base)'}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {!esHospedaje && alternativas.length > 1 && (
                              <div className="mt-2.5 pt-2 border-t border-slate-200/80">
                                <span className="block text-[10px] font-bold text-slate-500 mb-1.5">
                                  Otras opciones en {item.categoria} dentro de tu presupuesto:
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {alternativas.map((op) => {
                                    const activa = op.servicio_id === item.servicio_id;
                                    return (
                                      <button
                                        key={op.servicio_id}
                                        type="button"
                                        onClick={() => cambiarOpcion(clave, op, item)}
                                        className={`px-2.5 py-1 rounded-lg text-[11px] border transition cursor-pointer ${
                                          activa
                                            ? 'bg-[#1b4332] text-white border-[#1b4332] font-bold'
                                            : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
                                        }`}
                                      >
                                        {op.titulo} ({soles(op.costo_total)})
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}

            {extras.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                <h2 className="text-xs font-extrabold text-emerald-900 uppercase tracking-wide">
                  Extras agregados
                </h2>
                {extras.map(({ clave, encabezado, item }) => (
                  <div
                    key={clave}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-emerald-700 uppercase">
                        {encabezado}
                      </span>
                      <div className="font-bold text-slate-900">{item.titulo}</div>
                      <div className="text-slate-500">
                        {item.poblador_nombre} · {soles(item.costo_total)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => quitarExtra(clave)}
                      className="text-[11px] text-rose-600 hover:underline font-semibold cursor-pointer"
                    >
                      Quitar
                    </button>
                  </div>
                ))}
              </section>
            )}

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Más opciones disponibles según tu presupuesto
                </h2>
                <p className="text-xs text-slate-500">
                  Saldo restante disponible: {soles(restanteActual)}
                </p>
              </div>

              {['Gastronomía', 'Hospedaje', 'Guiado', 'Artesanía'].map((cat) => {
                const lista = opcionesPorCategoria[cat] || [];
                const accesibles = lista.filter(
                  (op) => Number(op.costo_total || 0) <= Math.max(0, restanteActual)
                );
                return (
                  <div key={cat} className="space-y-2 pt-3 border-t border-slate-100 first:border-t-0 first:pt-0">
                    <h3 className="text-xs font-extrabold text-emerald-900 uppercase tracking-wide">
                      {cat} ({accesibles.length})
                    </h3>
                    {accesibles.length === 0 ? (
                      <p className="text-[11px] text-slate-400">
                        Sin opciones adicionales dentro de tu saldo restante.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {accesibles.map((op) => (
                          <div
                            key={op.servicio_id}
                            className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between gap-2 text-xs"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-bold text-slate-900">{op.titulo}</span>
                                <span className="font-extrabold text-emerald-800 shrink-0">
                                  {soles(op.costo_total)}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600 mt-0.5">
                                {op.poblador_nombre} · {op.localidad}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => agregarServicioExtra(op)}
                              className="self-start px-3 py-1.5 rounded-lg bg-[#1b4332] hover:bg-[#2d6a4f] text-white text-[11px] font-bold transition cursor-pointer"
                            >
                              + Sumar al itinerario
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-md sticky top-20">
            <h2 className="font-bold text-base text-slate-900 pb-3 border-b border-slate-100">
              Resumen del plan
            </h2>

            <div className="space-y-3 py-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Inicio:</span>
                <span className="font-bold text-slate-800">{fechaInicioBase}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Duración:</span>
                <span className="font-bold text-slate-800">
                  {plan.dias?.length || 1} {(plan.dias?.length || 1) === 1 ? 'día' : 'días'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Personas:</span>
                <span className="font-bold text-slate-800">{personas}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Tipo de cuarto:</span>
                <span className="font-bold text-slate-800">{tipoCuarto}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Pobladores beneficiados:</span>
                <span className="font-bold text-slate-800">{pobladoresUnicos}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400">Total a pagar:</span>
                <div className="text-2xl font-black text-emerald-900">
                  {soles(totalSeleccionado)}
                </div>
                <span className="text-[11px] text-slate-400">
                  Te quedan {soles(Math.max(0, restanteActual))}
                </span>
              </div>
              {dentroDelLimite && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-1 rounded">
                  Dentro del límite
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                navigate('/turista/confirmacion', {
                  state: {
                    total: totalSeleccionado,
                    dias: `${plan.dias?.length || 1} días`,
                    personas,
                    items: itemsSeleccionados,
                    plan,
                  },
                })
              }
              className="w-full mt-5 bg-[#1b4332] hover:bg-[#2d6a4f] text-white py-3 rounded-xl font-bold text-xs shadow-md transition cursor-pointer"
            >
              Confirmar reserva
            </button>

            <div className="mt-3 text-center">
              <Link to="/turista/planificar" className="text-xs text-slate-500 hover:underline">
                ← Ajustar presupuesto o gustos
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}