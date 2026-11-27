// Formulario del turista: presupuesto, días, personas, intereses, ritmo y localidad.
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, mensajeError } from '../../services/api.js';
import { INTERESES, RITMOS } from '../../constants.js';
import Alerta from '../../components/Alerta.jsx';

const inicial = { presupuesto: 500, dias: 3, personas: 2, intereses: ['Cultura'], ritmo: 'equilibrado', localidad: '' };

export default function Planificar() {
  const navigate = useNavigate();
  const [form, setForm] = useState(inicial);
  const [localidades, setLocalidades] = useState([]);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => { api.localidades().then(setLocalidades).catch(() => {}); }, []);

  const toggleInteres = (i) => setForm((f) => ({
    ...f,
    intereses: f.intereses.includes(i) ? f.intereses.filter((x) => x !== i) : [...f.intereses, i],
  }));

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    if (form.intereses.length === 0) return setError('Elige al menos un interés.');
    setEnviando(true);
    try {
      const plan = await api.planificar({
        presupuesto: Number(form.presupuesto), dias: Number(form.dias), personas: Number(form.personas),
        intereses: form.intereses, ritmo: form.ritmo, localidad: form.localidad || null,
      });
      navigate(`/turista/itinerarios/${plan.id}`);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="contenedor ancho">
      <nav className="migas"><Link to="/">Inicio</Link> / Planificar</nav>
      <h1>Planifica tu viaje</h1>
      <p>Dinos cuánto quieres gastar, cuántos días, cuántas personas y qué te interesa. El sistema arma un plan por días sin pasarse del presupuesto.</p>
      <div className="dos-columnas planificar">
        <form className="panel d-grid gap-3 min-0" onSubmit={enviar}>
          <div className="fila-3">
            <div>
              <label className="form-label" htmlFor="p-presupuesto">Presupuesto total (S/)</label>
              <input id="p-presupuesto" type="number" min="1" className="form-control" required value={form.presupuesto}
                     onChange={(e) => setForm({ ...form, presupuesto: e.target.value })} />
              <small className="hint">Incluye hospedaje, comidas y actividades del grupo.</small>
            </div>
            <div>
              <label className="form-label" htmlFor="p-dias">Días</label>
              <input id="p-dias" type="number" min="1" max="15" className="form-control" required value={form.dias}
                     onChange={(e) => setForm({ ...form, dias: e.target.value })} />
            </div>
            <div>
              <label className="form-label" htmlFor="p-personas">Personas</label>
              <input id="p-personas" type="number" min="1" max="20" className="form-control" required value={form.personas}
                     onChange={(e) => setForm({ ...form, personas: e.target.value })} />
            </div>
          </div>
          <fieldset>
            <legend className="leyenda">Intereses (elige uno o más)</legend>
            <div className="chips">
              {INTERESES.map((i) => (
                <label key={i} className="chip"><input type="checkbox" checked={form.intereses.includes(i)} onChange={() => toggleInteres(i)} /><span>{i}</span></label>
              ))}
            </div>
          </fieldset>
          <div className="fila-2">
            <div>
              <label className="form-label" htmlFor="p-ritmo">Ritmo del viaje</label>
              <select id="p-ritmo" className="form-select" value={form.ritmo} onChange={(e) => setForm({ ...form, ritmo: e.target.value })}>
                {RITMOS.map((r) => <option key={r.valor} value={r.valor}>{r.texto}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label" htmlFor="p-localidad">Localidad preferida</label>
              <select id="p-localidad" className="form-select" value={form.localidad} onChange={(e) => setForm({ ...form, localidad: e.target.value })}>
                <option value="">Cualquiera del valle</option>
                {localidades.map((l) => <option key={l.nombre} value={l.nombre}>{l.nombre}</option>)}
              </select>
            </div>
          </div>
          <Alerta tipo="error">{error}</Alerta>
          <button className="btn btn-terra" type="submit" disabled={enviando}>
            {enviando ? 'Armando tu plan…' : 'Generar itinerario'}
          </button>
        </form>
        <aside className="panel panel-guia">
          <h2>Cómo se arma tu plan</h2>
          <ol>
            <li>Se reserva hospedaje para las noches (días − 1).</li>
            <li>El presupuesto restante se reparte en partes iguales entre los días.</li>
            <li>Cada día sugiere actividades según tus intereses y comidas locales.</li>
            <li>Se elige al poblador con menos reservas, para repartir el ingreso.</li>
          </ol>
          <p className="hint">Si el presupuesto no alcanza, el sistema te dice cuánto necesitas.</p>
          <Link className="btn btn-contorno" to="/turista/itinerarios">Ver mis itinerarios</Link>
        </aside>
      </div>
    </div>
  );
}
