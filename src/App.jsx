import { useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { useFluxoState } from '@/hooks/useFluxoState';
import { useTheme } from '@/hooks/useTheme';
import { useTemptationRadar } from '@/hooks/useTemptationRadar';
import BottomNav from '@/components/layout/BottomNav';
import RadarBanner from '@/components/layout/RadarBanner';
import Onboarding from '@/components/onboarding/Onboarding';
import TabHoy from '@/components/Tabs/TabHoy';
import TabFijos from '@/components/Tabs/TabFijos';
import TabAhorros from '@/components/Tabs/TabAhorros';
import TabSimular from '@/components/Tabs/TabSimular';
import TabAjustes from '@/components/Tabs/TabAjustes';

export default function App() {
  const [activeTab, setActiveTab] = useState('hoy');
  const { darkMode, toggleTheme } = useTheme();
  const { state, metrics, actions } = useFluxoState();

  const radar = useTemptationRadar({
    quedaHoy: metrics?.quedaHoy ?? 0,
    margenDiario: metrics?.margenDiario ?? 0,
    umbralSegundos: 8,
  });

  if (!state) {
    return <Onboarding onComplete={actions.iniciar} />;
  }

  const fechaHoy = new Date().toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <>
      <div className="container">
        <header>
          <div>
            <h1 className="logo">Fluxo</h1>
            <p className="subtitle">{fechaHoy.charAt(0).toUpperCase() + fechaHoy.slice(1)}</p>
          </div>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label="Cambiar tema"
          >
            {darkMode ? <Sun size={20} strokeWidth={2.2} /> : <Moon size={20} strokeWidth={2.2} />}
          </button>
        </header>

        <RadarBanner
          radar={radar}
          quedaHoy={metrics.quedaHoy}
          disponible={metrics.disponible}
          gastadoHoy={metrics.consumidoHoy ?? metrics.gastadoHoy}
        />

        {activeTab === 'hoy' && (
          <TabHoy
            {...metrics}
            movimientos={state.movimientos}
            onAgregarGastos={actions.agregarGastos}
            onEliminarMovimiento={actions.eliminarMovimiento}
          />
        )}

        {activeTab === 'fijos' && (
          <TabFijos
            fijos={state.fijos}
            onAgregarFijo={actions.agregarFijo}
            onToggleFijo={actions.toggleFijo}
            onEliminarFijo={actions.eliminarFijo}
          />
        )}

        {activeTab === 'ahorros' && (
          <TabAhorros
            ahorros={state.ahorros || []}
            saldoDisponible={metrics.disponible}
            margenDiario={metrics.margenDiario}
            quedaHoy={metrics.quedaHoy}
            onCrearMeta={actions.crearMeta}
            onMoverAhorro={actions.moverAhorro}
            onEliminarMeta={actions.eliminarMeta}
          />
        )}

        {activeTab === 'simular' && (
          <TabSimular
            margenDiario={metrics.margenDiario}
            diasRestantes={metrics.diasRestantes}
            onConfirmarCompra={(compra) => {
              actions.confirmarCompra(compra);
              setActiveTab('hoy');
            }}
          />
        )}

        {activeTab === 'ajustes' && (
          <TabAjustes
            saldo={state.saldo}
            fechaCobro={state.fechaCobro}
            radar={radar}
            onRegistrarIngreso={(monto, desc) => {
              actions.registrarIngreso(monto, desc);
              setActiveTab('hoy');
            }}
            onActualizarSaldo={actions.actualizarSaldo}
            onActualizarFecha={actions.actualizarFecha}
            onExportar={actions.exportar}
            onImportar={actions.importar}
            onReiniciar={() => {
              if (actions.reiniciar()) setActiveTab('hoy');
            }}
          />
        )}
      </div>

      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />
    </>
  );
}