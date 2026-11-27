// Registro de turista o poblador. El poblador debe indicar su localidad.
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api, mensajeError } from '../services/api.js';
import Alerta from '../components/Alerta.jsx';

const inicial = { nombre: '', email: '', clave: '', rol: 'turista', localidad: '', telefono: '', bio: '' };

export default function Registro() {
  const { registrar } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(inicial);
  const [localidades, setLocalidades] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => { api.localidades().then(setLocalidades).catch(() => {}); }, []);

  const set = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    const datos = { ...form, localidad: form.localidad || null };
    try {
      const usuario = await registrar(datos);
      navigate(usuario.rol === 'poblador' ? '/poblador' : '/turista/planificar', { replace: true });
    } catch (err) {
      setError(mensajeError(err, 'No pudimos crear la cuenta.'));
    }
  };

  return (
    <div className="contenedor form-angosto">
      <h1>Crear cuenta</h1>
      <form className="panel d-grid gap-2" onSubmit={enviar}>
        <fieldset>
          <legend className="h6">¿Cómo usarás TurisConecta?</legend>
          <div className="d-flex gap-3">
            <label><input type="radio" name="rol" value="turista" checked={form.rol === 'turista'} onChange={set('rol')} /> Soy turista</label>
            <label><input type="radio" name="rol" value="poblador" checked={form.rol === 'poblador'} onChange={set('rol')} /> Soy poblador o artesano</label>
          </div>
        </fieldset>
        <label className="form-label" htmlFor="g-nombre">Nombre completo</label>
        <input id="g-nombre" className="form-control" required minLength="3" value={form.nombre} onChange={set('nombre')} autoComplete="name" />
        <label className="form-label" htmlFor="g-email">Correo</label>
        <input id="g-email" type="email" className="form-control" required value={form.email} onChange={set('email')} autoComplete="email" />
        <label className="form-label" htmlFor="g-clave">Contraseña</label>
        <input id="g-clave" type="password" className="form-control" required minLength="8" value={form.clave} onChange={set('clave')} autoComplete="new-password" />
        <small className="hint">Mínimo 8 caracteres.</small>
        <label className="form-label" htmlFor="g-telefono">Teléfono (opcional)</label>
        <input id="g-telefono" type="tel" className="form-control" value={form.telefono} onChange={set('telefono')} />
        {form.rol === 'poblador' && (
          <>
            <label className="form-label" htmlFor="g-localidad">Localidad</label>
            <select id="g-localidad" className="form-select" required value={form.localidad} onChange={set('localidad')}>
              <option value="">Elige una</option>
              {localidades.map((l) => <option key={l.nombre} value={l.nombre}>{l.nombre}</option>)}
            </select>
          </>
        )}
        <label className="form-label" htmlFor="g-bio">Presentación (opcional)</label>
        <textarea id="g-bio" className="form-control" rows="3" value={form.bio} onChange={set('bio')} />
        <button className="btn btn-terra" type="submit">Crear cuenta</button>
        <Alerta tipo="error">{error}</Alerta>
        <p className="hint mb-0">¿Ya tienes cuenta? <Link to="/ingresar">Inicia sesión</Link>.</p>
      </form>
    </div>
  );
}
