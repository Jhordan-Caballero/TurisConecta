// Blog: listado con categorías en la barra lateral.
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api.js';
import CTA from '../components/CTA.jsx';

export default function Blog() {
  const [entradas, setEntradas] = useState([]);
  const [params, setParams] = useSearchParams();
  const categoria = params.get('categoria');
  useEffect(() => { api.blog().then(setEntradas); }, []);
  const categorias = [...new Set(entradas.map((e) => e.categoria))];
  const mostrar = categoria ? entradas.filter((e) => e.categoria === categoria) : entradas;

  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / Blog</nav>
      <h1>Blog de viaje responsable</h1>
      <div className="dos-columnas">
        <aside className="barra-lateral" aria-label="Categorías del blog">
          <h3>Categorías</h3>
          <ul>
            <li><button className="btn btn-link p-0" aria-current={!categoria ? 'page' : undefined}
                        onClick={() => setParams({})}>Todas</button></li>
            {categorias.map((c) => (
              <li key={c}><button className="btn btn-link p-0" aria-current={categoria === c ? 'page' : undefined}
                                  onClick={() => setParams({ categoria: c })}>{c}</button></li>
            ))}
          </ul>
        </aside>
        <section>
          <div className="grid">
            {mostrar.map((e) => (
              <article key={e.slug} className="tarjeta"><div className="cuerpo">
                <span className="etiqueta">{e.categoria}</span>
                <h3><Link to={`/blog/${e.slug}`}>{e.titulo}</Link></h3>
                <p>{e.resumen}</p>
                <div className="pie-t"><span className="blog-meta">{e.autor} · {e.publicado_en}</span>
                  <Link to={`/blog/${e.slug}`}>Leer →</Link></div>
              </div></article>
            ))}
          </div>
          {mostrar.length === 0 && <p>No hay artículos en esta categoría.</p>}
        </section>
      </div>
      <CTA titulo="¿Listo para viajar?" to="/servicios" boton="Ver servicios" />
    </div>
  );
}
