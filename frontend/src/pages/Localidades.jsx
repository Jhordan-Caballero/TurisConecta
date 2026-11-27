// Listado de localidades con el número de servicios de cada una.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { imagenLocalidad } from '../constants.js';

export default function Localidades() {
  const [localidades, setLocalidades] = useState([]);
  const [conteo, setConteo] = useState({});
  useEffect(() => {
    api.localidades().then(setLocalidades);
    api.servicios().then((lista) => {
      const c = {};
      lista.forEach((s) => { c[s.localidad] = (c[s.localidad] || 0) + 1; });
      setConteo(c);
    });
  }, []);
  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / Localidades</nav>
      <h1>Localidades turísticas</h1>
      <div className="grid">
        {localidades.map((l) => (
          <article key={l.nombre} className="tarjeta">
            <img src={imagenLocalidad(l.nombre)} alt={`Paisaje referencial de ${l.nombre}`} width="400" height="240" loading="lazy" referrerPolicy="no-referrer" />
            <div className="cuerpo">
              <h3>{l.nombre}</h3>
              <span className="etiqueta verde">{l.provincia}</span>
              <p>{l.descripcion}</p>
              <div className="pie-t">
                <span>{conteo[l.nombre] || 0} servicios</span>
                <Link className="btn btn-contorno btn-sm" to={`/localidades/${l.nombre}`}>Explorar</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
