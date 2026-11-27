// Mensaje de estado (éxito, error o información) junto a la acción.
export default function Alerta({ tipo = 'info', children }) {
  if (!children) return null;
  return <div className={`aviso aviso-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>{children}</div>;
}
