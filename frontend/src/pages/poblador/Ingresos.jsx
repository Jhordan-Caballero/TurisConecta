// Reporte de ingresos (gráfico Recharts), demanda mensual con pandas y descargas CSV/Excel.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api, mensajeError } from '../../services/api.js';
import { soles } from '../../constants.js';
import Alerta from '../../components/Alerta.jsx';

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function descargarArchivo(blob, nombre) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Ingresos() {
  const [reporte, setReporte] = useState(null);
  const [demanda, setDemanda] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.ingresos().then(setReporte).catch(() => setError('No se pudo cargar el reporte.'));
    api.demanda().then(setDemanda).catch(() => {});
  }, []);

  const descargar = async (ruta, nombre) => {
    try {
      descargarArchivo(await api.descargar(ruta), nombre);
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  if (!reporte) return <div className="contenedor py-5"><Alerta tipo="error">{error}</Alerta>Cargando…</div>;
  const porMes = Object.entries(reporte.por_mes).map(([mes, monto]) => ({
    mes: MESES[Number(mes.slice(5, 7)) - 1], Ingreso: monto,
  }));
  const filasDemanda = demanda
    ? demanda.meses.map((m, k) => ({ mes: MESES[m - 1], reservas: demanda.reservas[k], ingreso: demanda.ingreso[k], alta: demanda.temporada_alta.includes(m) }))
    : [];

  return (
    <div className="contenedor">
      <nav className="migas"><Link to="/">Inicio</Link> / <Link to="/poblador">Mi panel</Link> / Ingresos</nav>
      <h1>Reporte de ingresos</h1>
      <Alerta tipo="error">{error}</Alerta>
      <div className="kpis">
        <div className="kpi"><b>{soles(reporte.total)}</b><span>total cobrado</span></div>
        <div className="kpi"><b>{reporte.reservas}</b><span>reservas pagadas</span></div>
        <div className="kpi"><b>{soles(reporte.impacto.comunidad)}</b><span>queda en tu bolsillo</span></div>
      </div>
      <div className="d-flex gap-2 my-3">
        <button className="btn btn-terra" onClick={() => descargar('ingresos.csv', 'reservas.csv')}>Descargar CSV</button>
        <button className="btn btn-contorno" onClick={() => descargar('ingresos.xlsx', 'reservas.xlsx')}>Descargar Excel</button>
      </div>
      <div className="dos">
        <section className="panel">
          <h2>Ingresos por mes</h2>
          {porMes.length ? (
            <div style={{ width: '100%', height: 260 }}><ResponsiveContainer>
              <BarChart data={porMes}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="mes" /><YAxis />
                <Tooltip formatter={(v) => soles(v)} /><Bar dataKey="Ingreso" fill="#3f5e47" /></BarChart>
            </ResponsiveContainer></div>
          ) : <p>Aún no hay ingresos registrados.</p>}
        </section>
        <section className="panel">
          <h2>Por tipo de servicio</h2>
          <ul>
            {Object.entries(reporte.por_categoria).map(([cat, monto]) => <li key={cat}>{cat}: {soles(monto)}</li>)}
            {Object.keys(reporte.por_categoria).length === 0 && <li>Sin datos.</li>}
          </ul>
        </section>
      </div>
      <section className="seccion">
        <h2>Demanda por mes (análisis con pandas)</h2>
        <p className="hint">Un mes es <strong>temporada alta</strong> si supera 1,2 veces el promedio mensual de reservas y tiene al menos 3.</p>
        <div className="tabla-wrap"><table className="tabla">
          <thead><tr><th>Mes</th><th>Reservas</th><th>Ingreso</th><th>Señal</th></tr></thead>
          <tbody>
            {filasDemanda.map((f) => (
              <tr key={f.mes}><td>{f.mes}</td><td>{f.reservas}</td><td>{soles(f.ingreso)}</td><td>{f.alta ? 'Temporada alta' : ''}</td></tr>
            ))}
          </tbody>
        </table></div>
      </section>
    </div>
  );
}
