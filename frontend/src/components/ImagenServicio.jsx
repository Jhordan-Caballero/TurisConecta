// Imagen de un servicio: usa el enlace de internet que puso el poblador y,
// si no hay o no carga, muestra la ilustración de su categoría.
import { useEffect, useState } from 'react';
import { imagenDe } from '../constants.js';

export default function ImagenServicio({ src, categoria, alt, className = '', width = 400, height = 240, eager = false }) {
  const [fallo, setFallo] = useState(false);
  useEffect(() => { setFallo(false); }, [src]);
  const usar = src && !fallo ? src : imagenDe(categoria);
  return (
    <img
      src={usar}
      alt={alt ?? `Imagen de ${categoria}`}
      className={className}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFallo(true)}
    />
  );
}
