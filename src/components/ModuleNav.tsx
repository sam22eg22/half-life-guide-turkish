import {
  Bug,
  CheckSquare,
  Map as MapIcon,
  ScanSearch,
  Shield,
  Terminal,
} from 'lucide-react';
import { LayoutMode, PanelId } from '../types/hud';

interface ModuleNavProps {
  currentPanel: PanelId;
  layoutMode: LayoutMode;
  onSelectPanel: (panel: PanelId) => void;
}

const MODULES: { id: PanelId; label: string; Icon: typeof CheckSquare }[] = [
  { id: 'chapters', label: 'Bölümler', Icon: CheckSquare },
  { id: 'cheats', label: 'Hileler', Icon: Terminal },
  { id: 'advisor', label: 'YZ Danışman', Icon: ScanSearch },
  { id: 'equipment', label: 'Ekipman', Icon: Shield },
  { id: 'map', label: 'Harita', Icon: MapIcon },
  { id: 'enemies', label: 'Düşmanlar', Icon: Bug },
];

export function ModuleNav({ currentPanel, layoutMode, onSelectPanel }: ModuleNavProps) {
  const isPortrait = layoutMode === 'portrait';

  return (
    <nav
      aria-label="HUD Modül Çubuğu"
      className={
        isPortrait
          ? 'order-2 sticky top-14 z-10 w-full rounded-none bg-surface-container-low border border-outline-variant p-gutter-xs grid grid-cols-3 gap-gutter-xs'
          : 'order-2 md:order-3 sticky top-14 z-10 w-full md:w-40 lg:w-44 shrink-0 md:sticky md:top-20 rounded-none bg-surface-container-low border border-outline-variant p-gutter-xs grid grid-cols-3 md:flex md:flex-col gap-gutter-xs'
      }
    >
      <div
        className={
          isPortrait
            ? 'hidden'
            : 'hidden md:flex items-center justify-between px-gutter-xs py-gutter-xs border-b border-outline-variant'
        }
      >
        <span className="font-label text-label-sm theme-accent-text uppercase tracking-wider">
          6 MODÜL
        </span>
        <span className="w-2 h-2 rounded-full theme-accent-bg" />
      </div>

      {MODULES.map(({ id, label, Icon }) => {
        const isActive = currentPanel === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectPanel(id)}
            aria-current={isActive ? 'page' : undefined}
            className={`w-full rounded-sm border flex items-center gap-gutter-xs font-label text-label-sm uppercase tracking-wide whitespace-nowrap transition-colors duration-state-change cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
              isPortrait
                ? 'px-gutter-xs py-gutter-xs justify-center'
                : 'px-gutter-xs md:px-gutter-sm py-gutter-xs md:py-gutter-sm justify-center md:justify-start'
            } ${
              isActive
                ? 'theme-accent-bg theme-accent-border'
                : 'bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface border-outline-variant'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
