// Bloque de llamado a la acción reutilizable.
import { Link } from 'react-router-dom';

export default function CTA({ titulo, texto, to, boton }) {
  return (
    <section className="seccion">
      <div className="contenedor ancho">
        <div className="cta">
          <div>
            <h2>{titulo}</h2>
            {texto && <p className="mb-0">{texto}</p>}
          </div>
          <Link to={to} className="btn btn-oro">{boton}</Link>
        </div>
      </div>
    </section>
  );
}
