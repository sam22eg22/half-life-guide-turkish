import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ChapterItem, CheatFilter, GameCheats, LayoutMode } from '../types/hud';
import { CopyButton } from './CopyButton';

interface CheatsPanelProps {
  cheats: GameCheats;
  chapters: ChapterItem[];
  builderTokens: string[];
  comboCommand: string;
  layoutMode: LayoutMode;
  onToggleToken: (token: string) => void;
  onResetBuilder: () => void;
}

const FILTERS: { id: CheatFilter; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'maps', label: 'Harita Kodları' },
  { id: 'cheats', label: 'Konsol' },
];

export function CheatsPanel({
  cheats,
  chapters,
  builderTokens,
  comboCommand,
  layoutMode,
  onToggleToken,
  onResetBuilder,
}: CheatsPanelProps) {
  const [filter, setFilter] = useState<CheatFilter>('all');
  const [search, setSearch] = useState('');
  const isPortrait = layoutMode === 'portrait';

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const cheatItems = cheats.commands.map((c) => ({ ...c, kind: 'cheats' as const }));
    const mapItems = chapters.map((ch) => ({
      cmd: ch.map,
      tag: 'HARİTA KODU',
      desc: `${ch.id} — ${ch.name}`,
      kind: 'maps' as const,
    }));

    return [...cheatItems, ...mapItems]
      .filter((item) => filter === 'all' || item.kind === filter)
      .filter(
        (item) =>
          !query ||
          item.cmd.toLowerCase().includes(query) ||
          item.desc.toLowerCase().includes(query) ||
          item.tag.toLowerCase().includes(query),
      );
  }, [cheats, chapters, filter, search]);

  return (
    <div className="flex flex-col gap-gutter-sm md:gap-gutter-md">
      <div className="rounded-none bg-surface-container-low border border-outline-variant p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">{cheats.title}</h2>
          <span className="font-label text-label-sm theme-accent-text uppercase whitespace-nowrap">
            TEK DOKUNUŞLA KOPYALA
          </span>
        </div>

        <div className="flex flex-wrap gap-gutter-xs">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-gutter-md py-gutter-xs rounded-sm border font-label text-label-md uppercase transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                  active
                    ? 'theme-accent-bg theme-accent-border'
                    : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Komut, harita kodu veya açıklama ara (örn: god, map c1a0)..."
            className="w-full rounded-sm bg-surface-container-lowest border border-outline-variant focus:border-[var(--accent)] focus:outline-none pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-outline"
          />
        </div>
      </div>

      {/* Interactive Unified Console Builder */}
      <div className="rounded-none bg-surface-container-low border border-outline-variant p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-xs">
          <h3 className="font-title text-title-md text-on-surface uppercase">
            Birleşik Konsol Satırı
          </h3>
          <button
            type="button"
            onClick={onResetBuilder}
            className="font-label text-label-sm text-on-surface-variant hover:text-on-surface uppercase cursor-pointer"
          >
            Sıfırla
          </button>
        </div>

        <div className="flex flex-wrap gap-gutter-xs">
          {cheats.builderOptions.map((tok) => {
            const active = builderTokens.includes(tok);
            return (
              <button
                key={tok}
                type="button"
                onClick={() => onToggleToken(tok)}
                className={`px-gutter-sm py-gutter-xs rounded-sm border transition-colors duration-state-change font-label text-label-sm cursor-pointer whitespace-nowrap ${
                  active
                    ? 'theme-accent-soft'
                    : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {active ? `✓ ${tok}` : `+ ${tok}`}
              </button>
            );
          })}
        </div>

        <div className="rounded-sm bg-surface-container-lowest border border-outline-variant p-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <code className="font-label text-label-md theme-accent-text break-all select-all">
            {comboCommand}
          </code>
          <CopyButton text={comboCommand} variant="accent" size="md" />
        </div>
      </div>

      {/* Cheat & Map Cards Grid */}
      <div
        className={
          isPortrait
            ? 'grid grid-cols-1 gap-gutter-sm'
            : 'grid grid-cols-1 lg:grid-cols-2 gap-gutter-sm'
        }
        aria-live="polite"
      >
        {filtered.length === 0 ? (
          <div className="col-span-full rounded-none bg-surface-container border border-outline-variant p-gutter-lg text-center text-on-surface-variant font-body text-body-md">
            Aranan komut veya harita kodu bulunamadı.
          </div>
        ) : (
          filtered.map((item) => (
            <article
              key={`${item.kind}-${item.cmd}-${item.desc}`}
              className="rounded-none bg-surface-container border border-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border theme-accent-soft uppercase whitespace-nowrap">
                  {item.tag}
                </span>
                <CopyButton text={item.cmd} />
              </div>
              <div className="rounded-sm bg-surface-container-lowest border border-outline-variant px-gutter-sm py-gutter-xs">
                <code className="font-label text-label-md theme-accent-text break-all select-all">
                  {item.cmd}
                </code>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">{item.desc}</p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
