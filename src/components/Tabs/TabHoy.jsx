import {
  ArrowUpRight,
  ArrowDownLeft,
  PiggyBank,
  X,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatARS } from '@/utils/fluxoUtils';
import QuickExpenseForm from './QuickExpenseForm';
import FluxyBuddy, { useFluxyMood } from './FluxyBuddy';

export default function TabHoy({
  margenDiario,
  disponible,
  fijosPendientes,
  diasRestantes,
  gastadoHoy,
  ahorradoHoy = 0,
  consumidoHoy = gastadoHoy,
  gastadoMes,
  quedaHoy,
  excesoHoy,
  pctRestante,
  movimientos,
  onAgregarGastos,
  onEliminarMovimiento,
}) {
  const margenAgotado = margenDiario > 0 && quedaHoy === 0;
  const mood = useFluxyMood({
    pctRestante,
    quedaHoy,
    disponible,
    gastadoHoy: consumidoHoy,
  });

  const heroStateClass = margenAgotado
    ? 'is-shield'
    : pctRestante < 20
    ? 'is-cautious'
    : '';

  return (
    <main className="form-col">
      {/* 1. Hero Fintech con Disponible para gastar hoy como cifra principal */}
      <section className={`fluxy-hero-card ${heroStateClass}`}>
        <div className="fluxy-hero-top">
          <div className="fluxy-hero-left">
            <span className="fluxy-eyebrow">
              <Sparkles size={13} strokeWidth={2.5} />
              Disponible para gastar hoy
            </span>
            <div className="fluxy-hero-amount">{formatARS(quedaHoy)}</div>
            <span className="fluxy-hero-subline">
              {disponible < 0
                ? `Fijos superan saldo por ${formatARS(Math.abs(disponible))}`
                : ahorradoHoy > 0
                ? `Margen diario: ${formatARS(margenDiario)} • Ahorrado: ${formatARS(ahorradoHoy)}`
                : `Margen diario: ${formatARS(margenDiario)} • Gastado: ${formatARS(gastadoHoy)}`}
            </span>
          </div>

          <FluxyBuddy mood={mood} pctRestante={pctRestante} />
        </div>

        <div className="fluxy-hero-footer">
          <p className="fluxy-footer-text">{mood.text}</p>
          <span className="fluxy-days-pill">
            {diasRestantes} {diasRestantes === 1 ? 'día' : 'días'}
          </span>
        </div>
      </section>

      {/* 2. Banner Bento de Cupo Completado / Modo Escudo */}
      {margenAgotado && (
        <div className="shield-status-card" role="status">
          <div className="shield-status-icon">
            <ShieldCheck size={23} strokeWidth={2.4} />
          </div>
          <div className="shield-status-body">
            <span className="shield-status-title">Cupo diario completado</span>
            <span className="shield-status-desc">
              {excesoHoy > 0
                ? `Exceso de ${formatARS(excesoHoy)} absorbido en los próximos días.`
                : 'Usaste o ahorraste el 100% de hoy. Cualquier extra se recalcula automáticamente.'}
            </span>
          </div>
          <span className="shield-status-badge">
            {excesoHoy > 0 ? `-${formatARS(excesoHoy)}` : '100% usado'}
          </span>
        </div>
      )}

      {/* 3. Libre real del mes + Fijos pendientes */}
      <section className="overview-card">
        <div className="overview-header">Resumen de cuenta</div>
        <div className="overview-split">
          <div className="overview-col">
            <span className="overview-col-label">Libre real del mes</span>
            <span className="overview-col-val accent">
              {formatARS(Math.max(0, disponible))}
            </span>
          </div>
          <div className="overview-col">
            <span className="overview-col-label">Fijos pendientes</span>
            <span className="overview-col-val">{formatARS(fijosPendientes)}</span>
          </div>
        </div>

        <div className="daily-meter">
          <div className="daily-meter-top">
            <span>
              Hoy usaste <strong>{formatARS(consumidoHoy)}</strong>
            </span>
            <span>
              Margen restante: <strong>{pctRestante}%</strong>
            </span>
          </div>
          <div className="daily-meter-track">
            <div className="daily-meter-fill" style={{ width: `${pctRestante}%` }} />
          </div>
        </div>
      </section>

      {/* 4. Carga rápida de gastos */}
      <QuickExpenseForm onAgregarGastos={onAgregarGastos} />

      {/* 5. Margen diario seguro al lado de Gastado en el mes */}
      <section className="card">
        <h3 className="card-title">Tu ritmo de consumo</h3>
        <div className="grid-2">
          <div className="stat-box">
            <span className="item-meta">Margen diario seguro</span>
            <strong className="stat-value accent">{formatARS(margenDiario)}</strong>
            <span className="stat-sub">Cupo base por día</span>
          </div>
          <div className="stat-box">
            <span className="item-meta">Gastado en el mes</span>
            <strong className="stat-value">{formatARS(gastadoMes)}</strong>
            <span className="stat-sub">Consumos cotidianos</span>
          </div>
        </div>
      </section>

      {/* 6. Últimos movimientos */}
      <section className="card">
        <h3 className="card-title">Últimos movimientos</h3>
        {movimientos.length === 0 ? (
          <p className="empty">Todavía no registraste movimientos.</p>
        ) : (
          <div className="bento-rows">
            {movimientos.slice(0, 15).map((m) => {
              const isPos = m.tipo === 'ingreso' || m.tipo === 'retiro_ahorro';
              const isAhorro = m.tipo === 'ahorro' || m.tipo === 'retiro_ahorro';
              const rowTheme = isAhorro
                ? 'bento-row--sky'
                : isPos
                ? 'bento-row--mint'
                : 'bento-row--amber';

              return (
                <div key={m.id} className={`bento-row bento-row--compact ${rowTheme}`}>
                  <span className="bento-dot">
                    {isAhorro ? (
                      <PiggyBank size={19} strokeWidth={2.3} />
                    ) : isPos ? (
                      <ArrowDownLeft size={19} strokeWidth={2.4} />
                    ) : (
                      <ArrowUpRight size={19} strokeWidth={2.4} />
                    )}
                  </span>
                  <div className="bento-info">
                    <span className="bento-title">{m.descripcion}</span>
                    <span className="bento-sub">{m.fecha}</span>
                  </div>
                  <div className="bento-chip-group">
                    <span className={`bento-chip ${isPos ? 'pos' : ''}`}>
                      {isPos ? '+' : '-'}
                      {formatARS(m.monto)}
                    </span>
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => onEliminarMovimiento(m.id)}
                      title="Eliminar"
                      aria-label="Eliminar movimiento"
                    >
                      <X size={16} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}