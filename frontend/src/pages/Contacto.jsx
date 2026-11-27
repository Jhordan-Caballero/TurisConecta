// Contacto: formulario validado en la API, datos de contacto, redes y preguntas frecuentes.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, mensajeError } from '../services/api.js';
import { CONTACTO, ENLACES_EXTERNOS } from '../constants.js';
import Alerta from '../components/Alerta.jsx';
import Redes from '../components/Redes.jsx';

const vacio = { nombre: '', email: '', asunto: 'Consulta general', mensaje: '' };

export default function Contacto() {
  const [form, setForm] = useState(vacio);
  const [estado, setEstado] = useState({ tipo: '', texto: '' });
  const enviar = async (e) => {
    e.preventDefault();
    try {
      const r = await api.contacto(form);
      setEstado({ tipo: 'ok', texto: r.mensaje });
      setForm(vacio);
    } catch (err) {
      setEstado({ tipo: 'error', texto: mensajeError(err) });
    }
  };
  const set = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / Contacto</nav>
      <h1>Contáctanos</h1>
      <div className="dos-columnas">
        <form className="panel d-grid gap-2" onSubmit={enviar}>
          <label className="form-label" htmlFor="c-nombre">Nombre</label>
          <input id="c-nombre" className="form-control" required value={form.nombre} onChange={set('nombre')} autoComplete="name" />
          <label className="form-label" htmlFor="c-email">Correo</label>
          <input id="c-email" type="email" className="form-control" required value={form.email} onChange={set('email')} autoComplete="email" />
          <label className="form-label" htmlFor="c-asunto">Motivo</label>
          <select id="c-asunto" className="form-select" value={form.asunto} onChange={set('asunto')}>
            {['Consulta general', 'Quiero ofrecer mis servicios', 'Problema con una reserva', 'Sugerencia'].map((a) => <option key={a}>{a}</option>)}
          </select>
          <label className="form-label" htmlFor="c-mensaje">Mensaje</label>
          <textarea id="c-mensaje" className="form-control" rows="5" required minLength="10" value={form.mensaje} onChange={set('mensaje')} />
          <small className="hint">Mínimo 10 caracteres.</small>
          <button className="btn btn-terra" type="submit">Enviar mensaje</button>
          <Alerta tipo={estado.tipo === 'ok' ? 'ok' : 'error'}>{estado.texto}</Alerta>
        </form>
        <aside className="panel">
          <h2>Información de contacto</h2>
          <ul className="sin-punto">
            <li>{CONTACTO.direccion}</li><li>{CONTACTO.telefono}</li>
            <li>{CONTACTO.correo}</li><li>{CONTACTO.horario}</li>
          </ul>
          <h3>Síguenos</h3>
          <Redes />
          <h3 className="mt-3">Enlaces externos</h3>
          <ul>{ENLACES_EXTERNOS.map((e) => <li key={e.url}><a href={e.url} target="_blank" rel="noopener noreferrer">{e.texto} ↗</a></li>)}</ul>
        </aside>
      </div>
      <section className="seccion">
        <h2>Preguntas frecuentes</h2>
        <details className="faq-item"><summary>¿Cómo se paga una reserva?</summary><p>El pago se coordina con el poblador. El precio final ya incluye temporada y descuentos por grupo.</p></details>
        <details className="faq-item"><summary>¿Puedo cancelar?</summary><p>Sí, mientras la reserva esté pendiente o confirmada y no haya empezado.</p></details>
        <details className="faq-item"><summary>¿Cómo ofrezco mis servicios?</summary><p>Crea una cuenta de poblador, indica tu localidad y publica tus servicios desde tu panel.</p></details>
      </section>
    </div>
  );
}
