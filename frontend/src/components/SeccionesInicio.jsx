// Bloques del inicio que comparten todos los roles.
import { Link } from 'react-router-dom';
import { CATEGORIAS, imagenLocalidad } from '../constants.js';
import Insignia from './Iconos.jsx';

export function Categorias({ conteo = {}, titulo = '¿Qué buscas?' }) {
  return (
    <section className="seccion">
      <div className="contenedor ancho">
        <div className="encabezado-seccion"><h2>{titulo}</h2><p>Cinco tipos de servicio, todos de pobladores</p></div>
        <div className="insignias-fila">
          {CATEGORIAS.map((c) => (
            <Insignia key={c} nombre={c} texto={c} to={`/servicios?categoria=${encodeURIComponent(c)}`} Enlace={Link}
                      sub={conteo[c] != null ? `${conteo[c]} disponibles` : undefined} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Localidades({ lista = [] }) {
  return (
    <section className="seccion alt">
      <div className="contenedor ancho">
        <div className="encabezado-seccion"><h2>Localidades</h2><Link to="/localidades">Ver todas</Link></div>
        <div className="grid">
          {lista.map((l) => (
            <Link key={l.nombre} to={`/localidades/${l.nombre}`} className="tarjeta tarjeta-enlace tarjeta-localidad">
              <img src={imagenLocalidad(l.nombre)} alt="" width="400" height="240" loading="lazy" referrerPolicy="no-referrer" />
              <div className="cuerpo"><h3>{l.nombre}</h3><p>{l.atractivo}</p><span className="etiqueta verde">{l.provincia}</span></div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function EntradasBlog({ lista = [], titulo = 'Desde el blog' }) {
  return (
    <section className="seccion">
      <div className="contenedor ancho">
        <div className="encabezado-seccion"><h2>{titulo}</h2><Link to="/blog">Ir al blog</Link></div>
        <div className="grid">
          {lista.map((e) => (
            <article key={e.slug} className="tarjeta"><div className="cuerpo">
              <span className="etiqueta">{e.categoria}</span>
              <h3><Link to={`/blog/${e.slug}`}>{e.titulo}</Link></h3>
              <p>{e.resumen}</p>
              <span className="blog-meta">{e.autor} · {e.publicado_en}</span>
            </div></article>
          ))}
        </div>
      </div>
    </section>
  );
}
