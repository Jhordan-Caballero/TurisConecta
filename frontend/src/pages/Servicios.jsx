// Catálogo con barra lateral de filtros. Los filtros viajan en la URL (?categoria=...).
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { CATEGORIAS, INTERESES } from '../constants.js';
import TarjetaServicio from '../components/TarjetaServicio.jsx';
import Alerta from '../components/Alerta.jsx';

export default function Servicios() {
  const [params, setParams] = useSearchParams();
  const [localidades, setLocalidades] = useState([]);
  const [resultados, setResultados] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ localidad: '', categoria: '', interes: '', precio_max: '', personas: 1 });

  useEffect(() => {
    api.localidades().then(setLocalidades).catch(() => {});
  }, []);

  useEffect(() => {
    const filtros = Object.fromEntries(params.entries());
    setForm((f) => ({ ...f, ...filtros }));
    const consulta = {
      localidad: filtros.localidad || undefined,
      categoria: filtros.categoria || undefined,
      interes: filtros.interes || undefined,
      precio_max: filtros.precio_max || undefined,
      personas: Number(filtros.personas || 1),
    };
    setResultados(null);
    api.servicios(consulta).then(setResultados).catch(() => setError('No se pudieron cargar los servicios.'));
  }, [params]);

  const aplicar = (e) => {
    e.preventDefault();
    const limpio = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== '' && v !== null));
    setParams(limpio);
  };

  return (
    <div className="contenedor">
      <nav className="migas" aria-label="Ruta de navegación">
        <Link to="/">Inicio</Link> / Servicios
      </nav>
      <h1>Servicios en las comunidades</h1>
      <div className="dos-columnas">
        <aside className="barra-lateral" aria-label="Filtros de búsqueda">
          <form onSubmit={aplicar} className="d-grid gap-2">
            <h3>Filtrar</h3>
            <label className="form-label" htmlFor="f-localidad">Localidad</label>
            <select id="f-localidad" className="form-select" value={form.localidad}
                    onChange={(e) => setForm({ ...form, localidad: e.target.value })}>
              <option value="">Todas</option>
              {localidades.map((l) => <option key={l.nombre} value={l.nombre}>{l.nombre}</option>)}
            </select>
            <label className="form-label" htmlFor="f-categoria">Tipo de servicio</label>
            <select id="f-categoria" className="form-select" value={form.categoria}
                    onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
              <option value="">Todos</option>
              {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <label className="form-label" htmlFor="f-interes">Interés</label>
            <select id="f-interes" className="form-select" value={form.interes}
                    onChange={(e) => setForm({ ...form, interes: e.target.value })}>
              <option value="">Cualquiera</option>
              {INTERESES.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
            <label className="form-label" htmlFor="f-precio">Precio máximo (S/)</label>
            <input id="f-precio" type="number" min="1" step="5" className="form-control" value={form.precio_max}
                   onChange={(e) => setForm({ ...form, precio_max: e.target.value })} />
            <label className="form-label" htmlFor="f-personas">Personas</label>
            <input id="f-personas" type="number" min="1" max="20" className="form-control" value={form.personas}
                   onChange={(e) => setForm({ ...form, personas: e.target.value })} />
            <button className="btn btn-terra" type="submit">Aplicar filtros</button>
            <button className="btn btn-contorno" type="button"
                    onClick={() => setParams({})}>Limpiar</button>
          </form>
        </aside>

        <section aria-label="Resultados">
          <Alerta tipo="error">{error}</Alerta>
          {!resultados && !error && <p>Buscando…</p>}
          {resultados && <p className="hint">{resultados.length} resultado(s)</p>}
          {resultados?.length > 0 && (
            <div className="grid">{resultados.map((s) => <TarjetaServicio key={s.id} s={s} />)}</div>
          )}
          {resultados?.length === 0 && (
            <div className="panel">
              <h2>Sin resultados con esos filtros</h2>
              <p>Prueba quitando el precio máximo o cambiando la localidad. Si tu grupo es grande, revisa la cantidad de personas.</p>
              <button className="btn btn-contorno" onClick={() => setParams({})}>Ver todos los servicios</button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
