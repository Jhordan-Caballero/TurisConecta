import { useEffect, useState } from 'react';
import NavbarTurista from '../../components/NavbarTurista';
import { api, mensajeError } from '../../services/api';

const ETIQUETAS = {
  1: '1 de 5 estrellas - Puede mejorar',
  2: '2 de 5 estrellas - Regular',
  3: '3 de 5 estrellas - Bueno',
  4: '4 de 5 estrellas - ¡Muy bueno!',
  5: '5 de 5 estrellas - ¡Excelente!',
};

export default function ValorarExperiencia() {
  const [reservas, setReservas] = useState([]);
  const [servicioSeleccionadoId, setServicioSeleccionadoId] = useState('');
  const [resenasAnteriores, setResenasAnteriores] = useState([]);
  const [cargandoResenas, setCargandoResenas] = useState(false);

  const [estrellas, setEstrellas] = useState(5);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensajeOk, setMensajeOk] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    api
      .get('/reservas')
      .then(({ data }) => {
        if (!activo) return;
        const lista = Array.isArray(data) ? data : [];
        setReservas(lista);
        if (lista.length > 0) {
          setServicioSeleccionadoId(String(lista[0].servicio_id));
        }
      })
      .catch((err) => {
        if (!activo) return;
        setError(mensajeError(err));
      });
    return () => {
      activo = false;
    };
  }, []);

  const cargarResenasServicio = async (servicioId) => {
    if (!servicioId) {
      setResenasAnteriores([]);
      return;
    }
    setCargandoResenas(true);
    try {
      const { data } = await api.get(`/valoraciones/servicio/${servicioId}`);
      setResenasAnteriores(Array.isArray(data) ? data : []);
    } catch {
      setResenasAnteriores([]);
    } finally {
      setCargandoResenas(false);
    }
  };

  useEffect(() => {
    cargarResenasServicio(servicioSeleccionadoId);
  }, [servicioSeleccionadoId]);

  // Agrupa una reserva por servicio para valorar individualmente cada servicio
  const serviciosReservados = reservas.filter(
    (r, idx, arr) => arr.findIndex((x) => String(x.servicio_id) === String(r.servicio_id)) === idx
  );

  const reservaActiva =
    reservas.find((r) => String(r.servicio_id) === String(servicioSeleccionadoId)) || null;

  const handleEnviar = async (e) => {
    e.preventDefault();
    setError('');
    setMensajeOk('');

    if (!reservaActiva) {
      setError('Selecciona un servicio reservado para calificar.');
      return;
    }

    setEnviando(true);
    try {
      await api.post('/valoraciones', {
        reserva_id: reservaActiva.id,
        puntaje: Number(estrellas),
        comentario: comentario.trim(),
      });
      setComentario('');
      setMensajeOk(`Valoración guardada para "${reservaActiva.servicio_titulo}".`);
      await cargarResenasServicio(reservaActiva.servicio_id);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <NavbarTurista />

      <div className="max-w-5xl mx-auto p-6 sm:p-8 space-y-6">
        <div className="bg-white rounded-3xl shadow-md border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
            <div className="max-w-md mx-auto w-full">
              <div className="text-center mb-5">
                <span className="text-3xl">⭐</span>
                <h1 className="text-2xl font-bold text-slate-900 mt-2">
                  Califica cada servicio por separado
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Elige el servicio que deseas puntuar y consulta las reseñas anteriores de ese
                  servicio.
                </p>
              </div>

              {serviciosReservados.length > 0 ? (
                <div className="mb-4">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Servicio a puntuar
                  </label>
                  <select
                    value={servicioSeleccionadoId}
                    onChange={(e) => {
                      setServicioSeleccionadoId(e.target.value);
                      setMensajeOk('');
                      setError('');
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium"
                  >
                    {serviciosReservados.map((srv) => (
                      <option key={srv.servicio_id} value={srv.servicio_id}>
                        {srv.servicio_titulo} — {srv.poblador_nombre || 'Poblador'} ({srv.categoria})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4 text-center">
                  Aún no tienes reservas registradas para puntuar.
                </p>
              )}

              <div className="flex items-center justify-center gap-2 my-4">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setEstrellas(num)}
                    className={`text-3xl transition cursor-pointer ${
                      num <= estrellas ? 'text-amber-400 scale-105' : 'text-slate-300'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <p className="text-center text-xs font-bold text-emerald-800 mb-4">
                {ETIQUETAS[estrellas]}
              </p>

              {error && (
                <p className="mb-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
              {mensajeOk && (
                <p className="mb-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 font-semibold">
                  {mensajeOk}
                </p>
              )}

              <form onSubmit={handleEnviar} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Comentario sobre este servicio
                  </label>
                  <textarea
                    rows="3"
                    value={comentario}
                    onChange={(e) => setComentario(e.target.value)}
                    placeholder="¿Cómo estuvo este servicio en particular y la atención del poblador?..."
                    className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600 focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={enviando || !reservaActiva}
                  className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] disabled:opacity-60 text-white py-3 rounded-xl font-bold text-xs shadow-md transition cursor-pointer"
                >
                  {enviando ? 'Enviando…' : 'Enviar valoración de este servicio'}
                </button>
              </form>
            </div>
          </div>

          <div
            className="hidden md:flex md:col-span-5 bg-emerald-950 p-8 flex-col justify-between text-white"
            style={{
              background:
                "linear-gradient(135deg, rgba(27,67,50,0.9), rgba(15,23,42,0.9)), url('https://images.unsplash.com/photo-1589556264800-08ae9e129a8c?auto=format&fit=crop&w=800&q=80') center/cover",
            }}
          >
            <div>
              <span className="text-xs text-amber-300 font-bold uppercase tracking-wider">
                Reputación Comunitaria
              </span>
              <h2 className="text-xl font-extrabold mt-1">Valoraciones por servicio</h2>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed my-auto">
              Cada servicio recibe su propia puntuación y reseña para reflejar con precisión la
              calidad de cada anfitrión, guía o artesano.
            </p>
            <div className="text-[11px] text-slate-300">TurisConecta Arequipa</div>
          </div>
        </div>

        {/* Reseñas anteriores del servicio seleccionado */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">
            Reseñas anteriores del servicio
            {reservaActiva ? ` · ${reservaActiva.servicio_titulo}` : ''}
          </h2>

          {cargandoResenas ? (
            <p className="text-xs text-slate-500">Cargando reseñas anteriores…</p>
          ) : resenasAnteriores.length === 0 ? (
            <p className="text-xs text-slate-500">
              Aún no hay reseñas anteriores registradas para este servicio.
            </p>
          ) : (
            <div className="space-y-2.5">
              {resenasAnteriores.map((res) => (
                <div
                  key={res.id}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      {res.turista_nombre || 'Turista'} ·{' '}
                      <span className="text-amber-500">{'★'.repeat(Number(res.puntaje || 0))}</span>{' '}
                      ({res.puntaje}/5)
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {res.creado_en ? String(res.creado_en).slice(0, 10) : ''}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-1">
                    {res.comentario || 'Sin comentario escrito.'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}