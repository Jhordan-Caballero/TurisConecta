// Tarjeta de servicio: se usa en el inicio, el catálogo y la localidad.
// Si el servicio es del poblador que tiene la sesión abierta, ofrece editarlo.
import { Link } from 'react-router-dom';
import { soles } from '../constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import ImagenServicio from './ImagenServicio.jsx';

export default function TarjetaServicio({ s }) {
  const { usuario } = useAuth();
  const esMio = usuario?.rol === 'poblador' && usuario.id === s.poblador_id;
  return (
    <article className="tarjeta tarjeta-servicio">
      <Link to={`/servicios/${s.id}`} className="tarjeta-foto" tabIndex={-1} aria-hidden="true">
        <ImagenServicio src={s.imagen} categoria={s.categoria} alt="" />
        <span className="etiqueta flotante">{s.categoria}</span>
        <span className="precio-flotante">{soles(s.precio)}</span>
      </Link>
      <div className="cuerpo">
        <h3><Link to={`/servicios/${s.id}`}>{s.titulo}</Link></h3>
        <p className="lugar">{s.localidad} · por {s.poblador_nombre}</p>
        <p>{s.descripcion?.slice(0, 100)}{s.descripcion?.length > 100 ? '…' : ''}</p>
        <div className="pie-t">
          <Link className="btn btn-contorno btn-sm" to={`/servicios/${s.id}`}>Ver detalle</Link>
          {esMio && <Link className="btn btn-terra btn-sm" to={`/poblador/servicios?editar=${s.id}`}>Editar</Link>}
        </div>
      </div>
    </article>
  );
}
