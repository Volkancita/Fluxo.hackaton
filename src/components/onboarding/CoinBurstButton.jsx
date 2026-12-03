import { useEffect, useRef, useState, useCallback } from 'react';
import '@/styles/coin-button.css';

const GRAVITY = 0.58;

function drawGoldCoin(ctx, coin) {
  const { x, y, r, tiltX, spinZ, edgeAngle, alpha } = coin;
  if (alpha <= 0.01) return;

  // 1. Sombra proyectada en el piso (se achica y difumina cuando la moneda sube)
  const heightAboveFloor = Math.max(0, coin.floorY - y);
  const shadowScale = Math.max(0.35, 1 - heightAboveFloor / 260);
  const shadowAlpha = Math.max(0.05, 0.24 * shadowScale) * alpha;

  ctx.save();
  ctx.translate(x, coin.floorY + 12);
  ctx.scale(shadowScale, shadowScale * 0.36);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha})`;
  ctx.fill();
  ctx.restore();

  // 2. Moneda 3D con canto extruido
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);

  // Perspectiva de inclinación (1 = de frente, 0.18 = de canto)
  const squashY = Math.max(0.18, Math.abs(Math.cos(tiltX)));
  const thickness = (1 - squashY) * 9 + 3.5;
  const edgeDirX = Math.sin(edgeAngle) * thickness * 0.45;
  const edgeDirY = Math.cos(edgeAngle) * thickness;

  // Canto lateral 3D (capas extruidas en dorado cobrizo oscuro)
  const layers = 5;
  for (let i = layers; i >= 1; i--) {
    const t = i / layers;
    ctx.save();
    ctx.translate(edgeDirX * t, edgeDirY * t);
    ctx.scale(1, squashY);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? '#92400e' : '#b45309';
    ctx.fill();
    ctx.restore();
  }

  // Cara superior de la moneda
  ctx.scale(1, squashY);
  ctx.rotate(spinZ);

  // Disco base dorado con gradiente metalizado
  const faceGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  faceGrad.addColorStop(0, '#fef08a');
  faceGrad.addColorStop(0.45, '#f59e0b');
  faceGrad.addColorStop(1, '#d97706');

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = faceGrad;
  ctx.fill();

  // Borde exterior claro
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#fef9c3';
  ctx.stroke();

  // Anillo interior hundido
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(254, 249, 195, 0.72)';
  ctx.stroke();

  // Emblema central blanco: estrella de 4 puntas redondeadas + círculo central
  const s = r * 0.48;
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(s * 0.22, -s * 0.22, s, 0);
  ctx.quadraticCurveTo(s * 0.22, s * 0.22, 0, s);
  ctx.quadraticCurveTo(-s * 0.22, s * 0.22, -s, 0);
  ctx.quadraticCurveTo(-s * 0.22, -s * 0.22, 0, -s);
  ctx.closePath();
  ctx.fill();

  // Punto dorado en el centro de la estrella blanca
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2);
  ctx.fillStyle = '#d97706';
  ctx.fill();

  ctx.restore();
}

export default function CoinBurstButton({
  children = 'Calcular mi margen',
  disabled = false,
  onTrigger,
  type = 'button',
}) {
  const canvasRef = useRef(null);
  const btnRef = useRef(null);
  const coinsRef = useRef([]);
  const holdingRef = useRef(false);
  const explodingRef = useRef(false);
  const spawnIntervalRef = useRef(null);
  const navTimeoutRef = useRef(null);

  const [isPressed, setIsPressed] = useState(false);

  const spawnBatch = useCallback((count = 8) => {
    const canvas = canvasRef.current;
    const btn = btnRef.current;
    if (!canvas || !btn) return;

    const rect = canvas.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const centerX = btnRect.left - rect.left + btnRect.width / 2;
    const centerY = btnRect.top - rect.top + btnRect.height / 2;

    // Borde inferior real de la tarjeta blanca (.onboarding-card)
    const card = btn.closest('.onboarding-card');
    const cardBottomY = card
      ? card.getBoundingClientRect().bottom - rect.top
      : centerY + 62;

    for (let i = 0; i < count; i++) {
      const spreadX = (Math.random() - 0.5) * (btnRect.width * 0.88);
      const launchAngle = -Math.PI / 2 + (Math.random() - 0.5) * 1.15;
      const speed = 7.8 + Math.random() * 5.8;

      // Apilamiento progresivo justo debajo de la tarjeta blanca (+16px bajo el borde)
      const stackOffset = Math.min(18, coinsRef.current.length * 0.28);
      const floorY = cardBottomY + 16 + (Math.random() - 0.5) * 10 - stackOffset * 0.45;

      coinsRef.current.push({
        x: centerX + spreadX,
        y: centerY - 6,
        vx: Math.cos(launchAngle) * speed * 1.25,
        vy: Math.sin(launchAngle) * speed,
        r: 17 + Math.random() * 2.5,
        floorY,
        tiltX: (Math.random() - 0.5) * 1.4,
        vTiltX: (Math.random() - 0.5) * 0.24,
        spinZ: Math.random() * Math.PI * 2,
        vSpinZ: (Math.random() - 0.5) * 0.16,
        edgeAngle: (Math.random() - 0.5) * 0.8,
        bounces: 0,
        settled: false,
        alpha: 1,
        exploding: false,
      });
    }
  }, []);

  const triggerBlastAndComplete = useCallback(() => {
    if (explodingRef.current) return;
    explodingRef.current = true;

    const canvas = canvasRef.current;
    const btn = btnRef.current;
    if (canvas && btn) {
      const rect = canvas.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const cx = btnRect.left - rect.left + btnRect.width / 2;
      const cy = btnRect.top - rect.top + btnRect.height / 2;

      if (coinsRef.current.length < 14) {
        spawnBatch(14);
      }

      coinsRef.current.forEach((c) => {
        const dx = c.x - cx || (Math.random() - 0.5) * 20;
        const dy = c.y - cy || -15;
        const dist = Math.hypot(dx, dy) || 1;
        const impulse = 13 + Math.random() * 14;

        c.exploding = true;
        c.settled = false;
        c.vx = (dx / dist) * impulse + (Math.random() - 0.5) * 6;
        c.vy = (dy / dist) * impulse - 5;
        c.vTiltX = (Math.random() - 0.5) * 0.35;
        c.vSpinZ = (Math.random() - 0.5) * 0.28;
        if (Math.random() > 0.65) {
          c.r *= 1.38;
        }
      });
    }

    navTimeoutRef.current = setTimeout(() => {
      explodingRef.current = false;
      coinsRef.current = [];
      if (onTrigger) onTrigger();
    }, 820);
  }, [onTrigger, spawnBatch]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const tick = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      coinsRef.current.sort((a, b) => a.y - b.y);

      for (let i = coinsRef.current.length - 1; i >= 0; i--) {
        const c = coinsRef.current[i];

        if (c.exploding) {
          c.x += c.vx;
          c.y += c.vy;
          c.vy += GRAVITY * 0.45;
          c.tiltX += c.vTiltX;
          c.spinZ += c.vSpinZ;
          c.alpha -= 0.022;
          if (c.alpha <= 0) {
            coinsRef.current.splice(i, 1);
            continue;
          }
        } else if (!c.settled) {
          c.x += c.vx;
          c.y += c.vy;
          c.vy += GRAVITY;
          c.vx *= 0.985;
          c.tiltX += c.vTiltX;
          c.spinZ += c.vSpinZ;

          if (c.y >= c.floorY && c.vy > 0) {
            c.y = c.floorY;
            c.bounces += 1;

            if (c.bounces <= 2) {
              c.vy = -c.vy * (0.38 / c.bounces);
              c.vx *= 0.65;
              c.vTiltX *= 0.45;
              c.vSpinZ *= 0.5;
            } else {
              c.vy = 0;
              c.vx = 0;
              c.settled = true;
              c.tiltX = 0.98 + (Math.random() - 0.5) * 0.22;
            }
          }
        }

        drawGoldCoin(ctx, c);
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);
      if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    };
  }, []);

  const handlePointerDown = () => {
    if (disabled || explodingRef.current) return;
    holdingRef.current = true;
    setIsPressed(true);

    spawnBatch(10);

    if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);
    spawnIntervalRef.current = setInterval(() => {
      if (holdingRef.current && coinsRef.current.length < 75) {
        spawnBatch(6);
      }
    }, 240);
  };

  const handlePointerRelease = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setIsPressed(false);
    if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);

    setTimeout(() => {
      triggerBlastAndComplete();
    }, 650);
  };

  return (
    <div className="coin-btn-stage">
      <canvas ref={canvasRef} className="coin-physics-canvas" aria-hidden="true" />
      <button
        ref={btnRef}
        type={type}
        disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerRelease}
        onPointerLeave={handlePointerRelease}
        className={`coin-burst-btn ${isPressed ? 'is-bursting' : ''}`}
      >
        {children}
      </button>
    </div>
  );
}