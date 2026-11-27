// Ranking de pobladores: calidad con ajuste bayesiano, volumen y antigüedad.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';

export default function Ranking() {
  const [lista, setLista] = useState(null);
  const [pobladores, setPobladores] = useState({});
  useEffect(() => {
    api.ranking().then(setLista);
    api.pobladores().then((ps) => setPobladores(Object.fromEntries(ps.map((p) => [p.id, p]))));
  }, []);
  if (!lista) return <div className="contenedor py-5">Cargando…</div>;
  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / Pobladores</nav>
      <h1>Ranking de pobladores</h1>
      <p>El puntaje combina la calidad de las valoraciones (con ajuste bayesiano para que pocas reseñas no inflen el resultado), el número de reseñas y la antigüedad en la plataforma.</p>
      <div className="tabla-wrap">
        <table className="tabla">
          <thead><tr><th>#</th><th>Poblador</th><th>Localidad</th><th>Promedio ajustado</th><th>Reseñas</th><th>Puntaje</th></tr></thead>
          <tbody>
            {lista.map((r, i) => (
              <tr key={r.poblador_id}>
                <td>{i + 1}</td><td>{r.nombre}</td><td>{pobladores[r.poblador_id]?.localidad || '–'}</td>
                <td>{r.promedio_bayes} / 5</td><td>{r.resenas}</td><td><strong>{r.puntaje}</strong> / 100</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
