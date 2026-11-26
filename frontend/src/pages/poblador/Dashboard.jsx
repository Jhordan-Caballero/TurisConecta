import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SidebarPoblador from '../../components/SidebarPoblador';
import { useAuth } from '../../context/AuthContext';
import { api, mensajeError } from '../../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [servicios, setServicios] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    Promise.all([api.get('/servicios/mios'), api.get('/reservas')])
      .then(([resSrv, resRsv]) => {
        if (!activo) return;
        setServicios(Array.isArray(resSrv.data) ? resSrv.data : []);
        setReservas(Array.isArray(resRsv.data) ? resRsv.data : []);
      })
      .catch((err) => {
        if (!activo) return;
        setError(mensajeError(err));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const metricas = useMemo(() => {
    const activos = servicios.filter((s) => s.activo !== false).length;
    const confirmadas = reservas.filter((r) => r.estado === 'confirmada');
    const ingresos = confirmadas.reduce((acc, r) => acc + Number(r.precio_final || 0), 0);
    const capacidadTotal = servicios.reduce((acc, s) => acc + Number(s.capacidad || 0), 0);
    const personasReservadas = confirmadas.reduce((acc, r) => acc + Number(r.personas || 0), 0);
    const ocupacion =
      capacidadTotal > 0 ? Math.min(100, Math.round((personasReservadas / capacidadTotal) * 100)) : 0;

    return [
      { icon: '📋', valor: String(activos), label: 'Servicios activos', bg: 'bg-emerald-50 text-emerald-700' },
      { icon: '🗓️', valor: String(confirmadas.length), label: 'Reservas confirmadas', bg: 'bg-blue-50 text-blue-700' },
      { icon: '🪙', valor: `S/ ${ingresos.toFixed(2)}`, label: 'Ingresos confirmados', bg: 'bg-amber-50 text-amber-700' },
      { icon: '📊', valor: `${ocupacion}%`, label: 'Ocupación sobre cupos', bg: 'bg-purple-50 text-purple-700' },
    ];
  }, [servicios, reservas]);

  const nombreUsuario = user?.nombre || 'Poblador';
  const localidadUsuario = user?.localidad || servicios[0]?.localidad || 'Arequipa';
  const iniciales = nombreUsuario
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      <SidebarPoblador />

      <main className="flex-1 p-6 lg:p-8">
        <div className="flex items-center justify-between pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-xl font-bold text-slate-900">¡Hola, {nombreUsuario}!</h1>
            <p className="text-xs text-slate-500">
              Resumen en tiempo real de tu actividad en {localidadUsuario}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-slate-800">{nombreUsuario}</div>
              <div className="text-[10px] text-emerald-700 font-semibold capitalize">
                {user?.rol || 'Poblador'}
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-200 border-2 border-emerald-600 flex items-center justify-center font-bold text-emerald-900 text-xs">
              {iniciales || 'P'}
            </div>
          </div>
        </div>

        {error && (
          <p className="mt-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6">
          {metricas.map((m) => (
            <div
              key={m.label}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${m.bg}`}>
                {m.icon}
              </div>
              <div>
                <div className="text-xl font-extrabold text-slate-900">
                  {cargando ? '…' : m.valor}
                </div>
                <div className="text-[11px] text-slate-500">{m.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-sm text-slate-800">Últimas reservas registradas</h2>
            <Link
              to="/poblador/reservas"
              className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold"
            >
              Ver todas las reservas →
            </Link>
          </div>
          {cargando ? (
            <p className="p-5 text-xs text-slate-500">Cargando reservas…</p>
          ) : reservas.length === 0 ? (
            <p className="p-5 text-xs text-slate-500">
              Aún no tienes reservas registradas en la base de datos.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Turista</th>
                    <th className="px-5 py-3 font-semibold">Servicio Asignado</th>
                    <th className="px-5 py-3 font-semibold">Fecha inicio</th>
                    <th className="px-5 py-3 font-semibold">Monto</th>
                    <th className="px-5 py-3 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reservas.slice(0, 5).map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {r.turista_nombre || 'Turista'}
                      </td>
                      <td className="px-5 py-3 text-slate-600">{r.servicio_titulo}</td>
                      <td className="px-5 py-3 text-slate-500">{r.fecha_inicio}</td>
                      <td className="px-5 py-3 font-bold text-slate-900">
                        S/ {Number(r.precio_final || 0).toFixed(2)}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                            r.estado === 'confirmada'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {r.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}