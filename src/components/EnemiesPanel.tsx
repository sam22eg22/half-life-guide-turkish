import { useMemo, useState } from 'react';
import { ENEMY_DATA } from '../data/games';
import { DangerLevel, GameId, LayoutMode } from '../types/hud';

interface EnemiesPanelProps {
  gameId: GameId;
  gameTitle: string;
  layoutMode: LayoutMode;
}

const DANGER_LEVELS: DangerLevel[] = ['Tümü', 'Düşük', 'Orta', 'Yüksek', 'Çok Yüksek'];

export function EnemiesPanel({ gameId, gameTitle, layoutMode }: EnemiesPanelProps) {
  const [showAll, setShowAll] = useState(false);
  const [selectedPart, setSelectedPart] = useState('Tümü');
  const [dangerFilter, setDangerFilter] = useState<DangerLevel>('Tümü');
  const isPortrait = layoutMode === 'portrait';

  const scopedEnemies = useMemo(
    () => (showAll ? ENEMY_DATA : ENEMY_DATA.filter((e) => e.games.includes(gameId))),
    [showAll, gameId],
  );

  const partOptions = useMemo(
    () => ['Tümü', ...Array.from(new Set(scopedEnemies.map((e) => e.part)))],
    [scopedEnemies],
  );

  const activePart = partOptions.includes(selectedPart) ? selectedPart : 'Tümü';

  const visibleEnemies = useMemo(
    () =>
      scopedEnemies.filter(
        (e) =>
          (activePart === 'Tümü' || e.part === activePart) &&
          (dangerFilter === 'Tümü' || e.danger === dangerFilter),
      ),
    [scopedEnemies, activePart, dangerFilter],
  );

  return (
    <div className="flex flex-col gap-gutter-sm md:gap-gutter-md">
      <div className="rounded-none bg-surface-container-low border border-outline-variant p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm theme-accent-text uppercase tracking-wider">
              {showAll ? 'TÜM EVREN • KÜRESEL TARAMA' : `${gameTitle.toUpperCase()} • BÖLÜM BAZLI TARAMA`}
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              Düşman Analizi &amp; Zayıflıklar
            </h2>
          </div>

          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              onClick={() => {
                setShowAll((prev) => !prev);
                setSelectedPart('Tümü');
              }}
              className={`px-gutter-sm py-gutter-xs rounded-sm border font-label text-label-sm uppercase transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                showAll
                  ? 'theme-accent-bg theme-accent-border'
                  : 'border-outline-variant bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {showAll ? 'Seçili Oyuna Dön' : 'Tüm Oyunu Göster'}
            </button>
            <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border theme-accent-soft uppercase tabular-nums whitespace-nowrap">
              {visibleEnemies.length} HEDEF
            </span>
          </div>
        </div>

        {/* Part / Region Filter Row */}
        <div className="flex flex-wrap gap-gutter-xs border-b border-outline-variant pb-gutter-xs">
          {partOptions.map((part) => {
            const active = part === activePart;
            return (
              <button
                key={part}
                type="button"
                onClick={() => setSelectedPart(part)}
                className={`px-gutter-sm py-gutter-xs rounded-sm border font-label text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                  active
                    ? 'theme-accent-soft'
                    : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {part}
              </button>
            );
          })}
        </div>

        {/* Danger Level Filter Row */}
        <div className="flex flex-wrap gap-gutter-xs">
          {DANGER_LEVELS.map((level) => {
            const active = level === dangerFilter;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setDangerFilter(level)}
                className={`px-gutter-sm py-gutter-xs rounded-sm border font-label text-label-sm uppercase transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                  active
                    ? 'theme-accent-bg theme-accent-border'
                    : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={
          isPortrait
            ? 'grid grid-cols-1 gap-gutter-sm'
            : 'grid grid-cols-1 lg:grid-cols-2 gap-gutter-sm'
        }
        aria-live="polite"
      >
        {visibleEnemies.length === 0 ? (
          <div className="col-span-full rounded-none bg-surface-container border border-outline-variant p-gutter-lg text-center text-on-surface-variant font-body text-body-md">
            Seçili filtrelerle eşleşen düşman kaydı bulunamadı.
          </div>
        ) : (
          visibleEnemies.map((enemy) => (
            <article
              key={enemy.name}
              className="rounded-none bg-surface-container border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-on-surface">{enemy.name}</h3>
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    CAN / ZIRH: <span className="theme-accent-text tabular-nums">{enemy.hp}</span>
                  </span>
                </div>
                <span className="shrink-0 font-label text-label-sm px-gutter-xs py-gutter-xs rounded-sm border theme-accent-soft uppercase whitespace-nowrap">
                  {enemy.danger}
                </span>
              </div>

              <div className="rounded-sm bg-surface-container-lowest border border-outline-variant p-gutter-xs flex flex-col gap-0.5 font-label text-label-sm">
                <div>
                  <span className="text-on-surface-variant">BÖLGE / KISIM:</span>{' '}
                  <span className="text-on-surface">{enemy.part}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant">GÖRÜNÜM:</span>{' '}
                  <span className="text-on-surface-variant font-body">{enemy.appearance}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant">ZAYIF NOKTA:</span>{' '}
                  <span className="text-on-surface">{enemy.weak}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant">ÖNERİLEN SİLAH:</span>{' '}
                  <span className="theme-accent-text">{enemy.weapon}</span>
                </div>
              </div>

              <p className="font-body text-body-sm text-on-surface-variant">{enemy.tactic}</p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
