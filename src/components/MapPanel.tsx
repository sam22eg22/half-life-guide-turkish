import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Map as MapIcon,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BlueprintLayer,
  BlueprintPin,
  BlueprintRoom,
  getChapterBlueprint,
  getPinLayer,
  getPinVisualStyle,
} from '../data/blueprints';
import { ChapterItem, GameId, LayoutMode, MapSector } from '../types/hud';
import { CopyButton } from './CopyButton';

interface MapPanelProps {
  gameId: GameId;
  layoutMode: LayoutMode;
  sectors: MapSector[];
  activeSectorIdx: number;
  chapters: ChapterItem[];
  onSelectSector: (idx: number) => void;
  onToggleCheckpoint: (sectorIdx: number, taskIdx: number) => void;
}

type SelectedItem =
  | { type: 'room'; data: BlueprintRoom }
  | { type: 'pin'; data: BlueprintPin };

const LAYER_BUTTONS: { id: BlueprintLayer; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'health', label: 'Can & HEV' },
  { id: 'combat', label: 'Silah & Cephane' },
  { id: 'mission', label: 'Görev & Sır' },
  { id: 'hazard', label: 'Tehlike' },
];

const ROOM_KIND_LABEL: Record<BlueprintRoom['kind'], string> = {
  entry: 'GİRİŞ ALANI',
  exit: 'ÇIKIŞ ALANI',
  corridor: 'KORİDOR',
  elevator: 'ASANSÖR',
  stairs: 'MERDİVEN',
  vent: 'HAVALANDIRMA',
  room: 'ODA',
};

function wrapRoomName(name: string, maxWidth: number): string[] {
  const maxChars = maxWidth <= 122 ? 11 : maxWidth <= 176 ? 16 : 24;
  if (name.length <= maxChars) return [name];
  const words = name.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (`${current} ${word}`.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function getPinBadgeWidth(tag: string): number {
  return Math.max(46, tag.length * 7.4 + 14);
}

export function MapPanel({
  gameId,
  layoutMode,
  sectors,
  activeSectorIdx,
  chapters,
  onSelectSector,
  onToggleCheckpoint,
}: MapPanelProps) {
  const isPortrait = layoutMode === 'portrait';

  // Pick a meaningful initial chapter (HL1 starts on c1a0 Anormal Maddeler blueprint)
  const [chapterIdx, setChapterIdx] = useState<number>(() => {
    if (gameId === 'hl1') {
      const idx = chapters.findIndex((c) => c.map.includes('c1a0'));
      return idx >= 0 ? idx : 0;
    }
    const nextIdx = chapters.findIndex((c) => c.status === 'next');
    return nextIdx >= 0 ? nextIdx : 0;
  });

  const [activeLayer, setActiveLayer] = useState<BlueprintLayer>('all');
  const [zoom, setZoom] = useState<number>(1);
  const [selected, setSelected] = useState<SelectedItem | null>(null);

  const safeChapterIdx = Math.min(Math.max(chapterIdx, 0), chapters.length - 1);
  const chapter = chapters[safeChapterIdx] || chapters[0];

  const blueprint = useMemo(
    () => getChapterBlueprint(gameId, chapter, safeChapterIdx),
    [gameId, chapter, safeChapterIdx],
  );

  const visiblePins = useMemo(() => {
    if (activeLayer === 'all') return blueprint.pins;
    return blueprint.pins.filter((pin) => getPinLayer(pin.kind) === activeLayer);
  }, [blueprint.pins, activeLayer]);

  const activeSelection: SelectedItem = useMemo(() => {
    if (selected) {
      if (selected.type === 'room') {
        const stillExists = blueprint.rooms.find((r) => r.id === selected.data.id);
        if (stillExists) return { type: 'room', data: stillExists };
      } else {
        const stillVisible = visiblePins.find((p) => p.id === selected.data.id);
        if (stillVisible) return { type: 'pin', data: stillVisible };
      }
    }
    return { type: 'room', data: blueprint.rooms[0] };
  }, [selected, blueprint.rooms, visiblePins]);

  const safeSectorIdx = Math.min(activeSectorIdx, sectors.length - 1);
  const sector = sectors[safeSectorIdx];
  const doneCount = sector.tasks.filter((t) => t.done).length;

  const routePath = blueprint.route
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');

  const handleSelectChapter = (nextIdx: number) => {
    const clamped = Math.min(Math.max(nextIdx, 0), chapters.length - 1);
    setChapterIdx(clamped);
    setSelected(null);
    const mappedSector = Math.min(Math.floor(clamped / Math.max(1, Math.ceil(chapters.length / sectors.length))), sectors.length - 1);
    onSelectSector(mappedSector);
  };

  const handleZoomOut = () => setZoom((z) => Math.max(0.6, Math.round((z - 0.2) * 10) / 10));
  const handleZoomIn = () => setZoom((z) => Math.min(2.2, Math.round((z + 0.2) * 10) / 10));
  const handleZoomReset = () => setZoom(1);

  const svgPixelWidth = Math.round((isPortrait ? 680 : blueprint.viewBoxW) * zoom);

  return (
    <div className="flex flex-col gap-gutter-sm md:gap-gutter-md">
      {/* Main Blueprint Container */}
      <div className="rounded-none bg-surface-container-low border border-outline-variant p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-sm">
        {/* Title & Chapter Code Header */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
          <div className="flex items-center gap-gutter-xs min-w-0">
            <MapIcon className="w-5 h-5 theme-accent-text shrink-0" />
            <h2 className="font-headline text-headline-md text-on-surface truncate">
              Mimari Kroki &amp; Harita
            </h2>
          </div>
          <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border theme-accent-soft uppercase whitespace-nowrap">
            {blueprint.chapterId} // {blueprint.mapCmd.replace('map ', '').toUpperCase()}
          </span>
        </div>

        {/* Chapter Switcher (Separate Blueprint Per Chapter) */}
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => handleSelectChapter(safeChapterIdx - 1)}
            disabled={safeChapterIdx === 0}
            aria-label="Önceki Bölüm Krokisi"
            className="shrink-0 w-9 h-9 rounded-sm bg-surface-container border border-outline-variant hover:border-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-on-surface cursor-pointer transition-colors duration-state-change"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <select
            aria-label="Kroki Bölümü Seç"
            value={safeChapterIdx}
            onChange={(e) => handleSelectChapter(Number(e.target.value))}
            className="flex-1 min-w-0 h-9 rounded-sm bg-surface-container-lowest border border-outline-variant focus:border-[var(--accent)] focus:outline-none px-gutter-sm font-label text-label-sm text-on-surface truncate cursor-pointer"
          >
            {chapters.map((ch, idx) => (
              <option key={`${ch.id}-${ch.map}`} value={idx} className="bg-surface-container-low text-on-surface">
                {ch.id} — {ch.name} ({ch.map.replace('map ', '')})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => handleSelectChapter(safeChapterIdx + 1)}
            disabled={safeChapterIdx === chapters.length - 1}
            aria-label="Sonraki Bölüm Krokisi"
            className="shrink-0 w-9 h-9 rounded-sm bg-surface-container border border-outline-variant hover:border-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-on-surface cursor-pointer transition-colors duration-state-change"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Layer Filter Buttons + Zoom Controls */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-xs border-b border-outline-variant pb-gutter-xs">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Kroki Katman Filtreleri">
            {LAYER_BUTTONS.map((layer) => {
              const active = activeLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayer(layer.id)}
                  className={`px-gutter-sm py-1 rounded-sm border font-label text-label-sm whitespace-nowrap cursor-pointer transition-colors duration-state-change ${
                    active
                      ? 'theme-accent-bg theme-accent-border'
                      : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {layer.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 shrink-0" aria-label="Kroki Yakınlaştırma">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 0.6}
              aria-label="Uzaklaştır"
              className="w-7 h-7 rounded-sm bg-surface-container border border-outline-variant hover:border-[var(--accent)] disabled:opacity-40 flex items-center justify-center text-on-surface cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-label text-label-sm text-on-surface-variant w-11 text-center tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= 2.2}
              aria-label="Yakınlaştır"
              className="w-7 h-7 rounded-sm bg-surface-container border border-outline-variant hover:border-[var(--accent)] disabled:opacity-40 flex items-center justify-center text-on-surface cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            {zoom !== 1 && (
              <button
                type="button"
                onClick={handleZoomReset}
                aria-label="Yakınlaştırmayı Sıfırla"
                className="w-7 h-7 rounded-sm bg-surface-container border border-outline-variant hover:border-[var(--accent)] flex items-center justify-center text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable / Zoomable Architectural Top-Down SVG Blueprint */}
        <div className="rounded-none bg-surface-container-lowest border border-outline-variant p-gutter-xs">
          <div className="flex items-center justify-between px-1 pb-1 text-on-surface-variant font-label text-label-sm">
            <span className="truncate uppercase">{blueprint.templateLabel}</span>
            <span className="shrink-0 tabular-nums">
              {visiblePins.length} / {blueprint.pins.length} PİN
            </span>
          </div>

          <div className="hud-scroll w-full overflow-x-auto overflow-y-hidden border border-outline-variant bg-[#090B0E]">
            <svg
              viewBox={`0 0 ${blueprint.viewBoxW} ${blueprint.viewBoxH}`}
              style={{
                width: isPortrait || zoom > 1 ? `${svgPixelWidth}px` : '100%',
                minWidth: isPortrait ? `${Math.round(680 * zoom)}px` : undefined,
                height: 'auto',
              }}
              className="block select-none"
              role="img"
              aria-label={`${blueprint.chapterName} mimari üstten görünüm krokisi`}
            >
              <defs>
                <pattern
                  id="bp-grid-minor"
                  width="20"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 20 0 L 0 0 0 20"
                    fill="none"
                    stroke="#171C24"
                    strokeWidth="0.7"
                  />
                </pattern>
                <pattern
                  id="bp-grid-major"
                  width="100"
                  height="100"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="100" height="100" fill="url(#bp-grid-minor)" />
                  <path
                    d="M 100 0 L 0 0 0 100"
                    fill="none"
                    stroke="#212834"
                    strokeWidth="1"
                  />
                </pattern>
                <marker
                  id="route-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
                </marker>
              </defs>

              {/* Drafting Grid Background */}
              <rect
                x="0"
                y="0"
                width={blueprint.viewBoxW}
                height={blueprint.viewBoxH}
                fill="url(#bp-grid-major)"
              />

              {/* Doorway / Corridor Connection Thresholds */}
              {blueprint.doors.map((door, idx) => (
                <g key={`door-${idx}`}>
                  <line
                    x1={door.x1}
                    y1={door.y1}
                    x2={door.x2}
                    y2={door.y2}
                    stroke={door.locked ? '#F87171' : '#38BDF8'}
                    strokeWidth={door.locked ? 4 : 6}
                    strokeDasharray={door.locked ? '4 3' : undefined}
                    strokeOpacity="0.85"
                  />
                  {/* Outer wall threshold frame */}
                  <line
                    x1={door.x1}
                    y1={door.y1}
                    x2={door.x2}
                    y2={door.y2}
                    stroke={door.locked ? '#FECACA' : '#93C5FD'}
                    strokeWidth="1.2"
                  />
                </g>
              ))}

              {/* Architectural Rooms */}
              {blueprint.rooms.map((room) => {
                const isSelected =
                  activeSelection.type === 'room' && activeSelection.data.id === room.id;
                const fillMap: Record<BlueprintRoom['kind'], string> = {
                  entry: '#13202B',
                  exit: '#0D241C',
                  corridor: '#171C23',
                  elevator: '#1E2126',
                  stairs: '#192028',
                  vent: '#121920',
                  room: '#141920',
                };
                const baseStroke =
                  room.kind === 'entry'
                    ? 'var(--accent)'
                    : room.kind === 'exit'
                      ? '#34D399'
                      : room.kind === 'vent'
                        ? '#64748B'
                        : '#4B5563';

                const lines = wrapRoomName(room.name, room.w);
                const fontSize = room.w <= 122 ? 12 : room.h <= 56 ? 12 : 14;
                const lineHeight = fontSize + 3;
                const centerY = room.y + room.h / 2 - ((lines.length - 1) * lineHeight) / 2;

                return (
                  <g
                    key={room.id}
                    onClick={() => setSelected({ type: 'room', data: room })}
                    role="button"
                    tabIndex={0}
                    aria-label={`${room.name} odası`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelected({ type: 'room', data: room });
                      }
                    }}
                    className="cursor-pointer"
                  >
                    {/* Room Floor & Wall Stroke */}
                    <rect
                      x={room.x}
                      y={room.y}
                      width={room.w}
                      height={room.h}
                      fill={fillMap[room.kind]}
                      stroke={isSelected ? 'var(--accent)' : baseStroke}
                      strokeWidth={isSelected ? 3 : 2}
                      strokeDasharray={room.kind === 'vent' ? '6 3' : undefined}
                    />

                    {/* Subtle Inner Architectural Wall Frame */}
                    {room.w > 70 && room.h > 42 && (
                      <rect
                        x={room.x + 4}
                        y={room.y + 4}
                        width={room.w - 8}
                        height={room.h - 8}
                        fill="none"
                        stroke={isSelected ? 'var(--accent)' : '#2C323B'}
                        strokeWidth="0.8"
                        strokeOpacity="0.6"
                      />
                    )}

                    {/* Elevator Cross-Shaft Symbol */}
                    {room.kind === 'elevator' && (
                      <g stroke="#4B5563" strokeWidth="1.1" strokeOpacity="0.55">
                        <line x1={room.x + 8} y1={room.y + 8} x2={room.x + room.w - 8} y2={room.y + room.h - 8} />
                        <line x1={room.x + room.w - 8} y1={room.y + 8} x2={room.x + 8} y2={room.y + room.h - 8} />
                      </g>
                    )}

                    {/* Staircase Parallel Step Bars */}
                    {room.kind === 'stairs' && (
                      <g stroke="#4B5563" strokeWidth="1.2" strokeOpacity="0.55">
                        {Array.from({ length: Math.min(7, Math.floor((room.h - 20) / 16)) }).map((_, sIdx) => {
                          const stepY = room.y + 16 + sIdx * 16;
                          return (
                            <line
                              key={`st-${sIdx}`}
                              x1={room.x + 10}
                              y1={stepY}
                              x2={room.x + room.w - 10}
                              y2={stepY}
                            />
                          );
                        })}
                      </g>
                    )}

                    {/* Vent Slatted Duct Marks */}
                    {room.kind === 'vent' && (
                      <g stroke="#334155" strokeWidth="1" strokeOpacity="0.7">
                        {Array.from({ length: Math.min(9, Math.floor((room.w - 24) / 24)) }).map((_, vIdx) => {
                          const vx = room.x + 18 + vIdx * 24;
                          return (
                            <line
                              key={`vt-${vIdx}`}
                              x1={vx}
                              y1={room.y + 6}
                              x2={vx + 8}
                              y2={room.y + room.h - 6}
                            />
                          );
                        })}
                      </g>
                    )}

                    {/* Architectural Kind Mini-Header (Top-left inside box) */}
                    {room.h >= 72 && (
                      <text
                        x={room.x + 10}
                        y={room.y + 16}
                        fill={
                          room.kind === 'entry'
                            ? 'var(--accent)'
                            : room.kind === 'exit'
                              ? '#34D399'
                              : '#6E7785'
                        }
                        fontFamily="Geist Mono, monospace"
                        fontSize="9"
                        fontWeight="600"
                        letterSpacing="0.5"
                      >
                        {ROOM_KIND_LABEL[room.kind]}
                      </text>
                    )}

                    {/* Room Title Directly Inside Box (Large & Readable) */}
                    {lines.map((line, lIdx) => (
                      <text
                        key={`${room.id}-l-${lIdx}`}
                        x={room.x + room.w / 2}
                        y={centerY + lIdx * lineHeight}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={isSelected ? '#FFFFFF' : '#E5E9F0'}
                        fontFamily="Space Grotesk, sans-serif"
                        fontSize={fontSize}
                        fontWeight="700"
                        style={{ paintOrder: 'stroke', stroke: '#0D1117', strokeWidth: 3 }}
                      >
                        {line}
                      </text>
                    ))}
                  </g>
                );
              })}

              {/* Directional Entry -> Exit Flow Route */}
              {blueprint.route.length >= 2 && (
                <path
                  d={routePath}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.2"
                  strokeDasharray="6 5"
                  strokeOpacity="0.8"
                  markerEnd="url(#route-arrow)"
                  pointerEvents="none"
                />
              )}

              {/* Entry & Exit Direction Badges */}
              <g pointerEvents="none">
                <rect
                  x={blueprint.entryPos.x - 22}
                  y={blueprint.entryPos.y - 10}
                  width="44"
                  height="18"
                  rx="2"
                  fill="var(--accent)"
                />
                <text
                  x={blueprint.entryPos.x}
                  y={blueprint.entryPos.y + 3}
                  textAnchor="middle"
                  fill="#111214"
                  fontFamily="Geist Mono, monospace"
                  fontSize="9"
                  fontWeight="700"
                >
                  GİRİŞ
                </text>

                <rect
                  x={blueprint.exitPos.x - 22}
                  y={blueprint.exitPos.y - 10}
                  width="44"
                  height="18"
                  rx="2"
                  fill="#34D399"
                />
                <text
                  x={blueprint.exitPos.x}
                  y={blueprint.exitPos.y + 3}
                  textAnchor="middle"
                  fill="#052E16"
                  fontFamily="Geist Mono, monospace"
                  fontSize="9"
                  fontWeight="700"
                >
                  ÇIKIŞ
                </text>
              </g>

              {/* Corner Item & Hazard Pins */}
              {visiblePins.map((pin) => {
                const style = getPinVisualStyle(pin.kind);
                const isSelected =
                  activeSelection.type === 'pin' && activeSelection.data.id === pin.id;
                const badgeW = getPinBadgeWidth(style.tag);

                return (
                  <g
                    key={pin.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected({ type: 'pin', data: pin });
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${style.tag} ${pin.label}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelected({ type: 'pin', data: pin });
                      }
                    }}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <rect
                        x={pin.x - badgeW / 2 - 4}
                        y={pin.y - 14}
                        width={badgeW + 8}
                        height={28}
                        rx="3"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                    )}
                    <rect
                      x={pin.x - badgeW / 2}
                      y={pin.y - 10}
                      width={badgeW}
                      height={20}
                      rx="2"
                      fill={style.bg}
                      stroke={style.border}
                      strokeWidth={isSelected ? 2 : 1.5}
                    />
                    <text
                      x={pin.x}
                      y={pin.y + 3.5}
                      textAnchor="middle"
                      fill={style.text}
                      fontFamily="Geist Mono, monospace"
                      fontSize="9.5"
                      fontWeight="700"
                    >
                      {style.tag}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {isPortrait && (
            <p className="mt-1 px-1 font-label text-label-sm text-on-surface-variant text-center">
              ← Krokiyi yatay kaydır veya + / - ile yakınlaştır →
            </p>
          )}
        </div>

        {/* Compact Legend Bar */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 font-label text-label-sm text-on-surface-variant">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#3A2000] border border-[#FF8C00]" />
            [HEV]
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#064E3B] border border-[#34D399]" />
            [CAN]
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#332605] border border-[#FBBF24]" />
            [CEPHANE]
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0B2545] border border-[#38BDF8]" />
            [SİLAH]
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#1E293B] border border-[#93C5FD]" />
            [ŞALTER]
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#2E1065] border border-[#C084FC]" />
            [SIR]
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#450A0A] border border-[#F87171]" />
            [TEHLİKE]
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-0.5 bg-[#38BDF8]" />
            Kapı
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-0.5 bg-[#F87171]" />
            Kilitli
          </span>
        </div>

        {/* Selected Room / Pin Detail Box */}
        <div
          className="rounded-none bg-surface-container border border-outline-variant p-gutter-sm flex flex-col gap-gutter-xs"
          aria-live="polite"
        >
          {activeSelection.type === 'pin' ? (
            (() => {
              const pin = activeSelection.data;
              const style = getPinVisualStyle(pin.kind);
              const cmdToCopy = pin.cmd || blueprint.mapCmd;
              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                    <div className="flex items-center gap-gutter-xs min-w-0">
                      <Crosshair className="w-4 h-4 shrink-0" style={{ color: style.border }} />
                      <h3 className="font-title text-title-md text-on-surface truncate">
                        {pin.label}
                      </h3>
                    </div>
                    <span
                      className="font-label text-label-sm px-gutter-xs py-0.5 rounded-sm border uppercase whitespace-nowrap"
                      style={{
                        backgroundColor: style.bg,
                        borderColor: style.border,
                        color: style.text,
                      }}
                    >
                      {style.tag} {style.title}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface">{pin.desc}</p>
                  <p className="font-label text-label-sm text-on-surface-variant">
                    <span className="text-on-surface uppercase">Konum Tarifi:</span>{' '}
                    {pin.roomName} — {pin.locationNote}
                  </p>
                  <div className="rounded-sm bg-surface-container-lowest border border-outline-variant px-gutter-sm py-gutter-xs flex items-center justify-between gap-gutter-sm">
                    <code className="font-label text-label-md theme-accent-text truncate select-all">
                      {cmdToCopy}
                    </code>
                    <CopyButton text={cmdToCopy} variant="accent" />
                  </div>
                </>
              );
            })()
          ) : (
            (() => {
              const room = activeSelection.data;
              const cmdToCopy = room.cmd || blueprint.mapCmd;
              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                    <h3 className="font-title text-title-md text-on-surface">{room.name}</h3>
                    <span className="font-label text-label-sm px-gutter-xs py-0.5 rounded-sm border theme-accent-soft uppercase whitespace-nowrap">
                      {ROOM_KIND_LABEL[room.kind]}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface">{room.desc}</p>
                  <p className="font-label text-label-sm text-on-surface-variant">
                    <span className="text-on-surface uppercase">Konum Tarifi:</span>{' '}
                    {room.locationNote}
                  </p>
                  <div className="rounded-sm bg-surface-container-lowest border border-outline-variant px-gutter-sm py-gutter-xs flex items-center justify-between gap-gutter-sm">
                    <code className="font-label text-label-md theme-accent-text truncate select-all">
                      {cmdToCopy}
                    </code>
                    <CopyButton text={cmdToCopy} variant="accent" />
                  </div>
                </>
              );
            })()
          )}
        </div>
      </div>

      {/* Persistent Sector Checkpoints */}
      <div className="rounded-none bg-surface-container-low border border-outline-variant p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-xs border-b border-outline-variant pb-gutter-xs">
          <h3 className="font-title text-title-md text-on-surface uppercase">
            Kontrol Noktaları — {sector.short}
          </h3>
          <span className="font-label text-label-sm theme-accent-text tabular-nums">
            {doneCount} / {sector.tasks.length}
          </span>
        </div>

        <div className="flex flex-wrap gap-1">
          {sectors.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectSector(idx)}
              className={`px-gutter-xs py-0.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer transition-colors duration-state-change whitespace-nowrap ${
                idx === safeSectorIdx
                  ? 'theme-accent-soft'
                  : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {idx + 1}. {s.short}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-gutter-xs">
          {sector.tasks.map((task, idx) => (
            <button
              key={task.t}
              type="button"
              onClick={() => onToggleCheckpoint(safeSectorIdx, idx)}
              className={`w-full text-left rounded-none bg-surface-container border p-gutter-sm flex items-center gap-gutter-sm cursor-pointer transition-colors duration-state-change ${
                task.done ? 'border-success' : 'border-outline-variant hover:border-[var(--accent)]'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-sm border flex items-center justify-center shrink-0 ${
                  task.done
                    ? 'bg-success border-success text-on-success'
                    : 'bg-surface-container-lowest border-outline text-transparent'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
              </span>
              <span
                className={`font-body text-body-sm ${
                  task.done ? 'line-through text-on-surface-variant' : 'text-on-surface'
                }`}
              >
                {task.t}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
