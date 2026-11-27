// Muestra la página solo a un usuario con sesión y del rol indicado.
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RutaProtegida({ rol, children }) {
  const { usuario, cargando } = useAuth();
  const location = useLocation();
  if (cargando) return <p className="contenedor py-5">Cargando…</p>;
  if (!usuario) return <Navigate to="/ingresar" replace state={{ desde: location.pathname }} />;
  if (rol && usuario.rol !== rol) return <Navigate to="/" replace />;
  return children;
}
