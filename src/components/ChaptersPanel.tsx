import { useMemo, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { ChapterFilter, ChapterItem } from '../types/hud';
import { CopyButton } from './CopyButton';

interface ChaptersPanelProps {
  title: string;
  items: ChapterItem[];
  comboCommand: string;
  onToggleChapter: (idx: number) => void;
}

const FILTERS: { id: ChapterFilter; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'next', label: 'Sıradaki' },
  { id: 'done', label: 'Tamamlanan' },
];

export function ChaptersPanel({
  title,
  items,
  comboCommand,
  onToggleChapter,
}: ChaptersPanelProps) {
  const [filter, setFilter] = useState<ChapterFilter>('all');
  const [search, setSearch] = useState('');

  const doneCount = useMemo(
    () => items.filter((item) => item.status === 'done').length,
    [items],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => filter === 'all' || item.status === filter)
      .filter(
        ({ item }) =>
          !query ||
          item.name.toLowerCase().includes(query) ||
          item.id.toLowerCase().includes(query) ||
          item.tip.toLowerCase().includes(query) ||
          item.map.toLowerCase().includes(query),
      );
  }, [items, filter, search]);

  return (
    <div className="flex flex-col gap-gutter-sm md:gap-gutter-md">
      <div className="rounded-none bg-surface-container-low border border-outline-variant p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
          <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-sm border theme-accent-soft tabular-nums whitespace-nowrap">
            {doneCount} / {items.length} TAMAMLANDI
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
            placeholder="Bölüm veya harita kodu ara (örn: c1a0, Ravenholm)..."
            className="w-full rounded-sm bg-surface-container-lowest border border-outline-variant focus:border-[var(--accent)] focus:outline-none pl-10 pr-gutter-md py-gutter-xs font-body text-body-md text-on-surface placeholder:text-outline"
          />
        </div>

        <div className="rounded-sm bg-surface-container-lowest border border-outline-variant p-gutter-xs sm:p-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs">
          <div className="flex items-center gap-gutter-xs min-w-0">
            <span className="font-label text-label-sm text-on-surface-variant uppercase shrink-0">
              BİRLEŞİK KONSOL:
            </span>
            <code className="font-label text-label-md theme-accent-text truncate select-all">
              {comboCommand}
            </code>
          </div>
          <CopyButton text={comboCommand} variant="accent" />
        </div>
      </div>

      <div className="flex flex-col gap-gutter-sm" aria-live="polite">
        {filtered.length === 0 ? (
          <div className="rounded-none bg-surface-container border border-outline-variant p-gutter-lg text-center text-on-surface-variant font-body text-body-md">
            Eşleşen bölüm bulunamadı.
          </div>
        ) : (
          filtered.map(({ item, idx }) => {
            const isDone = item.status === 'done';
            const isNext = item.status === 'next';
            const badgeClass = isDone
              ? 'bg-success-container text-on-success-container border-success'
              : isNext
                ? 'theme-accent-soft'
                : 'bg-surface-container-highest text-on-surface-variant border-outline-variant';
            const badgeText = isDone ? 'TAMAMLANDI' : isNext ? 'SIRADAKİ' : 'KİLİTLİ';

            return (
              <article
                key={`${item.id}-${item.map}`}
                className={`rounded-none bg-surface-container border p-gutter-md flex flex-col gap-gutter-xs ${
                  isNext ? 'theme-accent-border border-l-4' : 'border-outline-variant'
                }`}
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="flex items-start gap-gutter-sm min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleChapter(idx)}
                      aria-label={`${item.name} tamamlandı olarak işaretle`}
                      className={`mt-0.5 w-6 h-6 rounded-sm border flex items-center justify-center shrink-0 transition-colors duration-state-change cursor-pointer ${
                        isDone
                          ? 'bg-success border-success text-on-success'
                          : 'bg-surface-container-lowest border-outline text-transparent hover:border-[var(--accent)]'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm text-on-surface-variant uppercase">
                        {item.id}
                      </span>
                      <h3
                        className={`font-title text-title-md ${
                          isDone ? 'text-on-surface-variant line-through' : 'text-on-surface'
                        }`}
                      >
                        {item.name}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border uppercase whitespace-nowrap ${badgeClass}`}
                  >
                    {badgeText}
                  </span>
                </div>

                <p className="font-body text-body-md text-on-surface">{item.tip}</p>

                <div className="flex items-center justify-between gap-gutter-xs rounded-sm bg-surface-container-lowest border border-outline-variant px-gutter-sm py-gutter-xs">
                  <div className="flex items-center gap-gutter-xs min-w-0">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase shrink-0">
                      HARİTA:
                    </span>
                    <code className="font-label text-label-md theme-accent-text truncate select-all">
                      {item.map}
                    </code>
                  </div>
                  <CopyButton text={item.map} />
                </div>

                <details className="group pt-gutter-xs border-t border-outline-variant">
                  <summary className="cursor-pointer list-none flex items-center justify-between text-on-surface-variant hover:text-on-surface font-label text-label-md py-gutter-xs">
                    <span>Kısa Taktik Not</span>
                    <ChevronDown className="w-4 h-4 transition-transform duration-150 group-open:rotate-180" />
                  </summary>
                  <p className="font-body text-body-sm text-on-surface-variant pt-gutter-xs">
                    {item.detail}
                  </p>
                </details>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
