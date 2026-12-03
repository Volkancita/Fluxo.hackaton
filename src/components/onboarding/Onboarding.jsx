import { useState, useRef } from 'react';
import { getDefaultCobroDate, todayISO, nowLabel } from '@/utils/fluxoUtils';
import CoinBurstButton from './CoinBurstButton';

export default function Onboarding({ onComplete }) {
  const [saldo, setSaldo] = useState('');
  const [fechaCobro, setFechaCobro] = useState(getDefaultCobroDate());
  const [fijoNombre, setFijoNombre] = useState('');
  const [fijoMonto, setFijoMonto] = useState('');
  const formRef = useRef(null);

  const saldoNum = Number(saldo);
  const esValido = saldo !== '' && !isNaN(saldoNum) && saldoNum >= 0 && Boolean(fechaCobro);

  const completarOnboarding = () => {
    if (!esValido) return;

    const fijosIniciales = [];
    if (fijoNombre.trim() && Number(fijoMonto) > 0) {
      fijosIniciales.push({
        id: Date.now(),
        nombre: fijoNombre.trim(),
        monto: Number(fijoMonto),
        pagado: false,
      });
    }

    onComplete({
      saldo: saldoNum,
      fechaCobro,
      fijos: fijosIniciales,
      ahorros: [],
      movimientos:
        saldoNum > 0
          ? [
              {
                id: Date.now() + 1,
                tipo: 'ingreso',
                descripcion: 'Saldo inicial',
                monto: saldoNum,
                fecha: nowLabel(),
                fechaISO: todayISO(),
              },
            ]
          : [],
    });
  };

  const handleIntentarComenzar = () => {
    if (formRef.current && !formRef.current.reportValidity()) return;
    completarOnboarding();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    completarOnboarding();
  };

  return (
    <div className="onboarding-screen">
      <div className="onboarding-waves" aria-hidden="true">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path
            fill="rgba(255, 255, 255, 0.12)"
            d="M0,160L80,170.7C160,181,320,203,480,192C640,181,800,139,960,138.7C1120,139,1280,181,1360,202.7L1440,224L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"
          />
          <path
            fill="rgba(255, 255, 255, 0.18)"
            d="M0,224L120,208C240,192,480,160,720,165.3C960,171,1200,213,1320,234.7L1440,256L1440,320L1320,320C1200,320,960,320,720,320C480,320,240,320,120,320L0,320Z"
          />
        </svg>
      </div>

      <div className="onboarding-content">
        <div className="onboarding-brand">
          <div className="brand-square" aria-hidden="true">
            <svg width="46" height="46" viewBox="0 0 48 48" fill="none">
              <defs>
                <linearGradient id="fluxoGrad" x1="6" y1="8" x2="42" y2="40" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#064e3b" />
                  <stop offset="0.55" stopColor="#059669" />
                  <stop offset="1" stopColor="#34d399" />
                </linearGradient>
              </defs>
              <path
                d="M7 18C12 11 19 11 24 18C29 25 36 25 41 18"
                stroke="url(#fluxoGrad)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M7 30C12 23 19 23 24 30C29 37 36 37 41 30"
                stroke="url(#fluxoGrad)"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <h1 className="onboarding-title">Fluxo</h1>
          <p className="onboarding-tagline">Tu margen diario seguro, sin cuentas difíciles</p>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="onboarding-card">
          <label>
            ¿Con cuánta plata contás hoy? ($)
            <input
              type="number"
              placeholder="Ej: 450000"
              min="0"
              value={saldo}
              onChange={(e) => setSaldo(e.target.value)}
              required
            />
          </label>

          <label>
            ¿Cuándo volvés a cobrar?
            <input
              type="date"
              min={todayISO()}
              value={fechaCobro}
              onChange={(e) => setFechaCobro(e.target.value)}
              required
            />
          </label>

          <div className="onboarding-optional">
            <span className="optional-label">Opcional: apartar un gasto fijo ya</span>
            <div className="grid-2">
              <input
                type="text"
                placeholder="Ej: Alquiler"
                value={fijoNombre}
                onChange={(e) => setFijoNombre(e.target.value)}
              />
              <input
                type="number"
                placeholder="Monto ($)"
                min="0"
                value={fijoMonto}
                onChange={(e) => setFijoMonto(e.target.value)}
              />
            </div>
          </div>

          <CoinBurstButton
            disabled={!esValido}
            onTrigger={handleIntentarComenzar}
          >
            Calcular mi margen
          </CoinBurstButton>
        </form>
      </div>
    </div>
  );
}