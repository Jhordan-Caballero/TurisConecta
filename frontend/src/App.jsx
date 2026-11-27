// Rutas de la aplicación. Las áreas privadas exigen sesión y rol.
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import Inicio from './pages/Inicio.jsx';
import Servicios from './pages/Servicios.jsx';
import ServicioDetalle from './pages/ServicioDetalle.jsx';
import Localidades from './pages/Localidades.jsx';
import Localidad from './pages/Localidad.jsx';
import Blog from './pages/Blog.jsx';
import BlogEntrada from './pages/BlogEntrada.jsx';
import Impacto from './pages/Impacto.jsx';
import Ranking from './pages/Ranking.jsx';
import Contacto from './pages/Contacto.jsx';
import Ingresar from './pages/Ingresar.jsx';
import Registro from './pages/Registro.jsx';
import Planificar from './pages/turista/Planificar.jsx';
import Itinerarios from './pages/turista/Itinerarios.jsx';
import Itinerario from './pages/turista/Itinerario.jsx';
import MisReservas from './pages/turista/MisReservas.jsx';
import Valorar from './pages/turista/Valorar.jsx';
import PanelPoblador from './pages/poblador/PanelPoblador.jsx';
import MisServicios from './pages/poblador/MisServicios.jsx';
import ReservasRecibidas from './pages/poblador/ReservasRecibidas.jsx';
import Ingresos from './pages/poblador/Ingresos.jsx';
import NoEncontrado from './pages/NoEncontrado.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="servicios" element={<Servicios />} />
        <Route path="servicios/:id" element={<ServicioDetalle />} />
        <Route path="localidades" element={<Localidades />} />
        <Route path="localidades/:nombre" element={<Localidad />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:slug" element={<BlogEntrada />} />
        <Route path="impacto" element={<Impacto />} />
        <Route path="pobladores" element={<Ranking />} />
        <Route path="contacto" element={<Contacto />} />
        <Route path="ingresar" element={<Ingresar />} />
        <Route path="registro" element={<Registro />} />

        <Route path="turista/planificar" element={<RutaProtegida rol="turista"><Planificar /></RutaProtegida>} />
        <Route path="turista/itinerarios" element={<RutaProtegida rol="turista"><Itinerarios /></RutaProtegida>} />
        <Route path="turista/itinerarios/:id" element={<RutaProtegida rol="turista"><Itinerario /></RutaProtegida>} />
        <Route path="turista/reservas" element={<RutaProtegida rol="turista"><MisReservas /></RutaProtegida>} />
        <Route path="turista/reservas/:id/valorar" element={<RutaProtegida rol="turista"><Valorar /></RutaProtegida>} />

        <Route path="poblador" element={<RutaProtegida rol="poblador"><PanelPoblador /></RutaProtegida>} />
        <Route path="poblador/servicios" element={<RutaProtegida rol="poblador"><MisServicios /></RutaProtegida>} />
        <Route path="poblador/reservas" element={<RutaProtegida rol="poblador"><ReservasRecibidas /></RutaProtegida>} />
        <Route path="poblador/ingresos" element={<RutaProtegida rol="poblador"><Ingresos /></RutaProtegida>} />

        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
