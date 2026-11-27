// Publicar, modificar, pausar o reactivar los servicios del poblador (con imagen de internet opcional).
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, mensajeError } from '../../services/api.js';
import { CATEGORIAS, INTERESES, esUrlImagen, soles } from '../../constants.js';
import Alerta from '../../components/Alerta.jsx';
import ImagenServicio from '../../components/ImagenServicio.jsx';

const inicial = { titulo: '', categoria: 'Gastronomía', precio: '', capacidad: '', descripcion: '', intereses: [], imagen: '' };

export default function MisServicios() {
  const [params, setParams] = useSearchParams();
  const [servicios, setServicios] = useState([]);
  const [form, setForm] = useState(inicial);
  const [editandoId, setEditandoId] = useState(null);
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });
  const formRef = useRef(null);

  const cargar = () => api.misServicios().then(setServicios).catch(() => setAviso({ tipo: 'error', texto: 'No se pudieron cargar tus servicios.' }));
  useEffect(() => { cargar(); }, []);

  const empezarEdicion = (s) => {
    setEditandoId(s.id);
    setForm({
      titulo: s.titulo, categoria: s.categoria, precio: s.precio, capacidad: s.capacidad,
      descripcion: s.descripcion || '', intereses: s.intereses || [], imagen: s.imagen || '',
    });
    setAviso({ tipo: '', texto: '' });
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setForm(inicial);
    if (params.get('editar')) setParams({});
  };

  // Llegar desde una tarjeta con "Editar" (?editar=id) abre ese servicio en el formulario.
  useEffect(() => {
    const id = params.get('editar');
    if (!id || servicios.length === 0 || editandoId === id) return;
    const s = servicios.find((x) => x.id === id);
    if (s) empezarEdicion(s);
  }, [params, servicios]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (i) => setForm((f) => ({
    ...f, intereses: f.intereses.includes(i) ? f.intereses.filter((x) => x !== i) : [...f.intereses, i],
  }));

  const guardar = async (e) => {
    e.preventDefault();
    const datos = { ...form, precio: Number(form.precio), capacidad: Number(form.capacidad), imagen: form.imagen.trim() };
    if (datos.imagen && !esUrlImagen(datos.imagen)) {
      return setAviso({ tipo: 'error', texto: 'El enlace de la imagen debe empezar con http:// o https://' });
    }
    try {
      if (editandoId) {
        await api.editarServicio(editandoId, datos);
        setAviso({ tipo: 'ok', texto: 'Cambios guardados. La ficha ya se ve actualizada.' });
      } else {
        await api.publicar(datos);
        setAviso({ tipo: 'ok', texto: 'Servicio publicado. Ya aparece en las búsquedas.' });
      }
      setEditandoId(null);
      setForm(inicial);
      if (params.get('editar')) setParams({});
      cargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeError(err) });
    }
  };

  const alternar = async (s) => {
    try {
      await api.pausarServicio(s.id, !s.activo);
      cargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeError(err) });
    }
  };

  const hayVistaPrevia = esUrlImagen(form.imagen);
  return (
    <div className="contenedor ancho">
      <nav className="migas"><Link to="/">Inicio</Link> / <Link to="/poblador">Mi panel</Link> / Servicios</nav>
      <h1>Mis servicios</h1>
      <div className="dos-columnas ancha">
        <form ref={formRef} className="panel d-grid gap-2" onSubmit={guardar}>
          <h2 className="h4 mb-0">{editandoId ? 'Modificar servicio' : 'Publicar un servicio'}</h2>
          <label className="form-label" htmlFor="s-titulo">Título</label>
          <input id="s-titulo" className="form-control" required minLength="5" maxLength="120" value={form.titulo}
                 onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
          <label className="form-label" htmlFor="s-categoria">Categoría</label>
          <select id="s-categoria" className="form-select" value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
          <div className="fila-2">
            <div>
              <label className="form-label" htmlFor="s-precio">Precio por persona (S/)</label>
              <input id="s-precio" type="number" min="1" step="0.5" className="form-control" required value={form.precio}
                     onChange={(e) => setForm({ ...form, precio: e.target.value })} />
              <small className="hint">En hospedaje, por noche.</small>
            </div>
            <div>
              <label className="form-label" htmlFor="s-capacidad">Capacidad</label>
              <input id="s-capacidad" type="number" min="1" max="100" className="form-control" required value={form.capacidad}
                     onChange={(e) => setForm({ ...form, capacidad: e.target.value })} />
            </div>
          </div>
          <fieldset>
            <legend className="leyenda">Intereses que atiende</legend>
            <div className="chips">
              {INTERESES.map((i) => (
                <label key={i} className="chip"><input type="checkbox" checked={form.intereses.includes(i)} onChange={() => toggle(i)} /><span>{i}</span></label>
              ))}
            </div>
          </fieldset>
          <label className="form-label" htmlFor="s-descripcion">Descripción</label>
          <textarea id="s-descripcion" className="form-control" rows="3" maxLength="800" value={form.descripcion}
                    onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
          <label className="form-label" htmlFor="s-imagen">Imagen (enlace de internet, opcional)</label>
          <input id="s-imagen" type="url" inputMode="url" className="form-control" maxLength="500" placeholder="https://..."
                 value={form.imagen} onChange={(e) => setForm({ ...form, imagen: e.target.value })} />
          <small className="hint">Pega el enlace directo de una foto. Si no carga, se usa la ilustración de la categoría.</small>
          <div className="vista-previa">
            <ImagenServicio src={hayVistaPrevia ? form.imagen.trim() : ''} categoria={form.categoria} alt="Vista previa de la imagen del servicio" width={400} height={240} eager />
            <span className="hint">{hayVistaPrevia ? 'Vista previa con tu enlace' : 'Vista previa por defecto'}</span>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button className="btn btn-terra" type="submit">{editandoId ? 'Guardar cambios' : 'Publicar servicio'}</button>
            {editandoId && <button className="btn btn-contorno" type="button" onClick={cancelarEdicion}>Cancelar</button>}
          </div>
          <Alerta tipo={aviso.tipo || 'info'}>{aviso.texto}</Alerta>
        </form>
        <section className="min-0">
          <div className="tabla-wrap"><table className="tabla">
            <thead><tr><th>Servicio</th><th>Precio</th><th>Cupo</th><th>Estado</th><th><span className="visually-hidden">Acciones</span></th></tr></thead>
            <tbody>
              {servicios.map((s) => (
                <tr key={s.id} className={editandoId === s.id ? 'fila-activa' : ''}>
                  <td>
                    <div className="celda-servicio">
                      <ImagenServicio src={s.imagen} categoria={s.categoria} alt="" width={64} height={48} className="miniatura" />
                      <div>{s.titulo}<br /><small className="hint">{s.categoria} · {s.localidad}</small></div>
                    </div>
                  </td>
                  <td>{soles(s.precio)}</td><td>{s.capacidad}</td>
                  <td><span className={`etiqueta ${s.activo ? 'verde' : ''}`}>{s.activo ? 'Activo' : 'Pausado'}</span></td>
                  <td>
                    <div className="d-flex flex-wrap gap-2">
                      <button className="btn btn-terra btn-sm" onClick={() => empezarEdicion(s)}>Editar</button>
                      <button className="btn btn-contorno btn-sm" onClick={() => alternar(s)}>{s.activo ? 'Pausar' : 'Reactivar'}</button>
                    </div>
                  </td>
                </tr>
              ))}
              {servicios.length === 0 && <tr><td colSpan="5">Todavía no publicas servicios.</td></tr>}
            </tbody>
          </table></div>
        </section>
      </div>
    </div>
  );
}
