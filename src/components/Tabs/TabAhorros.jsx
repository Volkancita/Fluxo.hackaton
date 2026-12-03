import { useState } from 'react';
import {
  PiggyBank,
  Plus,
  ArrowDownToLine,
  ArrowUpFromLine,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { formatARS } from '@/utils/fluxoUtils';

export default function TabAhorros({
  ahorros,
  saldoDisponible,
  quedaHoy = 0,
  onCrearMeta,
  onMoverAhorro,
  onEliminarMeta,
}) {
  const [nombre, setNombre] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [montoMovimiento, setMontoMovimiento] = useState({});

  const handleCrear = (e) => {
    e.preventDefault();
    const objNum = Number(objetivo);
    if (!nombre.trim() || isNaN(objNum) || objNum <= 0) return;

    onCrearMeta({
      id: Date.now(),
      nombre: nombre.trim(),
      objetivo: objNum,
      actual: 0,
    });
    setNombre('');
    setObjetivo('');
  };

  const totalAhorrado = ahorros.reduce((acc, a) => acc + a.actual, 0);
  const puedeAhorrarHoy = quedaHoy > 0 && quedaHoy <= saldoDisponible;

  return (
    <main className="form-col">
      <section className="section-hero">
        <div className="hero-icon-badge">
          <PiggyBank size={32} strokeWidth={2.2} />
        </div>
        <span className="section-hero-eyebrow">Total protegido en metas</span>
        <div className="section-hero-amount">{formatARS(totalAhorrado)}</div>
        <span className="section-hero-subline">
          Cupo libre hoy: <strong>{formatARS(quedaHoy)}</strong> • Mes:{' '}
          {formatARS(Math.max(0, saldoDisponible))}
        </span>
      </section>

      <form onSubmit={handleCrear} className="card form-col">
        <h3 className="card-title">Nueva meta de ahorro</h3>
        <div className="grid-2">
          <input
            type="text"
            placeholder="Ej: Fondo de emergencia"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Objetivo ($)"
            min="1"
            value={objetivo}
            onChange={(e) => setObjetivo(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn-primary btn-with-icon">
          <Plus size={18} strokeWidth={2.4} />
          Crear alcancía
        </button>
      </form>

      <section className="bento-rows" aria-label="Metas de ahorro">
        {ahorros.length === 0 ? (
          <div className="card">
            <p className="empty">
              Creá tu primera alcancía para separar plata sin mezclarla con el gasto diario.
            </p>
          </div>
        ) : (
          ahorros.map((meta) => {
            const pct = Math.min(100, Math.round((meta.actual / meta.objetivo) * 100));
            const val = montoMovimiento[meta.id] || '';

            return (
              <div key={meta.id} className="card form-col">
                <div className="bento-row bento-row--sky bento-row--flat">
                  <span className="bento-dot">
                    <PiggyBank size={20} strokeWidth={2.2} />
                  </span>
                  <div className="bento-info">
                    <span className="bento-title">{meta.nombre}</span>
                    <span className="bento-sub">
                      Meta: {formatARS(meta.objetivo)} ({pct}%)
                    </span>
                  </div>
                  <div className="bento-chip-group">
                    <span className="bento-chip pos">{formatARS(meta.actual)}</span>
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => onEliminarMeta(meta.id)}
                      title="Eliminar meta"
                      aria-label="Eliminar meta"
                    >
                      <Trash2 size={16} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>

                <div className="daily-meter-track">
                  <div className="daily-meter-fill" style={{ width: `${pct}%` }} />
                </div>

                {/* Acción rápida: Enviar el disponible de hoy al ahorro */}
                {puedeAhorrarHoy && (
                  <button
                    type="button"
                    className="btn-secondary btn-with-icon"
                    onClick={() => onMoverAhorro(meta.id, quedaHoy, 'depositar')}
                  >
                    <Sparkles size={16} strokeWidth={2.3} />
                    Guardar disponible de hoy ({formatARS(quedaHoy)})
                  </button>
                )}

                <div className="savings-actions-row">
                  <input
                    type="number"
                    placeholder="Otro monto ($)"
                    min="1"
                    value={val}
                    onChange={(e) =>
                      setMontoMovimiento((prev) => ({ ...prev, [meta.id]: e.target.value }))
                    }
                  />
                  <button
                    type="button"
                    className="btn-primary btn-square"
                    title="Guardar en meta"
                    onClick={() => {
                      const n = Number(val);
                      if (n > 0 && n <= saldoDisponible) {
                        onMoverAhorro(meta.id, n, 'depositar');
                        setMontoMovimiento((prev) => ({ ...prev, [meta.id]: '' }));
                      }
                    }}
                  >
                    <ArrowDownToLine size={17} strokeWidth={2.3} />
                  </button>
                  <button
                    type="button"
                    className="btn-secondary btn-square"
                    title="Retirar a saldo"
                    onClick={() => {
                      const n = Number(val);
                      if (n > 0 && n <= meta.actual) {
                        onMoverAhorro(meta.id, n, 'retirar');
                        setMontoMovimiento((prev) => ({ ...prev, [meta.id]: '' }));
                      }
                    }}
                  >
                    <ArrowUpFromLine size={17} strokeWidth={2.3} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>
    </main>
  );
}