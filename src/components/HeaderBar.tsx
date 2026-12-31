import { Smartphone, Monitor } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { GameMeta, LayoutMode } from '../types/hud';
import { GameEmblem } from './GameEmblem';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderBarProps {
  meta: GameMeta;
  layoutMode: LayoutMode;
  onToggleLayout: () => void;
}

export function HeaderBar({ meta, layoutMode, onToggleLayout }: HeaderBarProps) {
  const isPortrait = layoutMode === 'portrait';
  const isOnline = useOnlineStatus();

  return (
    <header className="sticky top-0 z-20 bg-surface-container-low border-b border-outline-variant">
      <div className="h-0.5 w-full theme-accent-bg" />
      <div
        className={
          isPortrait
            ? 'w-full px-page-margin py-gutter-sm flex items-center justify-between gap-gutter-xs'
            : 'max-w-7xl mx-auto px-page-margin md:px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-xs'
        }
      >
        <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-sm bg-surface-container-lowest border theme-accent-border theme-accent-text">
            <GameEmblem gameId={meta.id} className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-title text-title-md text-on-surface leading-tight truncate">
              Half-Life Rehber
            </span>
            <span className="font-label text-label-sm theme-accent-text tracking-wider uppercase truncate">
              {meta.subtitle}
            </span>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-1.5 sm:gap-gutter-xs">
          <div
            className={`inline-flex items-center gap-1.5 px-1.5 sm:px-gutter-sm py-gutter-xs rounded-sm border ${
              isOnline
                ? 'bg-success-container border-success text-on-success-container'
                : 'bg-warning-container border-warning text-on-warning-container'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0 ${
                isOnline ? 'bg-success' : 'bg-warning'
              }`}
            />
            <span className="font-label text-label-sm uppercase whitespace-nowrap">
              {isPortrait ? (isOnline ? 'Hazır' : 'Offline') : isOnline ? 'Çevrimdışı Hazır' : 'Çevrimdışı Mod'}
            </span>
          </div>
          <PWAInstallButton compact={isPortrait} />
          <button
            type="button"
            onClick={onToggleLayout}
            aria-label="Dikey ve Yatay Mod Arasında Geçiş Yap"
            className="inline-flex items-center gap-1.5 px-1.5 sm:px-gutter-sm py-gutter-xs rounded-sm bg-surface-container hover:bg-surface-container-high border border-outline-variant hover:border-[var(--accent)] text-on-surface transition-colors duration-state-change cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]"
          >
            {isPortrait ? (
              <Monitor className="w-3.5 h-3.5 theme-accent-text shrink-0" />
            ) : (
              <Smartphone className="w-3.5 h-3.5 theme-accent-text shrink-0" />
            )}
            <span className="font-label text-label-sm uppercase whitespace-nowrap">
              {isPortrait ? 'Yatay Mod' : 'Dikey Mod'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
