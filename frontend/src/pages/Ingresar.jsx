// Inicio de sesión. Después vuelve a la página que el usuario intentaba abrir.
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { mensajeError } from '../services/api.js';
import Alerta from '../components/Alerta.jsx';

export default function Ingresar() {
  const { ingresar } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', clave: '' });
  const [error, setError] = useState('');

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const usuario = await ingresar(form.email, form.clave);
      const destino = location.state?.desde || (usuario.rol === 'poblador' ? '/poblador' : '/turista/planificar');
      navigate(destino, { replace: true });
    } catch (err) {
      setError(mensajeError(err, 'No pudimos iniciar sesión.'));
    }
  };

  return (
    <div className="contenedor form-angosto">
      <h1>Iniciar sesión</h1>
      <form className="panel d-grid gap-2" onSubmit={enviar}>
        <label className="form-label" htmlFor="l-email">Correo</label>
        <input id="l-email" type="email" className="form-control" required autoComplete="email"
               value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label className="form-label" htmlFor="l-clave">Contraseña</label>
        <input id="l-clave" type="password" className="form-control" required autoComplete="current-password"
               value={form.clave} onChange={(e) => setForm({ ...form, clave: e.target.value })} />
        <button className="btn btn-terra" type="submit">Entrar</button>
        <Alerta tipo="error">{error}</Alerta>
        <p className="hint mb-0">Cuentas de demostración: turista@demo.pe o juana@demo.pe (clave demo1234).</p>
        <p className="hint mb-0">¿Aún no tienes cuenta? <Link to="/registro">Regístrate</Link>.</p>
      </form>
    </div>
  );
}
