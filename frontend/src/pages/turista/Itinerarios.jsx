// Lista de itinerarios generados por el turista.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import { soles } from '../../constants.js';

export default function Itinerarios() {
  const [lista, setLista] = useState(null);
  useEffect(() => { api.itinerarios().then(setLista); }, []);
  if (!lista) return <div className="contenedor py-5">Cargando…</div>;
  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / Mis itinerarios</nav>
      <h1>Mis itinerarios</h1>
      {lista.length === 0 ? (
        <div className="panel"><p>Aún no tienes itinerarios.</p><Link className="btn btn-terra" to="/turista/planificar">Planificar ahora</Link></div>
      ) : (
        <div className="tabla-wrap"><table className="tabla">
          <thead><tr><th>Fecha</th><th>Días</th><th>Personas</th><th>Presupuesto</th><th>Plan</th><th>Sobrante</th><th /></tr></thead>
          <tbody>
            {lista.map((it) => (
              <tr key={it.id}>
                <td>{it.creado_en.slice(0, 10)}</td><td>{it.dias}</td><td>{it.personas}</td>
                <td>{soles(it.presupuesto)}</td><td>{soles(it.total)}</td><td>{soles(it.sobrante)}</td>
                <td><Link to={`/turista/itinerarios/${it.id}`}>Abrir</Link></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </div>
  );
}
