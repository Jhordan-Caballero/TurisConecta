// Portada del poblador: su negocio primero (reservas por confirmar, ingresos, sus servicios).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { soles } from '../../constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import TarjetaServicio from '../../components/TarjetaServicio.jsx';
import { Icono } from '../../components/Iconos.jsx';
import { EntradasBlog } from '../../components/SeccionesInicio.jsx';

export default function InicioPoblador() {
  const { usuario } = useAuth();
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    Promise.all([api.misServicios(), api.reservasRecibidas(), api.ingresos(), api.ranking(), api.blog()])
      .then(([servicios, reservas, ingresos, ranking, blog]) => {
        const posicion = ranking.findIndex((r) => String(r.poblador_id) === String(usuario.id));
        setDatos({
          servicios, ingresos, blog: blog.slice(0, 3),
          pendientes: reservas.filter((r) => r.estado === 'pendiente').length,
          posicion: posicion >= 0 ? posicion + 1 : null, totalRanking: ranking.length,
        });
      })
      .catch(() => setDatos({ error: true }));
  }, [usuario.id]);

  const nombre = usuario.nombre.split(' ')[0];
  return (
    <>
      <section className="hero hero-poblador" aria-labelledby="titulo-banner">
        <div className="contenedor ancho hero-grid">
          <div className="hero-texto">
            <h1 id="titulo-banner">Buen día, {nombre}. Así va tu negocio en {usuario.localidad || 'el valle'}.</h1>
            <p>
              {datos?.pendientes > 0
                ? `Tienes ${datos.pendientes} reserva(s) esperando tu respuesta.`
                : 'No tienes reservas pendientes. Buen momento para mejorar tus fichas.'}
            </p>
            <div className="acciones">
              <Link to="/poblador/reservas" className="btn btn-terra">Revisar reservas</Link>
              <Link to="/poblador/servicios" className="btn btn-contorno">Publicar un servicio</Link>
            </div>
          </div>
          <div className="hero-kpis">
            <div className="kpi"><b>{soles(datos?.ingresos?.total)}</b><span>ingresos cobrados</span></div>
            <div className="kpi"><b>{datos?.pendientes ?? '–'}</b><span>por confirmar</span></div>
            <div className="kpi"><b>{datos?.ingresos?.promedio ?? '–'}</b><span>valoración promedio</span></div>
            <div className="kpi"><b>{datos?.posicion ? `#${datos.posicion}` : '–'}</b><span>en el ranking{datos?.totalRanking ? ` de ${datos.totalRanking}` : ''}</span></div>
          </div>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor ancho">
          <div className="encabezado-seccion">
            <h2>Tus servicios</h2>
            <p>Así los ven los turistas · <Link to="/poblador/servicios">Gestionar todos</Link></p>
          </div>
          {datos?.error && <p>No pudimos cargar tu información. Revisa que la API esté activa.</p>}
          {datos?.servicios?.length === 0 && (
            <div className="panel vacio">
              <span className="insignia-circulo"><Icono nombre="mas" tam={40} /></span>
              <div>
                <h3 className="mb-1">Publica tu primer servicio</h3>
                <p className="mb-2">Agrega una foto de internet para que se vea mejor en el catálogo.</p>
                <Link className="btn btn-terra btn-sm" to="/poblador/servicios">Publicar servicio</Link>
              </div>
            </div>
          )}
          <div className="grid">{datos?.servicios?.map((s) => <TarjetaServicio key={s.id} s={s} />)}</div>
        </div>
      </section>

      <section className="seccion alt">
        <div className="contenedor ancho dos">
          <div className="panel">
            <h2>Tu impacto</h2>
            <p>De {soles(datos?.ingresos?.total)} cobrados, {soles(datos?.ingresos?.impacto?.comunidad)} se quedan en tu comunidad y {soles(datos?.ingresos?.impacto?.agencia)} serían comisión de una agencia.</p>
            <Link className="btn btn-contorno" to="/poblador/ingresos">Ver ingresos y demanda</Link>
          </div>
          <div className="panel">
            <h2>Fichas que venden más</h2>
            <ul>
              <li>Pega el enlace de una foto clara y luminosa de tu servicio.</li>
              <li>Describe qué incluye y cuánto dura.</li>
              <li>Marca los intereses que atiendes para aparecer en más itinerarios.</li>
            </ul>
            <Link className="btn btn-contorno" to="/poblador/servicios">Mejorar mis fichas</Link>
          </div>
        </div>
      </section>

      <EntradasBlog lista={datos?.blog} titulo="Ideas para tu servicio" />
    </>
  );
}
