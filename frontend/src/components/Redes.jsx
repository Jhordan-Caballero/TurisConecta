// Botones a redes sociales (enlaces externos que se abren en otra pestaña).
import { REDES } from '../constants.js';

export default function Redes({ compacto = false }) {
  return (
    <nav className={`redes ${compacto ? 'redes-compactas' : ''}`} aria-label="Redes sociales">
      {REDES.map((r) => (
        <a key={r.nombre} className="btn-red" href={r.url} target="_blank" rel="noopener noreferrer">
          {r.nombre}
        </a>
      ))}
    </nav>
  );
}
