import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import NavbarTurista from '../../components/NavbarTurista';
import { api, mensajeError } from '../../services/api';

export default function ConfirmacionReserva() {
  const { state } = useLocation();
  const items = state?.items || [];
  const personas = Number(state?.personas || 1);

  const [reservasCreadas, setReservasCreadas] = useState([]);
  const [erroresReserva, setErroresReserva] = useState([]);
  const [procesando, setProcesando] = useState(items.length > 0);

  useEffect(() => {
    if (!items.length) {
      setProcesando(false);
      return;
    }

    let activo = true;
    setProcesando(true);

    const ejecutar = async () => {
      const creadas = [];
      const fallos = [];

      for (const entry of items) {
        const item = entry.item;
        if (!item?.servicio_id) continue;

        const fechaInicio = item.fecha_inicio || entry.fecha_inicio;
        const fechaFin = item.fecha_fin || entry.fecha_fin || fechaInicio;

        try {
          const { data } = await api.post('/reservas', {
            servicio_id: item.servicio_id,
            fecha_inicio: fechaInicio,
            fecha_fin: fechaFin,
            personas,
          });
          creadas.push(data);
        } catch (err) {
          fallos.push(`${item.titulo}: ${mensajeError(err)}`);
        }
      }

      if (!activo) return;
      setReservasCreadas(creadas);
      setErroresReserva(fallos);
      setProcesando(false);
    };

    ejecutar();
    return () => {
      activo = false;
    };
  }, [items, personas]);

  const totalConfirmado = reservasCreadas.reduce(
    (acc, r) => acc + Number(r.precio_final || 0),
    0
  );
  const totalMostrar = reservasCreadas.length > 0 ? totalConfirmado : Number(state?.total || 0);
  const dias = state?.dias || '';

  return (
    <div className="min-h-screen bg-slate-50">
      <NavbarTurista />

      <div className="p-8 sm:p-14 flex flex-col items-center justify-center text-center">
        {procesando ? (
          <p className="text-xs text-slate-600">Registrando tus reservas en la base de datos…</p>
        ) : (
          <>
            <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-3xl font-black mb-4 ring-8 ring-emerald-50">
              {reservasCreadas.length > 0 ? '✓' : '!'}
            </div>

            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {reservasCreadas.length > 0
                ? '¡Reservas registradas!'
                : 'No se pudieron registrar reservas'}
            </h1>
            <p className="text-xs text-slate-500 max-w-md mt-2 leading-relaxed">
              {reservasCreadas.length > 0
                ? `Se guardaron ${reservasCreadas.length} ${
                    reservasCreadas.length === 1 ? 'reserva' : 'reservas'
                  } en la base de datos.`
                : 'Genera o confirma un itinerario desde la base de datos para crear reservas.'}
            </p>

            {reservasCreadas.length > 0 && (
              <div className="my-6 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm max-w-md w-full text-xs text-left space-y-2">
                {reservasCreadas.map((r) => (
                  <div key={r.id} className="flex justify-between text-slate-700 border-b border-slate-100 pb-1.5">
                    <span>
                      <strong>{r.servicio_titulo}</strong> ({r.poblador_nombre || 'Poblador'})
                    </span>
                    <span className="font-bold text-emerald-800">
                      S/ {Number(r.precio_final || 0).toFixed(2)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between text-slate-900 pt-1 font-bold">
                  <span>Total registrado:</span>
                  <span>S/ {totalMostrar.toFixed(2)}</span>
                </div>
                {dias && (
                  <div className="flex justify-between text-slate-500">
                    <span>Duración:</span>
                    <span>{dias}</span>
                  </div>
                )}
              </div>
            )}

            {erroresReserva.length > 0 && (
              <div className="mb-4 max-w-md w-full text-left text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-1">
                {erroresReserva.map((msg, idx) => (
                  <p key={idx}>{msg}</p>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
              <Link
                to="/turista/planificar"
                className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white py-2.5 rounded-xl font-bold text-xs shadow-md transition text-center"
              >
                Planificar otro viaje
              </Link>
              <Link
                to="/turista/valorar"
                className="w-full border border-emerald-800 text-emerald-900 hover:bg-emerald-50 py-2.5 rounded-xl font-bold text-xs transition text-center"
              >
                ⭐ Valorar servicios
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}