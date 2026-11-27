// Valoración de una reserva completada (1 a 5 estrellas y comentario opcional).
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, mensajeError } from '../../services/api.js';
import Alerta from '../../components/Alerta.jsx';

export default function Valorar() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reserva, setReserva] = useState(null);
  const [puntaje, setPuntaje] = useState(5);
  const [comentario, setComentario] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.misReservas().then((lista) => setReserva(lista.find((r) => r.id === id) || 'no'));
  }, [id]);

  const enviar = async (e) => {
    e.preventDefault();
    try {
      await api.valorar(id, { puntaje: Number(puntaje), comentario });
      navigate('/turista/reservas', { state: { aviso: '¡Gracias por tu valoración!' } });
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  if (!reserva) return <div className="contenedor py-5">Cargando…</div>;
  if (reserva === 'no') return <div className="contenedor py-5"><Alerta tipo="error">Esa reserva no existe.</Alerta></div>;
  return (
    <div className="contenedor form-angosto">
      <nav className="migas"><Link to="/turista/reservas">Mis reservas</Link> / Valorar</nav>
      <h1>Valora tu experiencia</h1>
      <p>{reserva.servicio_titulo} con {reserva.poblador_nombre}</p>
      <form className="panel d-grid gap-3" onSubmit={enviar}>
        <fieldset>
          <legend className="form-label">Puntaje</legend>
          <div className="d-flex flex-wrap gap-3">
            {[5, 4, 3, 2, 1].map((n) => (
              <label key={n}><input type="radio" name="puntaje" value={n} checked={Number(puntaje) === n}
                                    onChange={() => setPuntaje(n)} /> {n} ★</label>
            ))}
          </div>
        </fieldset>
        <label className="form-label" htmlFor="v-comentario">Comentario (opcional)</label>
        <textarea id="v-comentario" className="form-control" rows="4" maxLength="500" value={comentario}
                  onChange={(e) => setComentario(e.target.value)} />
        <button className="btn btn-terra" type="submit">Enviar valoración</button>
        <Alerta tipo="error">{error}</Alerta>
      </form>
    </div>
  );
}
