// Inicio: cada rol ve una portada distinta (visitante, turista o poblador).
import { useAuth } from '../context/AuthContext.jsx';
import InicioVisitante from './inicio/InicioVisitante.jsx';
import InicioTurista from './inicio/InicioTurista.jsx';
import InicioPoblador from './inicio/InicioPoblador.jsx';

export default function Inicio() {
  const { usuario, cargando } = useAuth();
  if (cargando) return <p className="contenedor py-5">Cargando…</p>;
  if (usuario?.rol === 'poblador') return <InicioPoblador />;
  if (usuario?.rol === 'turista') return <InicioTurista />;
  return <InicioVisitante />;
}
