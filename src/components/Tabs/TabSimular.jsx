import { useState } from 'react';
import {
  Calculator,
  Sparkles,
  Layers,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { formatARS } from '@/utils/fluxoUtils';

export default function TabSimular({ margenDiario, diasRestantes, onConfirmarCompra }) {
  const [nombre, setNombre] = useState('');
  const [monto, setMonto] = useState('');
  const [cuotas, setCuotas] = useState(1);

  const montoNum = Number(monto) || 0;
  const cuotasNum = Number(cuotas) || 1;
  const impactoMensual = cuotasNum > 1 ? Math.ceil(montoNum / cuotasNum) : montoNum;
  const impactoDiario = diasRestantes > 0 ? Math.ceil(impactoMensual / diasRestantes) : impactoMensual;
  const nuevoMargen = Math.max(0, margenDiario - impactoDiario);
  const superaMargen = montoNum > 0 && impactoDiario > margenDiario;

  const handleConfirmar = (e) => {
    e.preventDefault();
    if (!nombre.trim() || montoNum <= 0) return;

    onConfirmarCompra({
      nombre: nombre.trim(),
      monto: montoNum,
      cuotas: cuotasNum,
    });
    setNombre('');
    setMonto('');
    setCuotas(1);
  };

  return (
    <main className="form-col">
      <section className="section-hero">
        <div className="hero-icon-badge">
          <Calculator size={32} strokeWidth={2.2} />
        </div>
        <span className="section-hero-eyebrow">
          {montoNum > 0 ? 'Nuevo margen diario estimado' : 'Simulador de compras'}
        </span>
        <div className="section-hero-amount">
          {formatARS(montoNum > 0 ? nuevoMargen : margenDiario)}
        </div>
        <span className="section-hero-subline">
          {montoNum > 0
            ? `Impacto: -${formatARS(impactoDiario)} por día durante ${diasRestantes} ${
                diasRestantes === 1 ? 'día' : 'días'
              }`
            : 'Probá un gasto antes de hacerlo para cuidar tu margen'}
        </span>
      </section>

      <form onSubmit={handleConfirmar} className="card form-col">
        <h3 className="card-title">¿Qué querés comprar?</h3>
        <input
          type="text"
          placeholder="Ej: Zapatillas, Auriculares, Cena..."
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />

        <div className="grid-2">
          <label>
            Monto total ($)
            <input
              type="number"
              placeholder="Ej: 60000"
              min="1"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              required
            />
          </label>

          <label>
            Forma de pago
            <select value={cuotas} onChange={(e) => setCuotas(Number(e.target.value))}>
              <option value={1}>1 pago (contado)</option>
              <option value={3}>3 cuotas sin interés</option>
              <option value={6}>6 cuotas sin interés</option>
              <option value={12}>12 cuotas sin interés</option>
            </select>
          </label>
        </div>

        {montoNum > 0 && (
          <button type="submit" className="btn-primary btn-with-icon">
            <CheckCircle2 size={18} strokeWidth={2.3} />
            {cuotasNum > 1
              ? `Confirmar y apartar cuota (${formatARS(impactoMensual)}/mes)`
              : `Confirmar gasto de ${formatARS(montoNum)}`}
          </button>
        )}
      </form>

      <section className="bento-rows" aria-label="Impacto de la simulación">
        <div className={`bento-row ${superaMargen ? 'bento-row--rose' : 'bento-row--mint'}`}>
          <span className="bento-dot">
            {superaMargen ? (
              <AlertTriangle size={20} strokeWidth={2.2} />
            ) : (
              <ShieldCheck size={20} strokeWidth={2.2} />
            )}
          </span>
          <div className="bento-info">
            <span className="bento-title">
              {superaMargen ? 'Ajusta bastante tu margen' : 'Viabilidad de la compra'}
            </span>
            <span className="bento-sub">
              {montoNum === 0
                ? 'Ingresá un monto para evaluar'
                : superaMargen
                ? 'Supera tu cupo diario actual'
                : 'Entra dentro de tu ritmo diario'}
            </span>
          </div>
          <span className={`bento-chip ${superaMargen ? 'neg' : 'pos'}`}>
            {montoNum === 0 ? '—' : superaMargen ? 'Ajustado' : 'Saludable'}
          </span>
        </div>

        <div className="bento-row bento-row--sky">
          <span className="bento-dot">
            <Layers size={20} strokeWidth={2.2} />
          </span>
          <div className="bento-info">
            <span className="bento-title">
              {cuotasNum > 1 ? `Valor de cada cuota (${cuotasNum}x)` : 'Impacto este mes'}
            </span>
            <span className="bento-sub">
              {cuotasNum > 1 ? 'Se suma a tus compromisos fijos' : 'Descuento directo de tu saldo'}
            </span>
          </div>
          <span className="bento-chip">{formatARS(impactoMensual)}</span>
        </div>

        <div className="bento-row bento-row--amber">
          <span className="bento-dot">
            <Sparkles size={20} strokeWidth={2.2} />
          </span>
          <div className="bento-info">
            <span className="bento-title">Margen diario actual</span>
            <span className="bento-sub">Antes de realizar esta compra</span>
          </div>
          <span className="bento-chip">{formatARS(margenDiario)}</span>
        </div>
      </section>
    </main>
  );
}