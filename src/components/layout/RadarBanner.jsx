import { MapPin, X } from 'lucide-react';
import { FluxyMascot, useFluxyMood } from '@/components/Tabs/FluxyBuddy';
import '@/styles/radar.css';

function RadarAlertCard({ alerta, quedaHoy, disponible, gastadoHoy, onClose }) {
  const mood = useFluxyMood({
    pctRestante: alerta.pctRestante,
    quedaHoy,
    disponible,
    gastadoHoy,
  });

  const stateClass =
    alerta.variant === 'shield'
      ? 'is-shield'
      : alerta.variant === 'cautious'
      ? 'is-cautious'
      : '';

  return (
    <aside className={`radar-banner radar-banner--triggered ${stateClass}`} role="alert">
      <div className="radar-fluxy-row">
        <div className="radar-fluxy-clean">
          <FluxyMascot mood={mood} size={62} />
        </div>

        <div className="radar-speech-bubble">
          <div className="radar-banner-head">
            <span className="radar-banner-title">{alerta.titulo}</span>
            <button
              type="button"
              className="btn-icon"
              onClick={onClose}
              aria-label="Cerrar alerta"
            >
              <X size={15} />
            </button>
          </div>
          <p className="radar-banner-text">{alerta.mensaje}</p>
        </div>
      </div>
    </aside>
  );
}

export default function RadarBanner({
  radar,
  quedaHoy = 0,
  disponible = 0,
  gastadoHoy = 0,
}) {
  const {
    activo,
    comercioDetectado,
    segundosPermanencia,
    umbralSegundos,
    alertaDisparada,
    alertaDescartada,
    cerrarAlerta,
  } = radar;

  if (!activo || alertaDescartada) return null;
  if (!comercioDetectado && !alertaDisparada) return null;

  if (alertaDisparada) {
    return (
      <RadarAlertCard
        alerta={alertaDisparada}
        quedaHoy={quedaHoy}
        disponible={disponible}
        gastadoHoy={gastadoHoy}
        onClose={cerrarAlerta}
      />
    );
  }

  const pct = Math.min(100, Math.round((segundosPermanencia / umbralSegundos) * 100));

  return (
    <aside className="radar-banner" aria-live="polite">
      <div className="radar-banner-head">
        <span className="radar-banner-title">
          <span className="radar-dot-live" />
          <MapPin size={15} /> Zona comercial: {comercioDetectado.nombre}
        </span>
        <div className="radar-banner-head">
          <strong>
            {segundosPermanencia}s / {umbralSegundos}s
          </strong>
          <button
            type="button"
            className="btn-icon"
            onClick={cerrarAlerta}
            aria-label="Cerrar contador de zona"
          >
            <X size={15} />
          </button>
        </div>
      </div>
      <div className="daily-meter-track">
        <div className="daily-meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </aside>
  );
}