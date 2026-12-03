import { useState } from 'react';
import { Check, Plus, Trash2, CalendarClock } from 'lucide-react';
import { formatARS } from '@/utils/fluxoUtils';

export default function TabFijos({ fijos, onAgregarFijo, onToggleFijo, onEliminarFijo }) {
  const [nombre, setNombre] = useState('');
  const [monto, setMonto] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const montoNum = Number(monto);
    if (!nombre.trim() || isNaN(montoNum) || montoNum <= 0) return;

    onAgregarFijo({
      id: Date.now(),
      nombre: nombre.trim(),
      monto: montoNum,
      pagado: false,
    });
    setNombre('');
    setMonto('');
  };

  const pendientes = fijos.filter((f) => !f.pagado);
  const totalPendiente = pendientes.reduce((acc, f) => acc + f.monto, 0);

  return (
    <main className="form-col">
      <section className="fluxy-hero-card hero-compact">
        <div className="hero-icon-badge">
          <CalendarClock size={32} strokeWidth={2.2} />
        </div>
        <div className="fluxy-hero-left">
          <span className="fluxy-eyebrow">Fijos pendientes del mes</span>
          <div className="fluxy-hero-amount">{formatARS(totalPendiente)}</div>
          <span className="fluxy-hero-subline">
            {pendientes.length}{' '}
            {pendientes.length === 1 ? 'compromiso por cubrir' : 'compromisos por cubrir'}
          </span>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="card form-col">
        <h3 className="card-title">Agregar gasto fijo</h3>
        <div className="grid-2">
          <input
            type="text"
            placeholder="Ej: Alquiler, Internet..."
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Monto ($)"
            min="1"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn-primary btn-with-icon">
          <Plus size={18} strokeWidth={2.4} />
          Apartar gasto fijo
        </button>
      </form>

      <section className="bento-rows" aria-label="Listado de gastos fijos">
        {fijos.length === 0 ? (
          <div className="card">
            <p className="empty">No tenés gastos fijos cargados todavía.</p>
          </div>
        ) : (
          fijos.map((f) => (
            <div
              key={f.id}
              className={`bento-row ${f.pagado ? 'bento-row--mint' : 'bento-row--amber'}`}
            >
              <button
                type="button"
                className="bento-dot bento-dot-btn"
                onClick={() => onToggleFijo(f.id)}
                title={f.pagado ? 'Marcar como pendiente' : 'Marcar como pagado'}
                aria-label={f.pagado ? 'Marcar como pendiente' : 'Marcar como pagado'}
              >
                <Check size={19} strokeWidth={f.pagado ? 2.8 : 1.8} />
              </button>

              <div className="bento-info">
                <span className={`bento-title ${f.pagado ? 'bento-title--done' : ''}`}>
                  {f.nombre}
                </span>
                <span className="bento-sub">{f.pagado ? 'Pagado' : 'Pendiente de pago'}</span>
              </div>

              <div className="bento-chip-group">
                <span className={`bento-chip ${f.pagado ? 'pos' : ''}`}>
                  {formatARS(f.monto)}
                </span>
                <button
                  type="button"
                  className="btn-icon"
                  onClick={() => onEliminarFijo(f.id)}
                  title="Eliminar fijo"
                  aria-label="Eliminar fijo"
                >
                  <Trash2 size={16} strokeWidth={2.2} />
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </main>
  );
}