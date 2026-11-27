// Plan por días con indicadores de costo y sobrante.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { soles } from '../../constants.js';
import Alerta from '../../components/Alerta.jsx';

export default function Itinerario() {
  const { id } = useParams();
  const [it, setIt] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.itinerario(id).then(setIt).catch(() => setError('Este itinerario no existe.'));
  }, [id]);

  if (error) return <div className="contenedor py-5"><Alerta tipo="error">{error}</Alerta></div>;
  if (!it) return <div className="contenedor py-5">Cargando…</div>;

  const dias = it.contenido.reduce((acc, item) => {
    (acc[item.dia] ||= []).push(item);
    return acc;
  }, {});

  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / <Link to="/turista/itinerarios">Mis itinerarios</Link> / Plan</nav>
      <h1>Tu plan de {it.dias} día(s)</h1>
      <div className="kpis">
        <div className="kpi"><b>{soles(it.presupuesto)}</b><span>presupuesto</span></div>
        <div className="kpi"><b>{soles(it.total)}</b><span>costo del plan</span></div>
        <div className="kpi"><b>{soles(it.sobrante)}</b><span>te sobra</span></div>
        <div className="kpi"><b>{it.personas}</b><span>personas · ritmo {it.ritmo}</span></div>
      </div>
      <p className="hint mt-3">Intereses: {it.intereses.join(', ')}. Reserva cada servicio desde su ficha para confirmar disponibilidad.</p>
      {Object.entries(dias).map(([dia, items]) => (
        <section key={dia}>
          <h2 className="mt-4">Día {dia}</h2>
          {items.map((item, i) => (
            <div key={i} className="item-plan">
              <strong>{item.momento}:</strong> {item.titulo}
              <span className="hint"> · {item.localidad} · {item.categoria} · {soles(item.costo)}</span>
              <div><Link to={`/servicios/${item.servicio_id}`}>Ver y reservar →</Link></div>
            </div>
          ))}
        </section>
      ))}
      <p className="total-grande mt-3">Total: {soles(it.total)}</p>
      <div className="cta mt-3"><h2 className="mb-0">¿Ajustar el plan?</h2>
        <Link className="btn btn-oro" to="/turista/planificar">Nuevo itinerario</Link></div>
    </div>
  );
}
