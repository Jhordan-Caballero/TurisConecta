// Panel del poblador: indicadores, reservas por confirmar y servicios.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, mensajeError } from '../../services/api.js';
import { soles } from '../../constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Alerta from '../../components/Alerta.jsx';
import ImagenServicio from '../../components/ImagenServicio.jsx';

export default function PanelPoblador() {
  const { usuario } = useAuth();
  const [reservas, setReservas] = useState(null);
  const [servicios, setServicios] = useState([]);
  const [ingresos, setIngresos] = useState(null);
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });

  const cargar = () => {
    api.reservasRecibidas().then(setReservas);
    api.misServicios().then(setServicios);
    api.ingresos().then(setIngresos);
  };
  useEffect(cargar, []);

  const cambiar = async (id, estado) => {
    try {
      await api.cambiarEstado(id, estado);
      setAviso({ tipo: 'ok', texto: `Reserva marcada como ${estado}.` });
      cargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeError(err) });
    }
  };

  const pendientes = (reservas || []).filter((r) => r.estado === 'pendiente');
  return (
    <div className="contenedor ancho">
      <nav className="migas"><Link to="/">Inicio</Link> / Mi panel</nav>
      <h1>Hola, {usuario.nombre.split(' ')[0]}</h1>
      <div className="kpis">
        <div className="kpi"><b>{soles(ingresos?.total)}</b><span>ingresos confirmados y completados</span></div>
        <div className="kpi"><b>{ingresos?.reservas ?? '–'}</b><span>reservas pagadas</span></div>
        <div className="kpi"><b>{pendientes.length}</b><span>reservas por confirmar</span></div>
        <div className="kpi"><b>{ingresos?.promedio ?? '–'}</b><span>valoración promedio</span></div>
      </div>
      <Alerta tipo={aviso.tipo || 'info'}>{aviso.texto}</Alerta>
      <div className="dos mt-3">
        <section className="panel">
          <h2>Reservas por confirmar</h2>
          {pendientes.length === 0 && <p>No tienes reservas pendientes.</p>}
          {pendientes.map((r) => (
            <div key={r.id} className="item-plan">
              <strong>{r.servicio_titulo}</strong><br />
              <span className="hint">{r.turista_nombre} · {r.inicio} → {r.fin} · {r.personas} pers. · {soles(r.precio_total)}</span>
              <div className="d-flex gap-2 mt-2">
                <button className="btn btn-verde btn-sm" onClick={() => cambiar(r.id, 'confirmada')}>Confirmar</button>
                <button className="btn btn-contorno btn-sm" onClick={() => cambiar(r.id, 'cancelada')}>Rechazar</button>
              </div>
            </div>
          ))}
          <Link to="/poblador/reservas">Ver todas las reservas →</Link>
        </section>
        <section className="panel">
          <h2>Mis servicios</h2>
          <ul className="lista-servicios">
            {servicios.map((s) => (
              <li key={s.id}>
                <ImagenServicio src={s.imagen} categoria={s.categoria} alt="" width={64} height={48} className="miniatura" />
                <div className="flex-grow-1">
                  {s.titulo} <span className={`etiqueta ${s.activo ? 'verde' : ''}`}>{s.activo ? 'Activo' : 'Pausado'}</span>
                  <br /><small className="hint">{soles(s.precio)} · {s.categoria} · cupo {s.capacidad}</small>
                </div>
                <Link className="btn btn-contorno btn-sm" to={`/poblador/servicios?editar=${s.id}`}>Editar</Link>
              </li>
            ))}
            {servicios.length === 0 && <li>Aún no publicas servicios.</li>}
          </ul>
          <div className="d-flex gap-2">
            <Link className="btn btn-terra" to="/poblador/servicios">Gestionar servicios</Link>
            <Link className="btn btn-contorno" to="/poblador/ingresos">Ver ingresos</Link>
          </div>
        </section>
      </div>
      {ingresos && (
        <section className="panel mt-3">
          <h2>Tu impacto</h2>
          <p>De {soles(ingresos.total)} cobrados, {soles(ingresos.impacto.comunidad)} quedan en tu bolsillo y {soles(ingresos.impacto.agencia)} serían comisión de una agencia.</p>
        </section>
      )}
    </div>
  );
}
