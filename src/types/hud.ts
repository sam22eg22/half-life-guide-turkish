export type GameId = 'hl1' | 'bs' | 'decay' | 'cs16' | 'hl2' | 'ep1' | 'ep2';

export type PanelId = 'chapters' | 'cheats' | 'advisor' | 'equipment' | 'map' | 'enemies';

export type LayoutMode = 'landscape' | 'portrait';

export type ChapterStatus = 'done' | 'next' | 'locked';

export type ChapterFilter = 'all' | 'next' | 'done';

export type CheatFilter = 'all' | 'maps' | 'cheats';

export type DangerLevel = 'Tümü' | 'Düşük' | 'Orta' | 'Yüksek' | 'Çok Yüksek';

export interface GameMeta {
  id: GameId;
  subtitle: string;
  title: string;
  cardTag: string;
  desc: string;
  accentHex: string;
  cardBgClass: string;
  cardBorderClass: string;
  cardTextClass: string;
  cardHoverBorderClass: string;
  cardSubtitleClass: string;
  pillBgClass: string;
  pillTextClass: string;
}

export interface ChapterItem {
  id: string;
  map: string;
  name: string;
  status: ChapterStatus;
  tip: string;
  detail: string;
}

export interface GameChapters {
  title: string;
  unitLabel: string;
  items: ChapterItem[];
}

export interface CheatCommand {
  cmd: string;
  tag: string;
  desc: string;
}

export interface GameCheats {
  title: string;
  commands: CheatCommand[];
  builderOptions: string[];
}

export interface AdviceItem {
  keys: string;
  step: string;
  title: string;
  body: string;
  cmd?: string;
}

export interface ErrorItem {
  cat: string;
  title: string;
  desc: string;
  cmd: string;
}

export interface EquipmentItem {
  name: string;
  role: string;
  dmg: number;
  spd: number;
  ammo: number;
  cmd: string;
  note: string;
}

export interface GameEquipment {
  title: string;
  combo: string;
  items: EquipmentItem[];
}

export interface MapTask {
  t: string;
  done: boolean;
}

export interface MapSector {
  id: string;
  short: string;
  x: number;
  y: number;
  tags: string[];
  rooms: string[];
  items: string[];
  tasks: MapTask[];
}

export interface EnemyItem {
  name: string;
  danger: Exclude<DangerLevel, 'Tümü'>;
  hp: string;
  appearance: string;
  weak: string;
  weapon: string;
  tactic: string;
  games: GameId[];
  part: string;
}
