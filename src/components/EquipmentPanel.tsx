import { GameEquipment, LayoutMode } from '../types/hud';
import { CopyButton } from './CopyButton';

interface EquipmentPanelProps {
  equipment: GameEquipment;
  layoutMode: LayoutMode;
}

export function EquipmentPanel({ equipment, layoutMode }: EquipmentPanelProps) {
  const isPortrait = layoutMode === 'portrait';

  return (
    <div className="flex flex-col gap-gutter-sm md:gap-gutter-md">
      <div className="rounded-none bg-surface-container-low border border-outline-variant p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">{equipment.title}</h2>
          <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border theme-accent-soft uppercase whitespace-nowrap">
            {equipment.items.length} DONANIM
          </span>
        </div>

        <div className="rounded-sm bg-surface-container-lowest border border-outline-variant p-gutter-xs sm:p-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs">
          <code className="font-label text-label-md theme-accent-text truncate select-all">
            {equipment.combo}
          </code>
          <CopyButton text={equipment.combo} label="Toplu Kopyala" variant="accent" />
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
        {equipment.items.map((w) => (
          <article
            key={w.name}
            className="rounded-none bg-surface-container border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
          >
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="min-w-0">
                <span className="font-label text-label-sm theme-accent-text uppercase">
                  {w.role}
                </span>
                <h3 className="font-title text-title-md text-on-surface">{w.name}</h3>
              </div>
              <CopyButton text={w.cmd} />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <StatRow label="HASAR" value={w.dmg} />
              <StatRow label="HIZ" value={w.spd} />
              <StatRow label="MÜHİMMAT" value={w.ammo} />
            </div>

            <div className="rounded-sm bg-surface-container-lowest border border-outline-variant px-gutter-sm py-gutter-xs">
              <code className="font-label text-label-sm theme-accent-text select-all">{w.cmd}</code>
            </div>

            <p className="font-body text-body-sm text-on-surface-variant">{w.note}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center justify-between font-label text-label-sm text-on-surface-variant">
        <span>{label}</span>
        <span className="tabular-nums">{value}%</span>
      </div>
      <div className="w-full h-1.5 bg-surface-container-lowest border border-outline-variant">
        <div
          className="h-full theme-accent-bg transition-all duration-200 ease-out"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
