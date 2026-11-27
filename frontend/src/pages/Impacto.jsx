// Panel de impacto con gráfico (Recharts): comunidad frente a comisión de agencia.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../services/api.js';
import { soles } from '../constants.js';

export default function Impacto() {
  const [resumen, setResumen] = useState(null);
  useEffect(() => { api.impacto().then(setResumen); }, []);
  if (!resumen) return <div className="contenedor py-5">Cargando…</div>;

  const datos = resumen.filas.map((f) => ({ localidad: f.localidad, Comunidad: f.comunidad, Agencia: f.agencia }));
  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / Impacto</nav>
      <h1>Panel de impacto en la comunidad</h1>
      <p>Cada pago de una reserva confirmada o completada se divide entre la comunidad y la comisión de una agencia tradicional (valor de referencia configurable en el servidor).</p>
      <div className="kpis">
        <div className="kpi"><b>{soles(resumen.total)}</b><span>ingreso total de reservas</span></div>
        <div className="kpi"><b>{soles(resumen.comunidad)}</b><span>queda en las comunidades</span></div>
        <div className="kpi"><b>{soles(resumen.agencia)}</b><span>sería comisión de agencia</span></div>
      </div>
      <section className="panel mt-4" aria-label="Gráfico por localidad">
        {datos.length === 0 ? <p>Aún no hay reservas pagadas para mostrar.</p> : (
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={datos}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="localidad" />
                <YAxis />
                <Tooltip formatter={(v) => soles(v)} />
                <Legend />
                <Bar dataKey="Comunidad" fill="#3f5e47" />
                <Bar dataKey="Agencia" fill="#8e2a3b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
      <div className="tabla-wrap mt-4">
        <table className="tabla">
          <caption className="hint">Detalle por localidad</caption>
          <thead><tr><th>Localidad</th><th>Total</th><th>Comunidad</th><th>Agencia</th></tr></thead>
          <tbody>
            {resumen.filas.map((f) => (
              <tr key={f.localidad}><td>{f.localidad}</td><td>{soles(f.total)}</td><td>{soles(f.comunidad)}</td><td>{soles(f.agencia)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
