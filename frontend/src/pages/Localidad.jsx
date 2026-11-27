// Detalle de una localidad: descripción, pobladores y servicios.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import TarjetaServicio from '../components/TarjetaServicio.jsx';

export default function Localidad() {
  const { nombre } = useParams();
  const { usuario } = useAuth();
  const [loc, setLoc] = useState(null);
  const [servicios, setServicios] = useState([]);
  const [pobladores, setPobladores] = useState([]);
  const [noEncontrada, setNoEncontrada] = useState(false);

  useEffect(() => {
    api.localidades().then((lista) => {
      const l = lista.find((x) => x.nombre === nombre);
      if (!l) return setNoEncontrada(true);
      setLoc(l);
    });
    api.servicios({ localidad: nombre }).then(setServicios);
    api.pobladores().then(setPobladores).catch(() => {});
  }, [nombre]);

  if (noEncontrada) return <div className="contenedor py-5">Esta localidad no existe.</div>;
  if (!loc) return <div className="contenedor py-5">Cargando…</div>;

  const planificar = usuario?.rol === 'turista' ? '/turista/planificar' : '/registro';
  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / <Link to="/localidades">Localidades</Link> / {loc.nombre}</nav>
      <div className="dos-columnas">
        <aside className="barra-lateral" aria-label="Sobre la localidad">
          <h3>{loc.nombre}</h3>
          <p>{loc.descripcion}</p>
          <h3>Pobladores</h3>
          <ul>
            {pobladores.filter((p) => p.localidad === nombre).map((p) => (
              <li key={p.id}>{p.nombre}<br /><small className="hint">{p.bio?.slice(0, 80)}</small></li>
            ))}
          </ul>
          <Link className="btn btn-terra" to={planificar}>Planificar aquí</Link>
        </aside>
        <section>
          <h1>{loc.nombre}</h1>
          <p>{loc.atractivo}</p>
          <div className="grid">
            {servicios.map((s) => <TarjetaServicio key={s.id} s={s} />)}
            {servicios.length === 0 && <p>No hay servicios publicados en esta localidad todavía.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
