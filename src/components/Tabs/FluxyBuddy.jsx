import { useMemo } from 'react';
import '@/styles/fluxy.css';

const MOOD_CONFIG = {
  shield: {
    type: 'shield',
    color: '#38bdf8',
    darkColor: '#0369a1',
    cheeks: '#bae6fd',
  },
  happy: {
    type: 'happy',
    color: '#34d399',
    darkColor: '#047857',
    cheeks: '#fda4af',
  },
  balanced: {
    type: 'balanced',
    color: '#10b981',
    darkColor: '#065f46',
    cheeks: '#fecdd3',
  },
  cautious: {
    type: 'cautious',
    color: '#fbbf24',
    darkColor: '#92400e',
    cheeks: '#fef3c7',
  },
};

export function useFluxyMood({ pctRestante, quedaHoy, disponible, gastadoHoy }) {
  return useMemo(() => {
    if (quedaHoy <= 0 || disponible <= 0) {
      return {
        ...MOOD_CONFIG.shield,
        text:
          disponible <= 0
            ? 'Priorizando tus fijos pendientes. Escudo activo.'
            : 'Cupo diario completado. Escudo activo para cuidar tu mes.',
      };
    }

    if (pctRestante >= 60) {
      return {
        ...MOOD_CONFIG.happy,
        text:
          gastadoHoy === 0
            ? '¡Día estrenado! Tenés todo tu margen listo.'
            : '¡Venís re bien! Tu margen de hoy sigue liviano.',
      };
    }

    if (pctRestante >= 20) {
      return {
        ...MOOD_CONFIG.balanced,
        text: 'Ritmo estable. Todavía queda margen disponible hoy.',
      };
    }

    return {
      ...MOOD_CONFIG.cautious,
      text: 'Queda poco margen hoy. Cuidemos los últimos pesos.',
    };
  }, [pctRestante, quedaHoy, disponible, gastadoHoy]);
}

function FluxyFace({ type }) {
  if (type === 'shield') {
    return (
      <>
        <path d="M15,17 L21,19" stroke="#0c4a6e" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M29,19 L35,17" stroke="#0c4a6e" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="18" cy="20" r="2.2" fill="#0c4a6e" />
        <circle cx="32" cy="20" r="2.2" fill="#0c4a6e" />
        <path
          d="M22,25 Q25,23.5 28,25"
          stroke="#0c4a6e"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </>
    );
  }

  if (type === 'happy') {
    return (
      <>
        <path d="M15,19 Q18,15 21,19" stroke="#064e3b" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M29,19 Q32,15 35,19" stroke="#064e3b" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path
          d="M22,23 Q25,27 28,23"
          fill="#991b1b"
          stroke="#064e3b"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </>
    );
  }

  if (type === 'balanced') {
    return (
      <>
        <circle cx="18" cy="18" r="3.4" fill="#064e3b" />
        <circle cx="17" cy="17" r="1.2" fill="#ffffff" />
        <circle cx="32" cy="18" r="3.4" fill="#064e3b" />
        <circle cx="31" cy="17" r="1.2" fill="#ffffff" />
        <path d="M22,23 Q25,25 28,23" stroke="#064e3b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </>
    );
  }

  return (
    <>
      <path d="M15,17 L21,19" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
      <path d="M29,19 L35,17" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
      <circle cx="18" cy="20" r="2.4" fill="#78350f" />
      <circle cx="32" cy="20" r="2.4" fill="#78350f" />
      <circle cx="25" cy="24" r="2" fill="#78350f" />
      <path
        d="M38,10 Q40,13 38,15"
        stroke="#3b82f6"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </>
  );
}

function FluxyShieldAccessory() {
  return (
    <g className="fluxy-shield">
      <path
        d="M9,14 L19,18 C19,26.5 14.5,31.5 9,34.5 C3.5,31.5 -1,26.5 -1,18 Z"
        fill="#e0f2fe"
        stroke="#0284c7"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9,17 L16,19.8 C16,25.8 12.8,29.5 9,31.8 Z"
        fill="#7dd3fc"
        opacity="0.75"
      />
      <path
        d="M6,24.5 L8.2,26.7 L12.5,22"
        stroke="#0369a1"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  );
}

function FluxyBodyGroup({ mood }) {
  const hasShield = mood.type === 'shield';

  return (
    <>
      <ellipse cx="25" cy="41" rx="14" ry="2.5" fill="rgba(0, 0, 0, 0.22)" />

      <g className="fluxy-body-group">
        <ellipse cx="14" cy="38" rx="4.5" ry="3" fill={mood.darkColor} />
        <ellipse cx="36" cy="38" rx="4.5" ry="3" fill={mood.darkColor} />

        <ellipse
          cx={hasShield ? '11' : '7'}
          cy={hasShield ? '25' : '27'}
          rx="3.5"
          ry="4.5"
          fill={mood.color}
          transform={hasShield ? 'rotate(35 11 25)' : 'rotate(20 7 27)'}
        />
        <ellipse
          cx="43"
          cy="27"
          rx="3.5"
          ry="4.5"
          fill={mood.color}
          transform="rotate(-20 43 27)"
        />

        <circle
          cx="25"
          cy="25"
          r="15.5"
          fill={mood.color}
          stroke={mood.darkColor}
          strokeWidth="1.2"
        />

        <ellipse cx="12" cy="24" rx="2.5" ry="1.5" fill={mood.cheeks} />
        <ellipse cx="38" cy="24" rx="2.5" ry="1.5" fill={mood.cheeks} />

        <FluxyFace type={mood.type} />
        {hasShield && <FluxyShieldAccessory />}
      </g>
    </>
  );
}

// Exportación pura de Fluxy sin anillo (para alertas / globo de diálogo)
export function FluxyMascot({ mood, size = 62 }) {
  return (
    <svg
      className={`fluxy-avatar mood-${mood.type}`}
      width={size}
      height={size}
      viewBox="-2 5 54 42"
      role="img"
      aria-label={`Estado de Fluxy: ${mood.text}`}
    >
      <FluxyBodyGroup mood={mood} />
    </svg>
  );
}

// Exportación completa con anillo de progreso (para la pestaña Hoy)
export default function FluxyBuddy({ mood, pctRestante }) {
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  const pctClamped = Math.max(0, Math.min(100, pctRestante));
  const strokeDashoffset = circumference - (pctClamped / 100) * circumference;

  return (
    <svg
      className={`fluxy-avatar mood-${mood.type}`}
      width="96"
      height="96"
      viewBox="0 0 96 96"
      role="img"
      aria-label={`Estado de Fluxy: ${mood.text}`}
    >
      <circle className="fluxy-ring-bg" cx="48" cy="48" r={radius} />
      <circle
        className="fluxy-ring-fill"
        cx="48"
        cy="48"
        r={radius}
        transform="rotate(-90 48 48)"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
      />

      <g transform="translate(15.5, 16) scale(1.3)">
        <FluxyBodyGroup mood={mood} />
      </g>
    </svg>
  );
}