import { useEffect, useMemo, useState } from 'react';
import { AdvisorPanel } from './components/AdvisorPanel';
import { ChaptersPanel } from './components/ChaptersPanel';
import { CheatsPanel } from './components/CheatsPanel';
import { EnemiesPanel } from './components/EnemiesPanel';
import { EquipmentPanel } from './components/EquipmentPanel';
import { HeaderBar } from './components/HeaderBar';
import { MapPanel } from './components/MapPanel';
import { ModuleNav } from './components/ModuleNav';
import { Sidebar } from './components/Sidebar';
import {
  createInitialMapSectors,
  GAME_CHEATS,
  GAME_ERRORS,
  GAME_META,
  GAME_ORDER,
  getEquipmentForGame,
  INITIAL_GAME_CHAPTERS,
  LOCAL_ADVICE,
} from './data/games';
import { ChapterStatus, GameId, LayoutMode, MapSector, PanelId } from './types/hud';

const STORAGE_KEYS = {
  game: 'hl_rehber_game',
  panel: 'hl_rehber_panel',
  layout: 'hl_rehber_layout',
  chapterStatus: 'hl_rehber_chapters_v1',
  mapTasks: 'hl_rehber_map_tasks_v1',
  builderTokens: 'hl_rehber_builder_v1',
};

const VALID_PANELS: PanelId[] = ['chapters', 'cheats', 'advisor', 'equipment', 'map', 'enemies'];

function isValidPanelId(value: string | null): value is PanelId {
  return value !== null && VALID_PANELS.includes(value as PanelId);
}

function getInitialPanel(): PanelId {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.panel);
    if (isValidPanelId(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return 'chapters';
}

type BuilderTokensMap = Partial<Record<GameId, string[]>>;

function loadSavedBuilderTokens(): BuilderTokensMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.builderTokens);
    if (raw) {
      const parsed = JSON.parse(raw) as BuilderTokensMap;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // Ignore malformed saved state
  }
  return {};
}

function isValidGameId(value: string | null): value is GameId {
  return value !== null && GAME_ORDER.includes(value as GameId);
}

function getInitialGame(): GameId {
  try {
    const q = new URLSearchParams(window.location.search).get('game');
    if (isValidGameId(q)) return q;
    const saved = window.localStorage.getItem(STORAGE_KEYS.game);
    if (isValidGameId(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'hl1';
}

function getInitialLayout(): LayoutMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.layout);
    if (saved === 'portrait' || saved === 'landscape') return saved;
  } catch {
    // Ignore storage access errors
  }
  return typeof window !== 'undefined' && window.innerWidth < 768 ? 'portrait' : 'landscape';
}

type ChapterStatusMap = Partial<Record<GameId, ChapterStatus[]>>;
type MapTasksMap = Partial<Record<GameId, boolean[][]>>;

function loadSavedChapterStatuses(): ChapterStatusMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.chapterStatus);
    if (raw) {
      const parsed = JSON.parse(raw) as ChapterStatusMap;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // Ignore malformed saved state
  }
  return {};
}

function loadSavedMapTasks(): MapTasksMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.mapTasks);
    if (raw) {
      const parsed = JSON.parse(raw) as MapTasksMap;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // Ignore malformed saved state
  }
  return {};
}

export default function App() {
  const [currentGame, setCurrentGame] = useState<GameId>(getInitialGame);
  const [currentPanel, setCurrentPanel] = useState<PanelId>(getInitialPanel);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(getInitialLayout);
  const [chapterStatuses, setChapterStatuses] = useState<ChapterStatusMap>(loadSavedChapterStatuses);
  const [mapTasksState, setMapTasksState] = useState<MapTasksMap>(loadSavedMapTasks);
  const [activeSectorIdx, setActiveSectorIdx] = useState(0);
  const [builderTokensByGame, setBuilderTokensByGame] = useState<BuilderTokensMap>(
    loadSavedBuilderTokens,
  );

  const baseSectors = useMemo(() => createInitialMapSectors(), []);

  useEffect(() => {
    document.documentElement.setAttribute('data-game', currentGame);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', GAME_META[currentGame].accentHex);
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.game, currentGame);
    } catch {
      // Ignore storage errors
    }
  }, [currentGame]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.panel, currentPanel);
    } catch {
      // Ignore storage errors
    }
  }, [currentPanel]);

  useEffect(() => {
    document.documentElement.setAttribute('data-layout', layoutMode);
    try {
      window.localStorage.setItem(STORAGE_KEYS.layout, layoutMode);
    } catch {
      // Ignore storage errors
    }
  }, [layoutMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.chapterStatus, JSON.stringify(chapterStatuses));
    } catch {
      // Ignore storage errors
    }
  }, [chapterStatuses]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.mapTasks, JSON.stringify(mapTasksState));
    } catch {
      // Ignore storage errors
    }
  }, [mapTasksState]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.builderTokens,
        JSON.stringify(builderTokensByGame),
      );
    } catch {
      // Ignore storage errors
    }
  }, [builderTokensByGame]);

  const currentMeta = GAME_META[currentGame];
  const currentChaptersData = INITIAL_GAME_CHAPTERS[currentGame];

  const resolvedChapters = useMemo(() => {
    const saved = chapterStatuses[currentGame];
    return currentChaptersData.items.map((item, idx) => ({
      ...item,
      status: saved && saved[idx] ? saved[idx] : item.status,
    }));
  }, [currentChaptersData, chapterStatuses, currentGame]);

  const doneCount = useMemo(
    () => resolvedChapters.filter((i) => i.status === 'done').length,
    [resolvedChapters],
  );

  const resolvedSectors: MapSector[] = useMemo(() => {
    const base = baseSectors[currentGame];
    const saved = mapTasksState[currentGame];
    return base.map((sec, sIdx) => ({
      ...sec,
      tasks: sec.tasks.map((task, tIdx) => ({
        ...task,
        done: saved?.[sIdx]?.[tIdx] ?? task.done,
      })),
    }));
  }, [baseSectors, mapTasksState, currentGame]);

  const builderTokens = builderTokensByGame[currentGame] ?? ['sv_cheats 1'];

  const nextMapCommand = useMemo(() => {
    const target = resolvedChapters.find((i) => i.status === 'next') || resolvedChapters[0];
    return target.map;
  }, [resolvedChapters]);

  const comboCommand = useMemo(
    () => [...builderTokens, nextMapCommand].join('; '),
    [builderTokens, nextMapCommand],
  );

  const handleSelectGame = (gameId: GameId) => {
    setCurrentGame(gameId);
    setActiveSectorIdx(0);
  };

  const handleToggleLayout = () => {
    setLayoutMode((prev) => (prev === 'portrait' ? 'landscape' : 'portrait'));
  };

  const handleToggleChapter = (idx: number) => {
    setChapterStatuses((prev) => {
      const currentList = currentChaptersData.items.map((item, i) =>
        prev[currentGame]?.[i] ? prev[currentGame]![i] : item.status,
      );
      currentList[idx] = currentList[idx] === 'done' ? 'next' : 'done';
      return { ...prev, [currentGame]: currentList };
    });
  };

  const handleToggleBuilderToken = (token: string) => {
    setBuilderTokensByGame((prev) => {
      const existing = prev[currentGame] ?? ['sv_cheats 1'];
      const next = existing.includes(token)
        ? existing.filter((t) => t !== token)
        : [...existing, token];
      return { ...prev, [currentGame]: next };
    });
  };

  const handleResetBuilder = () => {
    setBuilderTokensByGame((prev) => ({
      ...prev,
      [currentGame]: ['sv_cheats 1'],
    }));
  };

  const handleToggleCheckpoint = (sectorIdx: number, taskIdx: number) => {
    setMapTasksState((prev) => {
      const base = baseSectors[currentGame];
      const matrix = base.map((sec, sIdx) =>
        sec.tasks.map((task, tIdx) => prev[currentGame]?.[sIdx]?.[tIdx] ?? task.done),
      );
      if (matrix[sectorIdx] && typeof matrix[sectorIdx][taskIdx] === 'boolean') {
        matrix[sectorIdx][taskIdx] = !matrix[sectorIdx][taskIdx];
      }
      return { ...prev, [currentGame]: matrix };
    });
  };

  const isPortrait = layoutMode === 'portrait';

  return (
    <div
      className={
        isPortrait
          ? 'w-full max-w-[384px] mx-auto min-h-screen md:min-h-[calc(100vh-24px)] md:my-gutter-md md:border md:border-outline-variant flex flex-col hud-backdrop'
          : 'w-full min-h-screen flex flex-col hud-backdrop'
      }
    >
      <HeaderBar
        meta={currentMeta}
        layoutMode={layoutMode}
        onToggleLayout={handleToggleLayout}
      />

      <main
        className={
          isPortrait
            ? 'flex-1 min-w-0 px-page-margin py-gutter-sm'
            : 'flex-1 min-w-0 px-page-margin md:px-gutter-lg py-gutter-sm md:py-gutter-lg'
        }
      >
        <div
          className={
            isPortrait
              ? 'w-full flex flex-col gap-gutter-sm'
              : 'max-w-7xl mx-auto flex flex-col md:flex-row md:items-start gap-gutter-sm md:gap-gutter-lg'
          }
        >
          <Sidebar
            currentGame={currentGame}
            doneCount={doneCount}
            totalCount={resolvedChapters.length}
            unitLabel={currentChaptersData.unitLabel}
            layoutMode={layoutMode}
            onSelectGame={handleSelectGame}
          />

          <section
            className={
              isPortrait
                ? 'order-3 flex-1 min-w-0 flex flex-col gap-gutter-sm'
                : 'order-3 md:order-2 flex-1 min-w-0 flex flex-col gap-gutter-sm md:gap-gutter-md'
            }
          >
            {currentPanel === 'chapters' && (
              <ChaptersPanel
                key={currentGame}
                title={currentChaptersData.title}
                items={resolvedChapters}
                comboCommand={comboCommand}
                onToggleChapter={handleToggleChapter}
              />
            )}

            {currentPanel === 'cheats' && (
              <CheatsPanel
                key={currentGame}
                cheats={GAME_CHEATS[currentGame]}
                chapters={resolvedChapters}
                builderTokens={builderTokens}
                comboCommand={comboCommand}
                layoutMode={layoutMode}
                onToggleToken={handleToggleBuilderToken}
                onResetBuilder={handleResetBuilder}
              />
            )}

            {currentPanel === 'advisor' && (
              <AdvisorPanel
                key={currentGame}
                adviceList={LOCAL_ADVICE[currentGame]}
                errors={GAME_ERRORS[currentGame]}
                chapters={resolvedChapters}
                layoutMode={layoutMode}
              />
            )}

            {currentPanel === 'equipment' && (
              <EquipmentPanel
                key={currentGame}
                equipment={getEquipmentForGame(currentGame)}
                layoutMode={layoutMode}
              />
            )}

            {currentPanel === 'map' && (
              <MapPanel
                key={currentGame}
                gameId={currentGame}
                layoutMode={layoutMode}
                sectors={resolvedSectors}
                activeSectorIdx={activeSectorIdx}
                chapters={resolvedChapters}
                onSelectSector={setActiveSectorIdx}
                onToggleCheckpoint={handleToggleCheckpoint}
              />
            )}

            {currentPanel === 'enemies' && (
              <EnemiesPanel
                key={currentGame}
                gameId={currentGame}
                gameTitle={currentMeta.title}
                layoutMode={layoutMode}
              />
            )}
          </section>

          <ModuleNav
            currentPanel={currentPanel}
            layoutMode={layoutMode}
            onSelectPanel={setCurrentPanel}
          />
        </div>
      </main>
    </div>
  );
}
