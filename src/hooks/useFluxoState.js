import { useMemo } from 'react';
import { STORAGE_KEY, todayISO, nowLabel } from '@/utils/fluxoUtils';
import { calcularMetricas } from '@/utils/financeMetrics';
import { exportarRespaldoJSON, normalizarRespaldo } from '@/utils/backupUtils';
import { useLocalStorageState } from '@/hooks/useLocalStorageState';

export function useFluxoState() {
  const [state, setState] = useLocalStorageState(STORAGE_KEY, null);
  const metrics = useMemo(() => calcularMetricas(state), [state]);

  const actions = useMemo(
    () => ({
      iniciar: ({ saldo, fechaCobro, fijos = [] }) => {
        setState({
          saldo: Number(saldo) || 0,
          fechaCobro,
          fijos,
          ahorros: [],
          movimientos: [],
        });
      },

      agregarGastos: (nuevosGastos, totalDescontar) => {
        setState((prev) =>
          prev
            ? {
                ...prev,
                saldo: Math.max(0, prev.saldo - totalDescontar),
                movimientos: [...nuevosGastos, ...(prev.movimientos || [])],
              }
            : prev
        );
      },

      eliminarMovimiento: (id) => {
        setState((prev) => {
          if (!prev) return prev;
          const target = (prev.movimientos || []).find((m) => m.id === id);
          if (!target) return prev;

          const sumaAlSaldo =
            target.tipo === 'gasto' || target.tipo === 'ahorro'
              ? target.monto
              : -target.monto;

          const ahorrosActualizados =
            target.tipo === 'ahorro' || target.tipo === 'retiro_ahorro'
              ? (prev.ahorros || []).map((a) =>
                  a.id === target.metaId
                    ? {
                        ...a,
                        actual:
                          target.tipo === 'ahorro'
                            ? Math.max(0, a.actual - target.monto)
                            : a.actual + target.monto,
                      }
                    : a
                )
              : prev.ahorros || [];

          return {
            ...prev,
            saldo: Math.max(0, prev.saldo + sumaAlSaldo),
            ahorros: ahorrosActualizados,
            movimientos: (prev.movimientos || []).filter((m) => m.id !== id),
          };
        });
      },

      agregarFijo: (nuevoFijo) => {
        setState((prev) =>
          prev ? { ...prev, fijos: [nuevoFijo, ...(prev.fijos || [])] } : prev
        );
      },

      toggleFijo: (id) => {
        setState((prev) => {
          if (!prev) return prev;
          const target = (prev.fijos || []).find((f) => f.id === id);
          if (!target) return prev;
          const pagado = !target.pagado;
          return {
            ...prev,
            saldo: pagado
              ? Math.max(0, prev.saldo - target.monto)
              : prev.saldo + target.monto,
            fijos: (prev.fijos || []).map((f) =>
              f.id === id ? { ...f, pagado } : f
            ),
          };
        });
      },

      eliminarFijo: (id) => {
        setState((prev) =>
          prev
            ? { ...prev, fijos: (prev.fijos || []).filter((f) => f.id !== id) }
            : prev
        );
      },

      crearMeta: (nuevaMeta) => {
        setState((prev) =>
          prev
            ? { ...prev, ahorros: [...(prev.ahorros || []), nuevaMeta] }
            : prev
        );
      },

      moverAhorro: (id, monto, accion) => {
        setState((prev) => {
          if (!prev) return prev;
          const meta = (prev.ahorros || []).find((a) => a.id === id);
          if (!meta) return prev;

          const esDeposito = accion === 'depositar';
          const nuevoMovimiento = {
            id: Date.now(),
            tipo: esDeposito ? 'ahorro' : 'retiro_ahorro',
            metaId: meta.id,
            descripcion: esDeposito
              ? `Ahorro: ${meta.nombre}`
              : `Retiro ahorro: ${meta.nombre}`,
            monto,
            fecha: nowLabel(),
            fechaISO: todayISO(),
          };

          return {
            ...prev,
            saldo: esDeposito
              ? Math.max(0, prev.saldo - monto)
              : prev.saldo + monto,
            ahorros: (prev.ahorros || []).map((a) =>
              a.id === id
                ? {
                    ...a,
                    actual: esDeposito
                      ? a.actual + monto
                      : Math.max(0, a.actual - monto),
                  }
                : a
            ),
            movimientos: [nuevoMovimiento, ...(prev.movimientos || [])],
          };
        });
      },

      eliminarMeta: (id) => {
        setState((prev) => {
          if (!prev) return prev;
          const target = (prev.ahorros || []).find((a) => a.id === id);
          return {
            ...prev,
            saldo: prev.saldo + (target ? target.actual : 0),
            ahorros: (prev.ahorros || []).filter((a) => a.id !== id),
          };
        });
      },

      confirmarCompra: ({ nombre, monto, cuotas }) => {
        setState((prev) => {
          if (!prev) return prev;
          if (cuotas > 1) {
            return {
              ...prev,
              fijos: [
                {
                  id: Date.now(),
                  nombre: `${nombre} (1/${cuotas} cuotas)`,
                  monto: Math.ceil(monto / cuotas),
                  pagado: false,
                },
                ...(prev.fijos || []),
              ],
            };
          }
          return {
            ...prev,
            saldo: Math.max(0, prev.saldo - monto),
            movimientos: [
              {
                id: Date.now(),
                tipo: 'gasto',
                descripcion: nombre,
                monto,
                fecha: nowLabel(),
                fechaISO: todayISO(),
              },
              ...(prev.movimientos || []),
            ],
          };
        });
      },

      registrarIngreso: (monto, descripcion) => {
        setState((prev) =>
          prev
            ? {
                ...prev,
                saldo: prev.saldo + monto,
                movimientos: [
                  {
                    id: Date.now(),
                    tipo: 'ingreso',
                    descripcion,
                    monto,
                    fecha: nowLabel(),
                    fechaISO: todayISO(),
                  },
                  ...(prev.movimientos || []),
                ],
              }
            : prev
        );
      },

      actualizarSaldo: (saldo) => {
        setState((prev) => (prev ? { ...prev, saldo } : prev));
      },

      actualizarFecha: (fechaCobro) => {
        setState((prev) => (prev ? { ...prev, fechaCobro } : prev));
      },

      exportar: () => exportarRespaldoJSON(state),

      importar: (data) => setState(normalizarRespaldo(data)),

      reiniciar: () => {
        if (
          window.confirm(
            '¿Seguro que querés reiniciar todos los datos y empezar un período nuevo?'
          )
        ) {
          setState(null);
          return true;
        }
        return false;
      },
    }),
    [state, setState]
  );

  return { state, metrics, actions };
}