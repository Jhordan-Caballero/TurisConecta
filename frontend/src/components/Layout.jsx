// Estructura común: aviso superior, encabezado con logo y menú (cambia según el rol), pie de página.
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { CONTACTO, ENLACES_EXTERNOS, esTemporadaAlta } from '../constants.js';
import Redes from './Redes.jsx';

const AVISOS = {
  visitante: '✦ Reserva directo con pobladores del Colca: el ingreso se queda en la comunidad ✦',
  turista: '✦ Tu ruta, tu presupuesto: arma un itinerario por días en un minuto ✦',
  poblador: '✦ Panel de pobladores: confirma reservas y mantén tus servicios al día ✦',
};

export default function Layout() {
  const { usuario, salir } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState(true);
  const navigate = useNavigate();
  const rol = usuario?.rol || 'visitante';
  const cerrar = () => setAbierto(false);
  const onSalir = () => {
    salir();
    cerrar();
    navigate('/');
  };

  // El rol cambia los colores de toda la página (ver [data-rol] en styles.css).
  useEffect(() => {
    document.documentElement.dataset.rol = rol;
  }, [rol]);

  const enlace = (to, texto, end = false) => (
    <NavLink to={to} end={end} onClick={cerrar}>{texto}</NavLink>
  );

  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>

      <div className="anuncio" role="status">{AVISOS[rol]}</div>

      <header className="encabezado">
        <div className="contenedor ancho encabezado-fila">
          <Link to="/" className="marca" aria-label="Inicio TurisConecta" onClick={cerrar}>
            <img src="/logo.svg" alt="" width="42" height="42" />
            <span className="marca-texto">TurisConecta<small>Arequipa</small></span>
          </Link>
          <button className="btn-menu" aria-expanded={abierto} aria-controls="menu-principal"
                  onClick={() => setAbierto(!abierto)}>
            {abierto ? 'Cerrar' : 'Menú'}
          </button>
          <nav id="menu-principal" aria-label="Menú principal" className={`menu ${abierto ? 'abierto' : ''}`}>
            <div className="menu-enlaces">
              {enlace('/', 'Inicio', true)}
              {rol === 'poblador' ? (
                <>
                  {enlace('/poblador', 'Mi panel', true)}
                  {enlace('/poblador/servicios', 'Mis servicios')}
                  {enlace('/poblador/reservas', 'Reservas')}
                  {enlace('/poblador/ingresos', 'Ingresos')}
                  {enlace('/servicios', 'Catálogo')}
                  {enlace('/impacto', 'Impacto')}
                </>
              ) : rol === 'turista' ? (
                <>
                  {enlace('/servicios', 'Servicios')}
                  {enlace('/localidades', 'Localidades')}
                  {enlace('/turista/itinerarios', 'Mis itinerarios')}
                  {enlace('/turista/reservas', 'Mis reservas')}
                  {enlace('/blog', 'Blog')}
                  {enlace('/impacto', 'Impacto')}
                </>
              ) : (
                <>
                  {enlace('/servicios', 'Servicios')}
                  {enlace('/localidades', 'Localidades')}
                  {enlace('/blog', 'Blog')}
                  {enlace('/impacto', 'Impacto')}
                  {enlace('/pobladores', 'Pobladores')}
                  {enlace('/contacto', 'Contacto')}
                </>
              )}
            </div>
            <div className="menu-acciones">
              {rol === 'poblador' && <Link to="/poblador/servicios" className="pildora" onClick={cerrar}>Publicar servicio</Link>}
              {rol === 'turista' && <Link to="/turista/planificar" className="pildora" onClick={cerrar}>Planifica tu ruta</Link>}
              {rol === 'visitante' && (
                <>
                  <NavLink to="/ingresar" className="enlace-simple" onClick={cerrar}>Ingresar</NavLink>
                  <Link to="/registro" className="pildora" onClick={cerrar}>Crear cuenta</Link>
                </>
              )}
              {usuario && (
                <div className="usuario-chip">
                  <span className="avatar" aria-hidden="true">{usuario.nombre.charAt(0).toUpperCase()}</span>
                  <span className="usuario-datos">
                    <strong>{usuario.nombre.split(' ')[0]}</strong>
                    <small>{rol === 'poblador' ? 'Poblador' : 'Turista'}</small>
                  </span>
                  <button className="btn-salir" onClick={onSalir}>Salir</button>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>

      {esTemporadaAlta() && aviso && rol !== 'visitante' && (
        <aside className="toast-aviso" role="status">
          <span>
            {rol === 'poblador'
              ? 'Temporada alta: revisa tus cupos, la demanda sube.'
              : 'Temporada alta: reserva con anticipación, el hospedaje se agota rápido.'}
          </span>
          <button onClick={() => setAviso(false)} aria-label="Cerrar aviso">×</button>
        </aside>
      )}

      <main id="contenido">
        <Outlet />
      </main>

      <footer className="pie">
        <div className="contenedor ancho pie-grid">
          <div>
            <h3>TurisConecta</h3>
            <p>Turismo comunitario: el ingreso del viaje se queda en el pueblo que lo recibe.</p>
            <img src="/logo.svg" alt="" width="40" height="40" />
          </div>
          <div>
            <h3>{rol === 'poblador' ? 'Tu espacio' : 'Enlaces internos'}</h3>
            <ul>
              {rol === 'poblador' ? (
                <>
                  <li><Link to="/poblador">Mi panel</Link></li>
                  <li><Link to="/poblador/servicios">Mis servicios</Link></li>
                  <li><Link to="/poblador/reservas">Reservas recibidas</Link></li>
                  <li><Link to="/poblador/ingresos">Ingresos</Link></li>
                </>
              ) : (
                <>
                  <li><Link to="/servicios">Buscar servicios</Link></li>
                  <li><Link to={rol === 'turista' ? '/turista/planificar' : '/registro'}>Planificar mi viaje</Link></li>
                  <li><Link to="/blog">Blog de viaje</Link></li>
                  <li><Link to="/impacto">Panel de impacto</Link></li>
                  <li><Link to="/contacto">Contáctanos</Link></li>
                </>
              )}
            </ul>
          </div>
          <div>
            <h3>Enlaces externos</h3>
            <ul>
              {ENLACES_EXTERNOS.map((e) => (
                <li key={e.url}><a href={e.url} target="_blank" rel="noopener noreferrer">{e.texto} ↗</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Contacto</h3>
            <ul className="sin-punto">
              <li>{CONTACTO.direccion}</li>
              <li>{CONTACTO.telefono}</li>
              <li>{CONTACTO.correo}</li>
              <li>{CONTACTO.horario}</li>
            </ul>
            <Redes />
          </div>
        </div>
        <div className="contenedor ancho pie-legal">© {new Date().getFullYear()} TurisConecta · Proyecto académico</div>
      </footer>
    </>
  );
}
