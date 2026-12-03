import { todayISO, daysBetweenInclusive } from '@/utils/fluxoUtils';

const EMPTY_METRICS = {
  diasRestantes: 30,
  fijosPendientes: 0,
  disponible: 0,
  margenDiario: 0,
  gastadoHoy: 0,
  ahorradoHoy: 0,
  consumidoHoy: 0,
  gastadoMes: 0,
  quedaHoy: 0,
  excesoHoy: 0,
  pctRestante: 0,
};

export function calcularMetricas(state) {
  if (!state) return EMPTY_METRICS;

  const hoy = todayISO();
  const diasRestantes = state.fechaCobro
    ? Math.max(1, daysBetweenInclusive(hoy, state.fechaCobro))
    : 30;

  const fijosPendientes = (state.fijos || [])
    .filter((f) => !f.pagado)
    .reduce((acc, f) => acc + f.monto, 0);

  const disponible = state.saldo - fijosPendientes;
  const movimientos = state.movimientos || [];

  const gastadoMes = movimientos
    .filter((m) => m.tipo === 'gasto')
    .reduce((acc, m) => acc + m.monto, 0);

  const gastadoHoy = movimientos
    .filter((m) => m.tipo === 'gasto' && m.fechaISO === hoy)
    .reduce((acc, m) => acc + m.monto, 0);

  const ahorradoHoy = movimientos
    .filter((m) => m.tipo === 'ahorro' && m.fechaISO === hoy)
    .reduce((acc, m) => acc + m.monto, 0);

  const consumidoHoy = gastadoHoy + ahorradoHoy;
  const saldoInicioDia = disponible + consumidoHoy;
  const margenDiario =
    saldoInicioDia > 0 ? Math.floor(saldoInicioDia / diasRestantes) : 0;

  const quedaHoy = Math.max(0, margenDiario - consumidoHoy);
  const excesoHoy = Math.max(0, consumidoHoy - margenDiario);
  const pctRestante =
    margenDiario > 0
      ? Math.max(0, Math.min(100, Math.round((quedaHoy / margenDiario) * 100)))
      : 0;

  return {
    diasRestantes,
    fijosPendientes,
    disponible,
    margenDiario,
    gastadoHoy,
    ahorradoHoy,
    consumidoHoy,
    gastadoMes,
    quedaHoy,
    excesoHoy,
    pctRestante,
  };
}