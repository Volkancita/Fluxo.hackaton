export const STORAGE_KEY = 'fluxo_state_v1';

export function formatARS(amount) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0));
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split('T')[0];
}

export function getDefaultCobroDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  // Si estamos antes del día 10, sugiere el 10 del mes actual; si no, el 1 del mes siguiente
  const target =
    now.getDate() < 10
      ? new Date(year, month, 10)
      : new Date(year, month + 1, 1);

  const offset = target.getTimezoneOffset() * 60000;
  return new Date(target.getTime() - offset).toISOString().split('T')[0];
}

export function daysBetweenInclusive(startISO, endISO) {
  const [sy, sm, sd] = startISO.split('-').map(Number);
  const [ey, em, ed] = endISO.split('-').map(Number);
  const start = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diff + 1;
}

export function nowLabel() {
  return new Date().toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}