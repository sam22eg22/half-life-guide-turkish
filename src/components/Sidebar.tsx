import { GAME_META, GAME_ORDER } from '../data/games';
import { GameId, LayoutMode } from '../types/hud';
import { GameEmblem } from './GameEmblem';

interface SidebarProps {
  currentGame: GameId;
  doneCount: number;
  totalCount: number;
  unitLabel: string;
  layoutMode: LayoutMode;
  onSelectGame: (gameId: GameId) => void;
}

export function Sidebar({
  currentGame,
  doneCount,
  totalCount,
  unitLabel,
  layoutMode,
  onSelectGame,
}: SidebarProps) {
  const isPortrait = layoutMode === 'portrait';
  const meta = GAME_META[currentGame];
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <aside
      className={
        isPortrait
          ? 'order-1 w-full flex flex-col gap-gutter-sm'
          : 'order-1 w-full md:w-80 lg:w-96 shrink-0 flex flex-col gap-gutter-sm md:gap-gutter-md'
      }
    >
      {/* Active Game HUD Status Card */}
      <section className="rounded-none bg-surface-container-low border border-outline-variant border-l-4 theme-accent-border p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-xs md:gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <div className="w-10 h-10 md:w-11 md:h-11 shrink-0 rounded-sm theme-accent-soft border flex items-center justify-center">
              <GameEmblem gameId={currentGame} className="w-6 h-6" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-sm theme-accent-text uppercase tracking-wider">
                AKTİF HUD MODÜLÜ
              </span>
              <h1 className="font-headline text-headline-md text-on-surface truncate">
                {meta.title}
              </h1>
            </div>
          </div>
          <span className="shrink-0 font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border theme-accent-soft tabular-nums whitespace-nowrap">
            {doneCount} / {totalCount} {unitLabel}
          </span>
        </div>

        <div className="w-full h-2 rounded-none bg-surface-container-lowest overflow-hidden border border-outline-variant">
          <div
            className="h-full theme-accent-bg transition-all duration-200 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>

        <p className="font-body text-body-sm text-on-surface-variant text-pretty">
          {meta.desc}
        </p>
      </section>

      {/* Game Selector Menu (7 Games) */}
      <section className="rounded-none bg-surface-container-low border border-outline-variant p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-xs md:gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-xs">
          <h2 className="font-title text-title-md text-on-surface uppercase tracking-tight">
            Oyun Seçim Menüsü
          </h2>
          <span className="font-label text-label-sm theme-accent-text uppercase whitespace-nowrap">
            7 OYUN
          </span>
        </div>

        <div
          className={
            isPortrait
              ? 'hud-scroll flex flex-row overflow-x-auto pb-gutter-xs gap-gutter-xs'
              : 'hud-scroll flex flex-row overflow-x-auto pb-gutter-xs md:pb-0 md:flex-col md:overflow-visible gap-gutter-xs'
          }
        >
          {GAME_ORDER.map((id) => {
            const g = GAME_META[id];
            const isActive = id === currentGame;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectGame(id)}
                className={`shrink-0 text-left rounded-none bg-surface-container p-gutter-sm flex items-center justify-between gap-gutter-sm transition-colors duration-state-change cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                  isPortrait ? 'w-56' : 'w-60 md:w-full'
                } ${
                  isActive
                    ? 'border-2 theme-accent-border'
                    : `border border-outline-variant ${g.cardHoverBorderClass}`
                }`}
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span
                    className={`w-8 h-8 rounded-sm border flex items-center justify-center shrink-0 ${g.cardBgClass} ${g.cardBorderClass} ${g.cardTextClass}`}
                  >
                    <GameEmblem gameId={id} className="w-4 h-4" />
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface truncate">
                      {g.title}
                    </span>
                    <span
                      className={`font-label text-label-sm uppercase truncate ${g.cardSubtitleClass}`}
                    >
                      {g.cardTag}
                    </span>
                  </div>
                </div>
                {isActive && (
                  <span
                    className={`shrink-0 font-label text-label-sm px-gutter-xs py-gutter-xs rounded-sm uppercase whitespace-nowrap ${g.pillBgClass} ${g.pillTextClass}`}
                  >
                    SEÇİLİ
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
