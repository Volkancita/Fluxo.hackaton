export default function WaveBackdrop() {
  return (
    <div className="wave-backdrop" aria-hidden="true">
      <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
        {/* Onda 1: sube hacia la derecha (transparencia suave) */}
        <path
          fill="rgba(255, 255, 255, 0.22)"
          d="M0,120 C360,240 1080,40 1440,170 L1440,320 L0,320 Z"
        />
        {/* Onda 2: baja hacia la derecha cruzándose con la primera */}
        <path
          fill="rgba(255, 255, 255, 0.36)"
          d="M0,185 C420,75 980,255 1440,115 L1440,320 L0,320 Z"
        />
        {/* Onda 3: recorte orgánico inferior del color del fondo */}
        <path
          fill="var(--bg)"
          d="M0,225 C480,305 960,155 1440,235 L1440,320 L0,320 Z"
        />
      </svg>
    </div>
  );
}