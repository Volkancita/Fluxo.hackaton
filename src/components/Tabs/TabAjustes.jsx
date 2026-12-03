import { useState, useRef } from 'react';
import {
  SlidersHorizontal,
  PlusCircle,
  Wallet,
  Calendar,
  Download,
  Upload,
  RotateCcw,
  Radar,
} from 'lucide-react';
import { formatARS, todayISO } from '@/utils/fluxoUtils';

export default function TabAjustes({
  saldo,
  fechaCobro,
  radar,
  onRegistrarIngreso,
  onActualizarSaldo,
  onActualizarFecha,
  onExportar,
  onImportar,
  onReiniciar,
}) {
  const [ingresoMonto, setIngresoMonto] = useState('');
  const [ingresoDesc, setIngresoDesc] = useState('');
  const [nuevoSaldo, setNuevoSaldo] = useState(String(saldo ?? ''));
  const [nuevaFecha, setNuevaFecha] = useState(fechaCobro || todayISO());
  const [mensaje, setMensaje] = useState(null);
  const fileInputRef = useRef(null);

  const mostrarFeedback = (texto, esError = false) => {
    setMensaje({ texto, esError });
    setTimeout(() => setMensaje(null), 3500);
  };

  const handleSolicitarNotif = async () => {
    const res = await radar.solicitarPermisoNotificaciones();
    if (res === 'granted') {
      mostrarFeedback('Notificaciones habilitadas correctamente.');
    } else if (res === 'denied') {
      mostrarFeedback(
        'Las notificaciones están bloqueadas en el navegador. Habilitalas desde el ícono de ajustes junto a la URL.',
        true
      );
    } else {
      mostrarFeedback('Este navegador no soporta notificaciones nativas.', true);
    }
  };

  const handleIngreso = (e) => {
    e.preventDefault();
    const montoNum = Number(ingresoMonto);
    if (isNaN(montoNum) || montoNum <= 0) return;

    onRegistrarIngreso(montoNum, ingresoDesc.trim() || 'Ingreso extra');
    setIngresoMonto('');
    setIngresoDesc('');
  };

  const handleGuardarParametros = (e) => {
    e.preventDefault();
    const saldoNum = Number(nuevoSaldo);
    if (isNaN(saldoNum) || saldoNum < 0) {
      mostrarFeedback('Ingresá un saldo válido mayor o igual a 0.', true);
      return;
    }
    onActualizarSaldo(saldoNum);
    onActualizarFecha(nuevaFecha);
    mostrarFeedback('Saldo y fecha de cobro actualizados.');
  };

  const handleArchivoImportar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (typeof parsed.saldo !== 'number' || !Array.isArray(parsed.movimientos)) {
          throw new Error('Formato inválido');
        }
        onImportar(parsed);
        setNuevoSaldo(String(parsed.saldo));
        if (parsed.fechaCobro) setNuevaFecha(parsed.fechaCobro);
        mostrarFeedback('Respaldo restaurado correctamente.');
      } catch {
        mostrarFeedback('El archivo seleccionado no es un respaldo válido de Fluxo.', true);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <main className="form-col">
      <section className="section-hero">
        <div className="hero-icon-badge">
          <SlidersHorizontal size={30} strokeWidth={2.2} />
        </div>
        <span className="section-hero-eyebrow">Saldo total en cuenta</span>
        <div className="section-hero-amount">{formatARS(saldo)}</div>
        <span className="section-hero-subline">Próximo cobro: {fechaCobro}</span>
      </section>

      {mensaje && (
        <div className={`feedback-banner ${mensaje.esError ? 'error' : ''}`} role="status">
          {mensaje.texto}
        </div>
      )}

      {radar && (
        <section className="card form-col" aria-label="Radar de Tentación">
          <div className="bento-row bento-row--amber bento-row--flat">
            <span className="bento-dot">
              <Radar size={20} strokeWidth={2.2} />
            </span>
            <div className="bento-info">
              <span className="bento-title">Radar de Tentación (GPS)</span>
              <span className="bento-sub">
                {radar.activo
                  ? 'Activo: alerta al permanecer en comercios'
                  : 'Desactivado'}
              </span>
            </div>
            <button
              type="button"
              onClick={radar.toggleActivo}
              className={`bento-chip bento-chip--btn ${radar.activo ? 'pos' : ''}`}
            >
              {radar.activo ? 'Activado' : 'Activar'}
            </button>
          </div>

          {radar.activo && (
            <>
              <div className="radar-coords-box">
                <span>
                  Ubicación recibida:{' '}
                  <strong>
                    {radar.coordsActuales
                      ? `${radar.coordsActuales.lat.toFixed(5)}, ${radar.coordsActuales.lng.toFixed(5)}`
                      : radar.gpsError || 'Obteniendo coordenadas...'}
                  </strong>
                </span>
                {radar.distanciaActual !== null && (
                  <span>
                    Comercio más cercano a <strong>{radar.distanciaActual} m</strong>
                  </span>
                )}
              </div>

              <button
                type="button"
                className="btn-secondary"
                onClick={handleSolicitarNotif}
              >
                {radar.permisoNotif === 'granted'
                  ? 'Notificaciones listas'
                  : radar.permisoNotif === 'denied'
                  ? 'Notificaciones bloqueadas (ver ajustes)'
                  : 'Permitir notificaciones'}
              </button>
            </>
          )}
        </section>
      )}

      <form onSubmit={handleIngreso} className="card form-col">
        <h3 className="card-title">Sumar ingreso extra</h3>
        <div className="grid-2">
          <input
            type="text"
            placeholder="Ej: Venta, Freelance, Reintegro"
            value={ingresoDesc}
            onChange={(e) => setIngresoDesc(e.target.value)}
          />
          <input
            type="number"
            placeholder="Monto ($)"
            min="1"
            value={ingresoMonto}
            onChange={(e) => setIngresoMonto(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn-primary btn-with-icon">
          <PlusCircle size={18} strokeWidth={2.3} />
          Sumar a mi saldo
        </button>
      </form>

      <form onSubmit={handleGuardarParametros} className="card form-col">
        <h3 className="card-title">Parámetros del período</h3>
        <div className="grid-2">
          <label>
            <span className="label-inline">
              <Wallet size={14} /> Saldo actual ($)
            </span>
            <input
              type="number"
              min="0"
              value={nuevoSaldo}
              onChange={(e) => setNuevoSaldo(e.target.value)}
              required
            />
          </label>
          <label>
            <span className="label-inline">
              <Calendar size={14} /> Próximo cobro
            </span>
            <input
              type="date"
              min={todayISO()}
              value={nuevaFecha}
              onChange={(e) => setNuevaFecha(e.target.value)}
              required
            />
          </label>
        </div>
        <button type="submit" className="btn-secondary">
          Guardar cambios
        </button>
      </form>

      <section className="bento-rows" aria-label="Respaldo y datos">
        <div className="bento-row bento-row--mint">
          <span className="bento-dot">
            <Download size={20} strokeWidth={2.2} />
          </span>
          <div className="bento-info">
            <span className="bento-title">Exportar respaldo</span>
            <span className="bento-sub">Descargá tus datos en formato JSON</span>
          </div>
          <button type="button" className="bento-chip pos bento-chip--btn" onClick={onExportar}>
            Descargar
          </button>
        </div>

        <div className="bento-row bento-row--sky">
          <span className="bento-dot">
            <Upload size={20} strokeWidth={2.2} />
          </span>
          <div className="bento-info">
            <span className="bento-title">Restaurar respaldo</span>
            <span className="bento-sub">Cargá un archivo JSON guardado</span>
          </div>
          <button
            type="button"
            className="bento-chip bento-chip--btn"
            onClick={() => fileInputRef.current?.click()}
          >
            Importar
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleArchivoImportar}
            className="hidden-input"
          />
        </div>

        <div className="bento-row bento-row--rose">
          <span className="bento-dot">
            <RotateCcw size={20} strokeWidth={2.2} />
          </span>
          <div className="bento-info">
            <span className="bento-title">Empezar mes nuevo</span>
            <span className="bento-sub">Reinicia saldo y movimientos actuales</span>
          </div>
          <button
            type="button"
            className="bento-chip bento-chip--danger"
            onClick={onReiniciar}
          >
            Reiniciar
          </button>
        </div>
      </section>
    </main>
  );
}