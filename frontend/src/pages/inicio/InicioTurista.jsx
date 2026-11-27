// Portada del turista: su viaje primero (próxima reserva e itinerario) y luego ideas para seguir explorando.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { soles } from '../../constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Banner from '../../components/Banner.jsx';
import TarjetaServicio from '../../components/TarjetaServicio.jsx';
import { Categorias, Localidades, EntradasBlog } from '../../components/SeccionesInicio.jsx';

export default function InicioTurista() {
  const { usuario } = useAuth();
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    const seguro = (promesa) => promesa.catch(() => []);
    Promise.all([seguro(api.misReservas()), seguro(api.itinerarios()), api.servicios(), api.localidades(), api.blog()])
      .then(([reservas, itinerarios, servicios, localidades, blog]) => {
        const hoy = new Date().toISOString().slice(0, 10);
        const proximas = reservas
          .filter((r) => ['pendiente', 'confirmada'].includes(r.estado) && r.inicio >= hoy)
          .sort((a, b) => a.inicio.localeCompare(b.inicio));
        const porValorar = reservas.filter((r) => r.estado === 'completada' && !r.valorada);
        const conteo = {};
        servicios.forEach((s) => { conteo[s.categoria] = (conteo[s.categoria] || 0) + 1; });
        setDatos({
          proxima: proximas[0], totalProximas: proximas.length, porValorar: porValorar.length,
          ultimoPlan: [...itinerarios].sort((a, b) => b.creado_en.localeCompare(a.creado_en))[0],
          recomendados: [...servicios].sort((a, b) => a.precio - b.precio).slice(0, 3),
          localidades, blog: blog.slice(0, 3), conteo,
        });
      })
      .catch(() => setDatos({ error: true }));
  }, []);

  const nombre = usuario.nombre.split(' ')[0];
  return (
    <>
      <Banner
        claseExtra="hero-turista"
        titulo={`Hola, ${nombre}. ¿A dónde te lleva el Colca esta vez?`}
        texto="Dinos presupuesto, días e intereses y armamos el plan. Después reservas cada servicio directo con el poblador."
        acciones={[{ to: '/turista/planificar', texto: 'Planificar mi viaje' }, { to: '/turista/reservas', texto: 'Ver mis reservas', secundaria: true }]}
        insignias={[
          { icono: 'ruta', texto: 'Planifica' },
          { icono: 'cupos', texto: 'Reserva' },
          { icono: 'estrella', texto: 'Valora' },
        ]}
      />

      <section className="seccion">
        <div className="contenedor ancho">
          <div className="encabezado-seccion"><h2>Tu viaje</h2><p>Lo que tienes en marcha</p></div>
          {datos?.error && <p>No pudimos cargar tu información. Revisa que la API esté activa.</p>}
          <div className="dos">
            <div className="panel">
              <h3>Próxima reserva</h3>
              {datos?.proxima ? (
                <>
                  <p className="mb-1"><strong>{datos.proxima.servicio_titulo}</strong></p>
                  <p className="hint">{datos.proxima.localidad} · {datos.proxima.inicio} → {datos.proxima.fin} · {datos.proxima.personas} pers. · {soles(datos.proxima.precio_total)}</p>
                  <span className={`etiqueta ${datos.proxima.estado === 'confirmada' ? 'verde' : ''}`}>{datos.proxima.estado}</span>
                  {datos.totalProximas > 1 && <p className="hint mt-2 mb-0">Y {datos.totalProximas - 1} más por venir.</p>}
                </>
              ) : (
                <p>Todavía no tienes reservas por venir.</p>
              )}
              <div className="d-flex flex-wrap gap-2 mt-3">
                <Link className="btn btn-contorno btn-sm" to="/turista/reservas">Mis reservas</Link>
                {datos?.porValorar > 0 && <Link className="btn btn-terra btn-sm" to="/turista/reservas">Valorar {datos.porValorar} experiencia(s)</Link>}
              </div>
            </div>
            <div className="panel">
              <h3>Último itinerario</h3>
              {datos?.ultimoPlan ? (
                <>
                  <p className="mb-1"><strong>{datos.ultimoPlan.dias} día(s) para {datos.ultimoPlan.personas} persona(s)</strong></p>
                  <p className="hint">Plan de {soles(datos.ultimoPlan.total)} sobre un presupuesto de {soles(datos.ultimoPlan.presupuesto)}.</p>
                  <Link className="btn btn-terra btn-sm" to={`/turista/itinerarios/${datos.ultimoPlan.id}`}>Abrir plan</Link>
                </>
              ) : (
                <>
                  <p>Aún no armaste ningún plan. Toma un minuto.</p>
                  <Link className="btn btn-terra btn-sm" to="/turista/planificar">Armar mi primer plan</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="seccion alt">
        <div className="contenedor ancho">
          <div className="encabezado-seccion"><h2>Para empezar con poco</h2><Link to="/servicios">Ver todo el catálogo</Link></div>
          <div className="grid">{datos?.recomendados?.map((s) => <TarjetaServicio key={s.id} s={s} />)}</div>
        </div>
      </section>

      <Categorias conteo={datos?.conteo} titulo="Explora por tipo" />
      <Localidades lista={datos?.localidades} />
      <EntradasBlog lista={datos?.blog} titulo="Antes de viajar" />
    </>
  );
}
