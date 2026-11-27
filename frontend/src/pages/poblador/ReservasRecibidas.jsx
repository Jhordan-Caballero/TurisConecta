// Reservas que llegaron a los servicios del poblador, con las acciones según su estado.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, mensajeError } from '../../services/api.js';
import { soles } from '../../constants.js';
import Alerta from '../../components/Alerta.jsx';

const SIGUIENTE = {
  pendiente: [['confirmada', 'Confirmar', 'btn-verde'], ['cancelada', 'Rechazar', 'btn-contorno']],
  confirmada: [['completada', 'Marcar completada', 'btn-terra'], ['cancelada', 'Cancelar', 'btn-contorno']],
};

export default function ReservasRecibidas() {
  const [reservas, setReservas] = useState(null);
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });
  const cargar = () => api.reservasRecibidas().then(setReservas);
  useEffect(() => { cargar(); }, []);

  const cambiar = async (id, estado) => {
    if (estado === 'cancelada' && !window.confirm('¿Cancelar esta reserva?')) return;
    try {
      await api.cambiarEstado(id, estado);
      setAviso({ tipo: 'ok', texto: `Reserva marcada como ${estado}.` });
      cargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeError(err) });
    }
  };

  if (!reservas) return <div className="contenedor py-5">Cargando…</div>;
  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / <Link to="/poblador">Mi panel</Link> / Reservas</nav>
      <h1>Reservas recibidas</h1>
      <Alerta tipo={aviso.tipo || 'info'}>{aviso.texto}</Alerta>
      <div className="tabla-wrap mt-3"><table className="tabla">
        <thead><tr><th>Servicio</th><th>Turista</th><th>Fechas</th><th>Personas</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>
          {reservas.map((r) => (
            <tr key={r.id}>
              <td>{r.servicio_titulo}</td><td>{r.turista_nombre}</td><td>{r.inicio} → {r.fin}</td>
              <td>{r.personas}</td><td>{soles(r.precio_total)}</td><td>{r.estado}</td>
              <td className="d-flex flex-wrap gap-2">
                {(SIGUIENTE[r.estado] || []).map(([estado, texto, clase]) => (
                  <button key={estado} className={`btn btn-sm ${clase}`} onClick={() => cambiar(r.id, estado)}>{texto}</button>
                ))}
              </td>
            </tr>
          ))}
          {reservas.length === 0 && <tr><td colSpan="7">Aún no tienes reservas.</td></tr>}
        </tbody>
      </table></div>
    </div>
  );
}
