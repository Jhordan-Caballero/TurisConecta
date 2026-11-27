// Portada para quien aún no inicia sesión: explica la plataforma e invita a crear cuenta.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { soles } from '../../constants.js';
import Banner from '../../components/Banner.jsx';
import CTA from '../../components/CTA.jsx';
import TarjetaServicio from '../../components/TarjetaServicio.jsx';
import { Categorias, Localidades, EntradasBlog } from '../../components/SeccionesInicio.jsx';

const INSIGNIAS = [
  { icono: 'directo', texto: 'Directo con el poblador' },
  { icono: 'precio', texto: 'Sin comisión de agencia' },
  { icono: 'cupos', texto: 'Cupos reales' },
  { icono: 'ruta', texto: 'Ruta a tu presupuesto' },
  { icono: 'hoja', texto: 'Cultura viva' },
  { icono: 'estrella', texto: 'Valoraciones reales' },
];

export default function InicioVisitante() {
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    Promise.all([api.servicios(), api.localidades(), api.blog(), api.impacto(), api.ranking()])
      .then(([servicios, localidades, blog, impacto, ranking]) => {
        const conteo = {};
        servicios.forEach((s) => { conteo[s.categoria] = (conteo[s.categoria] || 0) + 1; });
        setDatos({
          destacados: [...servicios].sort((a, b) => b.precio - a.precio).slice(0, 3),
          localidades, blog: blog.slice(0, 3), impacto, ranking: ranking.slice(0, 3), conteo,
          total: servicios.length,
        });
      })
      .catch(() => setDatos({ error: true }));
  }, []);

  return (
    <>
      <Banner
        titulo="Viaja al Colca y deja el dinero en el pueblo que te recibe"
        texto="Reserva hospedaje, guías, comidas y artesanía directamente con pobladores. Arma tu itinerario según tu presupuesto y tus intereses."
        acciones={[{ to: '/registro', texto: 'Crear mi cuenta' }, { to: '/servicios', texto: 'Explorar servicios', secundaria: true }]}
        insignias={INSIGNIAS}
      />

      <Categorias conteo={datos?.conteo} />

      <section className="seccion alt">
        <div className="contenedor ancho">
          <div className="encabezado-seccion">
            <h2>Contenido destacado</h2>
            <p>{datos?.total ?? '…'} servicios publicados por pobladores · <Link to="/servicios">Ver todo</Link></p>
          </div>
          {datos?.error && <p>No pudimos cargar el contenido. Revisa que la API esté activa.</p>}
          <div className="grid">{datos?.destacados?.map((s) => <TarjetaServicio key={s.id} s={s} />)}</div>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor ancho dos">
          <div>
            <h2>Así funciona TurisConecta</h2>
            <p>En tres pasos: eliges localidad y presupuesto, el sistema arma el plan y el poblador confirma tu reserva. Cada sol queda registrado para mostrar cuánto se queda en la comunidad.</p>
            <ol>
              <li>Describe tu viaje: días, personas, intereses y presupuesto.</li>
              <li>Revisa el itinerario por días y reserva lo que te guste.</li>
              <li>Valora la experiencia al terminar; eso mejora el ranking de cada poblador.</li>
            </ol>
            <Link className="btn btn-contorno" to="/blog">Leer el blog</Link>
          </div>
          <div className="video">
            <video controls preload="metadata" poster="/img/banner-colca.svg" aria-label="Video de presentación de TurisConecta">
              <source src="/video/presentacion.mp4" type="video/mp4" />
              Tu navegador no reproduce video. <Link to="/impacto">Ver el panel de impacto</Link>.
            </video>
          </div>
        </div>
      </section>

      <Localidades lista={datos?.localidades} />

      <section className="seccion">
        <div className="contenedor ancho dos">
          <div className="panel">
            <h2>Impacto en la comunidad</h2>
            <div className="kpis">
              <div className="kpi"><b>{soles(datos?.impacto?.comunidad)}</b><span>se queda en las comunidades</span></div>
              <div className="kpi"><b>{soles(datos?.impacto?.agencia)}</b><span>sería comisión de agencia</span></div>
            </div>
            <Link className="btn btn-contorno mt-3" to="/impacto">Ver panel completo</Link>
          </div>
          <div className="panel">
            <h2>Pobladores mejor valorados</h2>
            <ol>{datos?.ranking?.map((r) => <li key={r.poblador_id}>{r.nombre} · puntaje {r.puntaje}</li>)}</ol>
            <Link className="btn btn-contorno" to="/pobladores">Ver ranking</Link>
          </div>
        </div>
      </section>

      <EntradasBlog lista={datos?.blog} />

      <CTA titulo="¿Listo para tu viaje comunitario?" texto="Regístrate en un minuto y arma tu primer itinerario."
           to="/registro" boton="Crear mi cuenta" />
    </>
  );
}
