import { todayISO } from '@/utils/fluxoUtils';

export function exportarRespaldoJSON(state) {
  if (!state) return;
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fluxo-respaldo-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function normalizarRespaldo(data) {
  return {
    saldo: Number(data.saldo) || 0,
    fechaCobro: data.fechaCobro || todayISO(),
    fijos: Array.isArray(data.fijos) ? data.fijos : [],
    ahorros: Array.isArray(data.ahorros) ? data.ahorros : [],
    movimientos: Array.isArray(data.movimientos) ? data.movimientos : [],
  };
}