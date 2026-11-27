// Ficha de un servicio. El turista cotiza (precio y disponibilidad) y luego confirma la reserva.
import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api, mensajeError } from '../services/api.js';
import { soles } from '../constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import TarjetaServicio from '../components/TarjetaServicio.jsx';
import Alerta from '../components/Alerta.jsx';
import ImagenServicio from '../components/ImagenServicio.jsx';

export default function ServicioDetalle() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [s, setS] = useState(null);
  const [relacionados, setRelacionados] = useState([]);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [form, setForm] = useState({ inicio: '', fin: '', personas: 2 });
  const [cotizacion, setCotizacion] = useState(null);

  useEffect(() => {
    setS(null);
    setCotizacion(null);
    api.servicio(id)
      .then((srv) => {
        setS(srv);
        api.servicios({ localidad: srv.localidad }).then((lista) =>
          setRelacionados(lista.filter((o) => o.id !== srv.id).slice(0, 3))).catch(() => {});
      })
      .catch(() => setError('Este servicio no existe o ya no está disponible.'));
  }, [id]);

  const cotizar = async (e) => {
    e.preventDefault();
    setError(''); setAviso(''); setCotizacion(null);
    try {
      setCotizacion(await api.cotizar({ servicio_id: id, inicio: form.inicio, fin: form.fin, personas: Number(form.personas) }));
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  const confirmar = async () => {
    try {
      await api.reservar({ servicio_id: id, inicio: form.inicio, fin: form.fin, personas: Number(form.personas) });
      navigate('/turista/reservas', { state: { aviso: 'Reserva registrada. El poblador la revisará y te confirmará.' } });
    } catch (err) {
      setError(mensajeError(err));
      setCotizacion(null);
    }
  };

  if (error && !s) return <div className="contenedor ancho py-5"><Alerta tipo="error">{error}</Alerta></div>;
  if (!s) return <div className="contenedor ancho py-5">Cargando…</div>;

  const noches = s.categoria === 'Hospedaje';
  return (
    <div className="contenedor ancho">
      <nav className="migas" aria-label="Ruta de navegación">
        <Link to="/">Inicio</Link> / <Link to="/servicios">Servicios</Link> / <Link to={`/localidades/${s.localidad}`}>{s.localidad}</Link> / {s.titulo}
      </nav>
      <div className="dos-columnas detalle">
        <article className="min-0">
          <ImagenServicio src={s.imagen} categoria={s.categoria} alt={s.titulo} width={800} height={480} className="foto-detalle" eager />
          <span className="etiqueta mt-3">{s.categoria}</span>
          <h1>{s.titulo}</h1>
          <p>{s.descripcion}</p>
          <ul>
            <li>Localidad: <Link to={`/localidades/${s.localidad}`}>{s.localidad}</Link></li>
            <li>Poblador: {s.poblador_nombre}</li>
            <li>Capacidad: {s.capacidad} personas {noches ? 'por noche' : 'por día'}</li>
            <li>Intereses: {s.intereses?.join(', ')}</li>
          </ul>
          <p className="precio">{soles(s.precio)} por persona {noches ? 'por noche' : 'por día'}</p>
          <p className="hint">En temporada alta (junio a agosto y diciembre) se aplica un recargo del 15%. Grupos de 4 o más personas reciben 5% de descuento.</p>
        </article>

        <aside className="lateral-reserva">
          {usuario?.rol === 'poblador' && usuario.id === s.poblador_id ? (
            <div className="panel">
              <h2 className="h4">Este servicio es tuyo</h2>
              <p>Así lo ven los turistas. Puedes cambiar precio, cupo, descripción o la imagen.</p>
              <div className="d-flex flex-wrap gap-2">
                <Link className="btn btn-terra" to={`/poblador/servicios?editar=${s.id}`}>Editar servicio</Link>
                <Link className="btn btn-contorno" to="/poblador/reservas">Ver reservas</Link>
              </div>
            </div>
          ) : usuario?.rol === 'turista' ? (
            <form className="panel d-grid gap-2" onSubmit={cotizar}>
              <h2 className="h4 mb-0">Reservar</h2>
              <label className="form-label" htmlFor="r-inicio">Llegada o inicio</label>
              <input id="r-inicio" type="date" className="form-control" required value={form.inicio}
                     onChange={(e) => setForm({ ...form, inicio: e.target.value })} />
              <label className="form-label" htmlFor="r-fin">Salida o fin</label>
              <input id="r-fin" type="date" className="form-control" required value={form.fin}
                     onChange={(e) => setForm({ ...form, fin: e.target.value })} />
              <small className="hint">Fin exclusivo: la salida (hospedaje) o el día siguiente al último día de servicio.</small>
              <label className="form-label" htmlFor="r-personas">Personas</label>
              <input id="r-personas" type="number" min="1" max={s.capacidad} className="form-control" required
                     value={form.personas} onChange={(e) => setForm({ ...form, personas: e.target.value })} />
              <button className="btn btn-terra" type="submit">Ver precio y confirmar</button>
              <Alerta tipo="error">{error}</Alerta>
              {cotizacion && (
                <div className="panel-interno">
                  <p className="mb-1">{cotizacion.precio.unidades} {noches ? 'noche(s)' : 'día(s)'} · {cotizacion.personas} persona(s)</p>
                  <p className="mb-1">Subtotal: {soles(cotizacion.precio.subtotal)}</p>
                  {cotizacion.precio.temporada_alta && <p className="mb-1">Recargo temporada alta: {soles(cotizacion.precio.recargo_temporada)}</p>}
                  {cotizacion.precio.descuento_grupo > 0 && <p className="mb-1">Descuento de grupo: − {soles(cotizacion.precio.descuento_grupo)}</p>}
                  <p className="total-grande">Total: {soles(cotizacion.precio.total)}</p>
                  <button className="btn btn-verde" type="button" onClick={confirmar}>Confirmar reserva</button>
                </div>
              )}
              <Alerta tipo="info">{aviso}</Alerta>
            </form>
          ) : usuario ? (
            <div className="panel"><p className="mb-0">Las reservas las hace una cuenta de turista. Tu cuenta de poblador gestiona servicios y reservas recibidas.</p></div>
          ) : (
            <div className="panel">
              <h2 className="h4">¿Quieres reservar?</h2>
              <p>Inicia sesión como turista para ver el precio final y confirmar tu reserva.</p>
              <Link className="btn btn-terra me-2" to="/ingresar" state={{ desde: `/servicios/${id}` }}>Iniciar sesión</Link>
              <Link className="btn btn-contorno" to="/registro">Crear cuenta</Link>
            </div>
          )}
        </aside>
      </div>

      {relacionados.length > 0 && (
        <section className="seccion">
          <h2>También en {s.localidad}</h2>
          <div className="grid">{relacionados.map((o) => <TarjetaServicio key={o.id} s={o} />)}</div>
        </section>
      )}
    </div>
  );
}
