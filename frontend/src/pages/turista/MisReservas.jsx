// Reservas del turista: cancelar futuras y valorar las completadas.
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api, mensajeError } from '../../services/api.js';
import { soles } from '../../constants.js';
import Alerta from '../../components/Alerta.jsx';

export default function MisReservas() {
  const location = useLocation();
  const [reservas, setReservas] = useState(null);
  const [aviso, setAviso] = useState({ tipo: '', texto: location.state?.aviso || '' });

  const cargar = () => api.misReservas().then(setReservas).catch(() => setReservas([]));
  useEffect(() => { cargar(); }, []);

  const cancelar = async (id) => {
    try {
      await api.cancelar(id);
      setAviso({ tipo: 'ok', texto: 'Reserva cancelada. El cupo quedó libre.' });
      cargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeError(err) });
    }
  };

  const hoy = new Date().toISOString().slice(0, 10);
  if (!reservas) return <div className="contenedor py-5">Cargando…</div>;
  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / Mis reservas</nav>
      <h1>Mis reservas</h1>
      <Alerta tipo={aviso.tipo || 'info'}>{aviso.texto}</Alerta>
      {reservas.length === 0 ? (
        <div className="panel mt-3"><p>Aún no tienes reservas.</p><Link className="btn btn-terra" to="/servicios">Explorar servicios</Link></div>
      ) : (
        <div className="tabla-wrap mt-3"><table className="tabla">
          <thead><tr><th>Servicio</th><th>Fechas</th><th>Personas</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {reservas.map((r) => (
              <tr key={r.id}>
                <td><Link to={`/servicios/${r.servicio_id}`}>{r.servicio_titulo}</Link><br /><small className="hint">{r.poblador_nombre} · {r.localidad}</small></td>
                <td>{r.inicio} → {r.fin}</td><td>{r.personas}</td><td>{soles(r.precio_total)}</td>
                <td><span className={`etiqueta ${['confirmada', 'completada'].includes(r.estado) ? 'verde' : ''}`}>{r.estado}</span></td>
                <td className="d-flex flex-wrap gap-2">
                  {['pendiente', 'confirmada'].includes(r.estado) && r.inicio > hoy && (
                    <button className="btn btn-contorno btn-sm"
                            onClick={() => window.confirm('¿Cancelar esta reserva? El cupo quedará libre.') && cancelar(r.id)}>
                      Cancelar
                    </button>
                  )}
                  {r.estado === 'completada' && !r.valorada && (
                    <Link className="btn btn-terra btn-sm" to={`/turista/reservas/${r.id}/valorar`}>Valorar</Link>
                  )}
                  {r.valorada && <span className="hint">Valorada ✓</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </div>
  );
}
