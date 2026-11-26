import { useEffect, useState } from 'react';
import SidebarPoblador from '../../components/SidebarPoblador';
import { api, mensajeError } from '../../services/api';

export default function MisReservas() {
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('Todos');

  const cargarReservas = async () => {
    setCargando(true);
    setError('');
    try {
      const { data } = await api.get('/reservas');
      setReservas(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarReservas();
  }, []);

  const handleCancelar = async (id) => {
    if (!window.confirm('¿Deseas cancelar esta reserva?')) return;
    try {
      await api.post(`/reservas/${id}/cancelar`);
      await cargarReservas();
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  const reservasFiltradas = reservas.filter((r) => {
    const turista = (r.turista_nombre || '').toLowerCase();
    const servicio = (r.servicio_titulo || '').toLowerCase();
    const q = busqueda.toLowerCase();
    const coincideTexto = turista.includes(q) || servicio.includes(q);
    const estadoNormalizado = (r.estado || '').toLowerCase();
    const coincideEstado =
      estadoFiltro === 'Todos' || estadoNormalizado === estadoFiltro.toLowerCase();
    return coincideTexto && coincideEstado;
  });

  const badgeClase = (estado) => {
    const e = (estado || '').toLowerCase();
    if (e === 'confirmada' || e === 'confirmado') return 'bg-emerald-100 text-emerald-800';
    if (e === 'cancelada' || e === 'cancelado') return 'bg-rose-100 text-rose-700';
    return 'bg-amber-100 text-amber-800';
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      <SidebarPoblador />

      <main className="flex-1 p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Mis Reservas</h1>
            <p className="text-xs text-slate-500">
              Reservas reales registradas en la base de datos para tus servicios
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar turista o servicio..."
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <select
              value={estadoFiltro}
              onChange={(e) => setEstadoFiltro(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Confirmada">Confirmada</option>
              <option value="Cancelada">Cancelada</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="mt-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mt-6">
          {cargando ? (
            <p className="p-6 text-xs text-slate-500">Cargando reservas desde la base de datos…</p>
          ) : reservasFiltradas.length === 0 ? (
            <p className="p-6 text-xs text-slate-500">
              No hay reservas registradas todavía con este filtro.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5 font-bold">Turista</th>
                    <th className="px-5 py-3.5 font-bold">Servicio Reservado</th>
                    <th className="px-5 py-3.5 font-bold">Fechas</th>
                    <th className="px-5 py-3.5 font-bold">Personas</th>
                    <th className="px-5 py-3.5 font-bold">Precio</th>
                    <th className="px-5 py-3.5 font-bold">Estado</th>
                    <th className="px-5 py-3.5 font-bold text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reservasFiltradas.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 transition">
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {r.turista_nombre || 'Turista'}
                      </td>
                      <td className="px-5 py-4 text-slate-600">{r.servicio_titulo}</td>
                      <td className="px-5 py-4 text-slate-500">
                        {r.fecha_inicio} → {r.fecha_fin}
                      </td>
                      <td className="px-5 py-4 text-slate-600">{r.personas}</td>
                      <td className="px-5 py-4 font-bold text-slate-900">
                        S/ {Number(r.precio_final ?? 0).toFixed(2)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold capitalize ${badgeClase(
                            r.estado
                          )}`}
                        >
                          {r.estado}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {r.estado === 'confirmada' && (
                          <button
                            type="button"
                            onClick={() => handleCancelar(r.id)}
                            className="text-[11px] text-rose-600 hover:underline font-semibold cursor-pointer"
                          >
                            Cancelar
                          </button>
                        )}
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