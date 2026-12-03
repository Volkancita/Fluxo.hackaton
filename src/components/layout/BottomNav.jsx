import { Home, CalendarClock, PiggyBank, Calculator, SlidersHorizontal } from 'lucide-react';
import '@/styles/nav.css';

const TABS = [
  { id: 'hoy', label: 'Hoy', Icon: Home },
  { id: 'fijos', label: 'Fijos', Icon: CalendarClock },
  { id: 'ahorros', label: 'Ahorros', Icon: PiggyBank },
//  { id: 'simular', label: 'Simular', Icon: Calculator },
  { id: 'ajustes', label: 'Ajustes', Icon: SlidersHorizontal },
];

export default function BottomNav({ activeTab, onChangeTab }) {
  const activeIndex = Math.max(
    0,
    TABS.findIndex((t) => t.id === activeTab)
  );

  return (
    <nav className="bottom-nav-wrapper" aria-label="Navegación principal">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id="liquid-tab-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div className="bottom-nav-blob-layer" aria-hidden="true">
        <div
          className="bottom-nav-active-blob"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        />
      </div>

      <div className="bottom-nav-buttons">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = id === activeTab;
          return (
            <button
              key={id}
              type="button"
              className={`bottom-nav-btn ${isActive ? 'active' : ''}`}
              onClick={() => onChangeTab(id)}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}