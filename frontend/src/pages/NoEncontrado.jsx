// Página 404.
import { Link } from 'react-router-dom';

export default function NoEncontrado() {
  return (
    <section className="error-pagina">
      <h1>Error 404</h1>
      <p>No encontramos esa página.</p>
      <Link className="btn btn-terra" to="/">Volver al inicio</Link>
    </section>
  );
}
