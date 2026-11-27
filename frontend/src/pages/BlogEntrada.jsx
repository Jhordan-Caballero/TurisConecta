// Artículo del blog con enlaces externos y artículos relacionados.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api.js';

export default function BlogEntrada() {
  const { slug } = useParams();
  const [e, setE] = useState(null);
  const [relacionadas, setRelacionadas] = useState([]);
  const [noExiste, setNoExiste] = useState(false);

  useEffect(() => {
    setE(null); setNoExiste(false);
    api.blogEntrada(slug).then(setE).catch(() => setNoExiste(true));
    api.blog().then((lista) => setRelacionadas(lista.filter((x) => x.slug !== slug).slice(0, 3)));
  }, [slug]);

  if (noExiste) return <div className="contenedor py-5">Este artículo no existe.</div>;
  if (!e) return <div className="contenedor py-5">Cargando…</div>;
  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / <Link to="/blog">Blog</Link> / {e.titulo}</nav>
      <article className="articulo">
        <span className="etiqueta">{e.categoria}</span>
        <h1>{e.titulo}</h1>
        <p className="blog-meta">Por {e.autor} · {e.publicado_en}</p>
        <p><strong>{e.resumen}</strong></p>
        <p>{e.cuerpo}</p>
        <p>Lee también la guía oficial de <a href="https://www.peru.travel/" target="_blank" rel="noopener noreferrer">Promperú ↗</a> y las recomendaciones de <a href="https://www.sernanp.gob.pe/" target="_blank" rel="noopener noreferrer">SERNANP ↗</a> sobre áreas naturales.</p>
        <div className="cta"><h2 className="mb-0">Arma tu viaje con estas ideas</h2>
          <Link to="/servicios" className="btn btn-oro">Explorar servicios</Link></div>
      </article>
      <section className="seccion">
        <h2>Más artículos</h2>
        <div className="grid">
          {relacionadas.map((r) => (
            <article key={r.slug} className="tarjeta"><div className="cuerpo">
              <h3><Link to={`/blog/${r.slug}`}>{r.titulo}</Link></h3><p>{r.resumen}</p>
            </div></article>
          ))}
        </div>
      </section>
    </div>
  );
}
