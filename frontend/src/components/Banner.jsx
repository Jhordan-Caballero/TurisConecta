// Banner principal: titular grande a la izquierda y, a la derecha, lo que distingue a la plataforma.
import { Link } from 'react-router-dom';
import Insignia from './Iconos.jsx';

export default function Banner({ titulo, texto, acciones = [], insignias = [], claseExtra = '' }) {
  return (
    <section className={`hero ${claseExtra}`} aria-labelledby="titulo-banner">
      <div className="contenedor ancho hero-grid">
        <div className="hero-texto">
          <h1 id="titulo-banner">{titulo}</h1>
          {texto && <p>{texto}</p>}
          {acciones.length > 0 && (
            <div className="acciones">
              {acciones.map((a) => (
                <Link key={a.to} to={a.to} className={a.secundaria ? 'btn btn-contorno' : 'btn btn-terra'}>
                  {a.texto}
                </Link>
              ))}
            </div>
          )}
        </div>
        {insignias.length > 0 && (
          <div className="hero-insignias">
            {insignias.map((i) => <Insignia key={i.texto} nombre={i.icono} texto={i.texto} />)}
          </div>
        )}
      </div>
    </section>
  );
}
