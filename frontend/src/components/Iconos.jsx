// Íconos de línea dentro de un círculo durazno (mismo lenguaje visual en todo el sitio).
const TRAZOS = {
  Hospedaje: (<><path d="M8 24 L24 10 L40 24" /><path d="M12 22 V38 H36 V22" /><path d="M21 38 V29 H27 V38" /><path d="M32 12 V18" /></>),
  Guiado: (<><path d="M24 6 V42" /><path d="M24 10 H37 L41 14 L37 18 H24" /><path d="M24 24 H11 L7 28 L11 32 H24" /><path d="M16 42 H32" /></>),
  Gastronomía: (<><path d="M9 21 H39 C39 32 33 38 24 38 C15 38 9 32 9 21Z" /><path d="M7 21 H41" /><path d="M18 14 C15 11 18 8 16 5" /><path d="M25 14 C22 11 25 8 23 5" /><path d="M32 14 C29 11 32 8 30 5" /></>),
  Actividad: (<><path d="M4 38 L16 18 L23 28 L30 14 L44 38Z" /><path d="M27 20 L30 14 L33 20" /><circle cx="37" cy="10" r="3" /></>),
  Artesanía: (<><path d="M24 5 L43 24 L24 43 L5 24Z" /><path d="M24 13 L35 24 L24 35 L13 24Z" /><path d="M24 20 L28 24 L24 28 L20 24Z" /></>),
  directo: (<><path d="M24 38 C10 29 6 21 10 15 C14 10 21 11 24 17 C27 11 34 10 38 15 C42 21 38 29 24 38Z" /><path d="M4 30 L10 34 M44 30 L38 34" /></>),
  precio: (<><circle cx="24" cy="24" r="16" /><path d="M24 12 V36" /><path d="M30 18 C28 15 18 15 18 20 C18 26 30 22 30 28 C30 33 20 33 18 30" /></>),
  cupos: (<><rect x="8" y="10" width="32" height="30" rx="4" /><path d="M8 19 H40" /><path d="M16 6 V13 M32 6 V13" /><path d="M17 29 L22 34 L31 24" /></>),
  ruta: (<><circle cx="12" cy="36" r="4" /><circle cx="36" cy="12" r="4" /><path d="M16 36 H28 C36 36 36 26 28 26 H20 C12 26 12 16 20 16 H32" /></>),
  hoja: (<><path d="M10 38 C8 22 18 10 38 8 C40 28 30 38 10 38Z" /><path d="M10 38 L28 20" /></>),
  estrella: (<><path d="M24 6 L29 18 L42 19 L32 28 L35 41 L24 34 L13 41 L16 28 L6 19 L19 18Z" /></>),
  mas: (<><path d="M24 10 V38 M10 24 H38" /></>),
  panel: (<><rect x="7" y="8" width="15" height="15" rx="3" /><rect x="26" y="8" width="15" height="9" rx="3" /><rect x="26" y="21" width="15" height="19" rx="3" /><rect x="7" y="27" width="15" height="13" rx="3" /></>),
  mapa: (<><path d="M6 12 L17 8 L31 12 L42 8 V36 L31 40 L17 36 L6 40Z" /><path d="M17 8 V36 M31 12 V40" /></>),
};

export function Icono({ nombre, tam = 48 }) {
  return (
    <svg viewBox="0 0 48 48" width={tam} height={tam} fill="none" stroke="currentColor" strokeWidth="1.6"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {TRAZOS[nombre] || TRAZOS.estrella}
    </svg>
  );
}

// Círculo durazno con el ícono y un rótulo debajo. Si recibe "to", es un enlace.
export default function Insignia({ nombre, texto, sub, to, Enlace }) {
  const cuerpo = (
    <>
      <span className="insignia-circulo"><Icono nombre={nombre} tam={44} /></span>
      <span className="insignia-texto">{texto}</span>
      {sub && <span className="insignia-sub">{sub}</span>}
    </>
  );
  return to && Enlace ? <Enlace to={to} className="insignia">{cuerpo}</Enlace> : <div className="insignia">{cuerpo}</div>;
}
