import { useEffect, useMemo, useState } from 'react';
import SidebarPoblador from '../../components/SidebarPoblador';
import { api, mensajeError } from '../../services/api';

export default function MisValoraciones() {
  const [resenas, setResenas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    api
      .get('/valoraciones')
      .then(({ data }) => {
        if (!activo) return;
        setResenas(Array.isArray(data) ? data : []);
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

  const resumen = useMemo(() => {
    const total = resenas.length;
    if (total === 0) {
      return {
        promedio: '0.0',
        total: 0,
        distribucion: [5, 4, 3, 2, 1].map((est) => ({
          label: `${est} ${est === 1 ? 'estrella' : 'estrellas'}`,
          porcentaje: 0,
        })),
      };
    }
    const suma = resenas.reduce((acc, r) => acc + Number(r.puntaje || 0), 0);
    const promedio = (suma / total).toFixed(1);
    const distribucion = [5, 4, 3, 2, 1].map((est) => {
      const cant = resenas.filter((r) => Number(r.puntaje) === est).length;
      return {
        label: `${est} ${est === 1 ? 'estrella' : 'estrellas'}`,
        porcentaje: Math.round((cant / total) * 100),
      };
    });
    return { promedio, total, distribucion };
  }, [resenas]);

  const estrellasTexto = (n) => {
    const num = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
    return '★'.repeat(num) + '☆'.repeat(5 - num);
  };

  const inicialesDe = (nombre = 'T') =>
    nombre
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'T';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      <SidebarPoblador />

      <main className="flex-1 p-6 lg:p-8">
        <div className="pb-6 border-b border-slate-200">
          <h1 className="text-xl font-bold text-slate-900">Mis Valoraciones</h1>
          <p className="text-xs text-slate-500">
            Reseñas reales dejadas por turistas sobre tus servicios en la base de datos
          </p>
        </div>

        {error && (
          <p className="mt-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {cargando ? (
          <p className="mt-6 text-xs text-slate-500">Cargando valoraciones…</p>
        ) : (
          <>
            <div className="bg-white rounded-2xl border border-slate-200 p-6 my-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-4 text-center border-b md:border-b-0 md:border-r border-slate-100 pb-4 md:pb-0">
                <div className="text-5xl font-black text-slate-900 tracking-tight">
                  {resumen.promedio}
                </div>
                <div className="text-amber-400 text-lg my-1">
                  {estrellasTexto(Number(resumen.promedio))}
                </div>
                <p className="text-xs text-slate-500">
                  Basado en {resumen.total} {resumen.total === 1 ? 'reseña' : 'reseñas'}
                </p>
              </div>

              <div className="md:col-span-8 space-y-2 text-xs">
                {resumen.distribucion.map((fila) => (
                  <div key={fila.label} className="flex items-center gap-3">
                    <span className="w-20 text-slate-600 font-medium">{fila.label}</span>
                    <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-amber-400 h-full rounded-full"
                        style={{ width: `${fila.porcentaje}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-bold text-slate-700">
                      {fila.porcentaje}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                Comentarios registrados
              </h2>
              {resenas.length === 0 ? (
                <p className="text-xs text-slate-500">Aún no has recibido valoraciones.</p>
              ) : (
                resenas.map((r) => {
                  const autor = r.turista_nombre || 'Turista';
                  return (
                    <div
                      key={r.id}
                      className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-start gap-4"
                    >
                      <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 text-xs">
                        {inicialesDe(autor)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {autor} ·{' '}
                            <span className="text-emerald-800 font-semibold">
                              {r.servicio_titulo}
                            </span>
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {r.creado_en ? String(r.creado_en).slice(0, 10) : ''}
                          </span>
                        </div>
                        <div className="text-amber-400 text-xs my-0.5">
                          {estrellasTexto(r.puntaje)} ({r.puntaje}/5)
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {r.comentario || 'Sin comentario escrito.'}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}