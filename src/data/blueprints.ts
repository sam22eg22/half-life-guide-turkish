import { ChapterItem, GameId } from '../types/hud';

export type BlueprintLayer = 'all' | 'health' | 'combat' | 'mission' | 'hazard';

export type PinKind = 'HEV' | 'CAN' | 'CEPHANE' | 'SİLAH' | 'ŞALTER' | 'SIR' | 'TEHLİKE';

export type RoomKind = 'room' | 'corridor' | 'elevator' | 'stairs' | 'vent' | 'entry' | 'exit';

export interface BlueprintRoom {
  id: string;
  name: string;
  kind: RoomKind;
  x: number;
  y: number;
  w: number;
  h: number;
  desc: string;
  locationNote: string;
  cmd?: string;
}

export interface BlueprintDoor {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  locked?: boolean;
  label?: string;
}

export interface BlueprintPin {
  id: string;
  kind: PinKind;
  label: string;
  x: number;
  y: number;
  roomName: string;
  locationNote: string;
  desc: string;
  cmd?: string;
}

export interface BlueprintRoutePoint {
  x: number;
  y: number;
}

export interface ChapterBlueprint {
  mapCmd: string;
  chapterId: string;
  chapterName: string;
  templateLabel: string;
  viewBoxW: number;
  viewBoxH: number;
  rooms: BlueprintRoom[];
  doors: BlueprintDoor[];
  route: BlueprintRoutePoint[];
  pins: BlueprintPin[];
  entryPos: { x: number; y: number };
  exitPos: { x: number; y: number };
}

export function getPinLayer(kind: PinKind): Exclude<BlueprintLayer, 'all'> {
  if (kind === 'HEV' || kind === 'CAN') return 'health';
  if (kind === 'SİLAH' || kind === 'CEPHANE') return 'combat';
  if (kind === 'ŞALTER' || kind === 'SIR') return 'mission';
  return 'hazard';
}

export function getPinVisualStyle(kind: PinKind): {
  bg: string;
  border: string;
  text: string;
  tag: string;
  title: string;
} {
  switch (kind) {
    case 'HEV':
      return {
        bg: '#3A2000',
        border: '#FF8C00',
        text: '#FFB76B',
        tag: '[HEV]',
        title: 'HEV Şarj',
      };
    case 'CAN':
      return {
        bg: '#064E3B',
        border: '#34D399',
        text: '#A7F3D0',
        tag: '[CAN]',
        title: 'Sağlık / Medkit',
      };
    case 'CEPHANE':
      return {
        bg: '#332605',
        border: '#FBBF24',
        text: '#FDE68A',
        tag: '[CEPHANE]',
        title: 'Mühimmat',
      };
    case 'SİLAH':
      return {
        bg: '#0B2545',
        border: '#38BDF8',
        text: '#BAE6FD',
        tag: '[SİLAH]',
        title: 'Kritik Silah',
      };
    case 'ŞALTER':
      return {
        bg: '#1E293B',
        border: '#93C5FD',
        text: '#E0F2FE',
        tag: '[ŞALTER]',
        title: 'Vana / Düğme',
      };
    case 'SIR':
      return {
        bg: '#2E1065',
        border: '#C084FC',
        text: '#E9D5FF',
        tag: '[SIR]',
        title: 'Gizli Zula',
      };
    case 'TEHLİKE':
      return {
        bg: '#450A0A',
        border: '#F87171',
        text: '#FECACA',
        tag: '[TEHLİKE]',
        title: 'Tehlike Noktası',
      };
  }
}

interface GameArsenalSet {
  weapon1: { name: string; cmd: string; note: string };
  weapon2: { name: string; cmd: string; note: string };
  ammo: { name: string; cmd: string; note: string };
  hevLabel: string;
  hevCmd: string;
  canCmd: string;
  hazard1: string;
  hazard2: string;
}

const GAME_ARSENAL: Record<GameId, GameArsenalSet> = {
  hl1: {
    weapon1: { name: 'Levye / Pompalı', cmd: 'give weapon_shotgun', note: 'Yakın mesafe yaratık temizliği için kritik silah.' },
    weapon2: { name: 'MP5 + Bombaatar', cmd: 'give weapon_9mmAR', note: 'HECU askerlerine ve taretlere karşı yüksek ateş gücü.' },
    ammo: { name: '9mm & Pompalı Sandığı', cmd: 'give ammo_9mmbox', note: 'Uzun çatışmalar öncesi tam mühimmat takviyesi.' },
    hevLabel: 'HEV Şarj Ünitesi',
    hevCmd: 'give item_battery',
    canCmd: 'give item_healthkit',
    hazard1: 'Otomatik Taret / Lazer Tuzağı',
    hazard2: 'Elektrikli Su & Headcrab Pususu',
  },
  bs: {
    weapon1: { name: 'Pompalı Tüfek', cmd: 'give weapon_shotgun', note: 'Kanal ve vagon çatışmalarında durdurma gücü yüksek silah.' },
    weapon2: { name: '.357 Magnum', cmd: 'give weapon_357', note: 'Uzak ve zırhlı hedefler için tek atışta ağır hasar.' },
    ammo: { name: 'Güvenlik Cephane Kutusu', cmd: 'give ammo_buckshot', note: 'Kutu arkası yedek pompalı ve tabanca mermileri.' },
    hevLabel: 'Güvenlik Yeleği Şarjı',
    hevCmd: 'give item_battery',
    canCmd: 'give item_healthkit',
    hazard1: 'Askeri Devriye Hattı',
    hazard2: 'Tavan Barnacle & Karanlık Tünel',
  },
  decay: {
    weapon1: { name: 'MP5 Hafif Makineli', cmd: 'give weapon_9mmAR', note: 'İkili savunma hatlarında çapraz ateş için temel silah.' },
    weapon2: { name: 'El Bombası Paketi', cmd: 'give weapon_handgrenade', note: 'Lazer odaları ve taret yuvalarını hızlı temizler.' },
    ammo: { name: 'Takım Mühimmat Sandığı', cmd: 'give ammo_9mmAR', note: 'İki araştırmacı arasında paylaştırılan yedek şarjörler.' },
    hevLabel: 'Çift HEV Şarjı',
    hevCmd: 'give item_battery',
    canCmd: 'give item_healthkit',
    hazard1: 'Eşzamanlı Lazer Bariyeri',
    hazard2: 'Dalga Halinde Xen Portalı',
  },
  cs16: {
    weapon1: { name: 'AK-47 / M4A1', cmd: 'ak47', note: 'Ana taarruz tüfeği; kafa hizasında tek atış kontrolü sağlar.' },
    weapon2: { name: 'AWP Dürbünlü', cmd: 'awp', note: 'Uzun koridorları kilitlemek için yüksek etkili keskin tüfek.' },
    ammo: { name: 'Zırh + Kask & Kit', cmd: 'vesthelm', note: 'Ekonomi güçlüyken ilk alınması gereken temel savunma seti.' },
    hevLabel: 'Kevlar + Kask Noktası',
    hevCmd: 'vesthelm',
    canCmd: 'mp_startmoney 16000',
    hazard1: 'AWP Keskin Görüş Hattı',
    hazard2: 'Bomba Kurulum & Çapraz Ateş',
  },
  hl2: {
    weapon1: { name: 'Yerçekimi Silahı', cmd: 'give weapon_physcannon', note: 'Testere bıçağı ve patlayıcı varil fırlatmak için ana araç.' },
    weapon2: { name: 'Darbe Tüfeği (AR2)', cmd: 'give weapon_ar2', note: 'Combine mangalarını enerji topuyla dağıtan kritik tüfek.' },
    ammo: { name: 'Direniş İkmal Sandığı', cmd: 'impulse 101', note: 'Can, zırh ve tüm silah cephanelerini tek seferde doldurur.' },
    hevLabel: 'HEV Mark V Şarjı',
    hevCmd: 'give item_battery',
    canCmd: 'give item_healthkit',
    hazard1: 'Combine Taret / Keskin Nişancı',
    hazard2: 'Zehirli Su & Fast Zombie Pususu',
  },
  ep1: {
    weapon1: { name: 'Süper Yerçekimi Silahı', cmd: 'physcannon_mega_enabled 1', note: 'Enerji toplarını çekip Combine askerlerini savurur.' },
    weapon2: { name: 'Pompalı Tüfek', cmd: 'give weapon_shotgun', note: 'Karanlık alt tünellerde Zombine durdurmak için kritik.' },
    ammo: { name: 'AR2 / Roket İkmal', cmd: 'give item_ammo_ar2_altfire', note: 'Enerji küresi ve ağır cephane rezervi.' },
    hevLabel: 'Çekirdek Zırh Şarjı',
    hevCmd: 'give item_battery',
    canCmd: 'give item_healthkit',
    hazard1: 'Kararsız Enerji Alanı',
    hazard2: 'Karanlık Tünel Sürüsü',
  },
  ep2: {
    weapon1: { name: 'Magnusson Cihazı', cmd: 'ent_create weapon_striderbuster', note: 'Dev yürüteç gövdesine yapıştırıp patlatarak imha eder.' },
    weapon2: { name: 'Darbe Tüfeği (AR2)', cmd: 'give weapon_ar2', note: 'Hunter saldırılarına karşı enerji topu savunması.' },
    ammo: { name: 'Orman Cephane Zulası', cmd: 'impulse 101', note: 'Taret ve roket savunması öncesi tam mühimmat desteği.' },
    hevLabel: 'HEV Zırh İstasyonu',
    hevCmd: 'give item_battery',
    canCmd: 'give item_healthkit',
    hazard1: 'Strider Işın Hattı',
    hazard2: 'Hunter Patlayıcı Ok Saldırısı',
  },
};

function buildCustomBlueprint(
  gameId: GameId,
  chapter: ChapterItem,
  chapterIdx: number,
): ChapterBlueprint {
  const arsenal = GAME_ARSENAL[gameId];
  const mapCode = chapter.map.replace('map ', '');
  const isCS = gameId === 'cs16';

  // Special bespoke blueprint for Half-Life "Anormal Maddeler" (map c1a0)
  if (gameId === 'hl1' && mapCode === 'c1a0') {
    return {
      mapCmd: chapter.map,
      chapterId: chapter.id,
      chapterName: chapter.name,
      templateLabel: 'SEKTÖR C // ANORMAL MADDELER KROKİSİ',
      viewBoxW: 760,
      viewBoxH: 410,
      rooms: [
        {
          id: 'r1',
          name: 'Giriş Lobisi',
          kind: 'entry',
          x: 24,
          y: 42,
          w: 175,
          h: 126,
          desc: 'Raylı tramvaydan indikten sonra ilk güvenlik karşılama alanı.',
          locationNote: 'Batı kanat ana giriş; güvenlik bankosu tam karşıdadır.',
          cmd: chapter.map,
        },
        {
          id: 'r2',
          name: 'Güvenlik Odası',
          kind: 'room',
          x: 24,
          y: 222,
          w: 175,
          h: 146,
          desc: 'Barney güvenlik masası ve ilk medkit dolaplarının bulunduğu oda.',
          locationNote: 'Giriş Lobisi güney kapısından doğrudan erişilir.',
        },
        {
          id: 'r3',
          name: 'Ana Koridor',
          kind: 'corridor',
          x: 218,
          y: 124,
          w: 254,
          h: 92,
          desc: 'Soyunma odası, kilitli kasa ve asansör şaftını bağlayan ana omurga.',
          locationNote: 'Tesis merkez ekseni; sol duvarda uyarı şeritleri yer alır.',
        },
        {
          id: 'r4',
          name: 'Kilitli Kasa',
          kind: 'room',
          x: 238,
          y: 24,
          w: 186,
          h: 82,
          desc: 'Yalnızca yetkili kart veya şalterle açılan yedek ekipman odası.',
          locationNote: 'Ana Koridor kuzey duvarındaki güvenlik kapısı ardında.',
        },
        {
          id: 'r5',
          name: 'Havalandırma Kanalı',
          kind: 'vent',
          x: 238,
          y: 244,
          w: 214,
          h: 64,
          desc: 'Tavan ızgarasından girilen alternatif bakım geçiş hattı.',
          locationNote: 'Güvenlik Odası doğu duvarındaki vida kapaklı menfezden girilir.',
        },
        {
          id: 'r6',
          name: 'Asansör Şaftı',
          kind: 'elevator',
          x: 492,
          y: 42,
          w: 112,
          h: 146,
          desc: 'Deney odasına ve alt test katlarına inen ağır yük asansörü.',
          locationNote: 'Ana Koridor doğu çıkışı; sarı güvenlik şeritli kabin.',
        },
        {
          id: 'r7',
          name: 'Merdiven Boşluğu',
          kind: 'stairs',
          x: 492,
          y: 216,
          w: 112,
          h: 152,
          desc: 'Asansör devre dışı kaldığında kullanılan yangın merdiveni çıkışı.',
          locationNote: 'Havalandırma Kanalı doğu ucundaki kapıya bağlanır.',
        },
        {
          id: 'r8',
          name: 'Deney Odası',
          kind: 'exit',
          x: 622,
          y: 88,
          w: 114,
          h: 224,
          desc: 'Anti-Kütle Spektrometresi ana kontrol ve çıkış bölgesi.',
          locationNote: 'Asansör çıkışından doğuya yürüyün; üst balkonda kontrol şalteri var.',
          cmd: 'map c1a1',
        },
      ],
      doors: [
        { x1: 199, y1: 138, x2: 218, y2: 138 },
        { x1: 96, y1: 168, x2: 96, y2: 222 },
        { x1: 315, y1: 106, x2: 315, y2: 124, locked: true },
        { x1: 199, y1: 276, x2: 238, y2: 276 },
        { x1: 472, y1: 154, x2: 492, y2: 154 },
        { x1: 452, y1: 276, x2: 492, y2: 276 },
        { x1: 604, y1: 138, x2: 622, y2: 138 },
        { x1: 604, y1: 266, x2: 622, y2: 266 },
      ],
      route: [
        { x: 64, y: 104 },
        { x: 184, y: 152 },
        { x: 245, y: 170 },
        { x: 446, y: 170 },
        { x: 548, y: 120 },
        { x: 678, y: 160 },
      ],
      entryPos: { x: 42, y: 102 },
      exitPos: { x: 716, y: 200 },
      pins: [
        {
          id: 'p-hev',
          kind: 'HEV',
          label: 'HEV Mark IV Şarj',
          x: 416,
          y: 194,
          roomName: 'Ana Koridor',
          locationNote: 'Doğu köşe duvar şarj istasyonu (asansör girişinin sağında).',
          desc: 'Koruyucu zırhı %100 seviyesine dolduran duvar ünitesi.',
          cmd: 'give item_suit',
        },
        {
          id: 'p-can',
          kind: 'CAN',
          label: 'Medkit Dolabı',
          x: 56,
          y: 334,
          roomName: 'Güvenlik Odası',
          locationNote: 'Sol duvar altındaki kırmızı işaretli ilk yardım kutusu.',
          desc: 'Hasar sonrası anında +25 can dolduran sağlık kiti.',
          cmd: 'give item_healthkit',
        },
        {
          id: 'p-silah',
          kind: 'SİLAH',
          label: 'Levye & Tabanca',
          x: 274,
          y: 58,
          roomName: 'Kilitli Kasa',
          locationNote: 'Kuzey duvar çelik dolap içi, sandık arkasında.',
          desc: 'Erken savunma ve engel kırmak için yedek ekipman.',
          cmd: 'give weapon_crowbar',
        },
        {
          id: 'p-cephane',
          kind: 'CEPHANE',
          label: '9mm Şarjör Sandığı',
          x: 382,
          y: 58,
          roomName: 'Kilitli Kasa',
          locationNote: 'Sağ üst köşedeki ahşap kasa üzerinde.',
          desc: 'Tabanca ve MP5 için yedek mermi paketi.',
          cmd: 'give ammo_9mmbox',
        },
        {
          id: 'p-salter',
          kind: 'ŞALTER',
          label: 'Güvenlik Kapı Şalteri',
          x: 156,
          y: 256,
          roomName: 'Güvenlik Odası',
          locationNote: 'Güvenlik masasının sağ köşesindeki sarı düğme.',
          desc: 'Kilitli Kasa ve Ana Koridor geçişini aktif eden kontrol paneli.',
        },
        {
          id: 'p-sir',
          kind: 'SIR',
          label: 'Gizli Menfez Zulası',
          x: 344,
          y: 276,
          roomName: 'Havalandırma Kanalı',
          locationNote: 'Kanalın orta dirseğinde gevşek sac kapağın arkasında.',
          desc: 'Sıradan geçişte gözden kaçan zırh pili ve yedek şarjör zulası.',
          cmd: 'give item_battery',
        },
        {
          id: 'p-tehlike',
          kind: 'TEHLİKE',
          label: 'Reaktör Işın Riski',
          x: 682,
          y: 258,
          roomName: 'Deney Odası',
          locationNote: 'Spektrometre alt platformu merkezi; deney başladığında uzak dur.',
          desc: 'Yüksek enerji deşarjı nedeniyle anında kalkan hasarı verir.',
        },
      ],
    };
  }

  // Rotate through 4 distinct architectural layouts so every consecutive chapter feels fresh
  const variant = chapterIdx % 4;

  if (variant === 0) {
    // Variant A: Lobby -> Security + Main Corridor -> Elevator + Stairs + Exit Vault
    return {
      mapCmd: chapter.map,
      chapterId: chapter.id,
      chapterName: chapter.name,
      templateLabel: isCS ? 'TAKTİK BOMBA ALANI KROKİSİ' : 'MİMARİ PLAN • ANA TESİS HATTI',
      viewBoxW: 760,
      viewBoxH: 410,
      rooms: [
        {
          id: 'a1',
          name: isCS ? 'T Başlangıç' : 'Giriş Lobisi',
          kind: 'entry',
          x: 24,
          y: 44,
          w: 170,
          h: 132,
          desc: `${chapter.name} bölümünün başlangıç ve toplanma alanı.`,
          locationNote: 'Batı duvarından giriş; doğu kapısı Ana Koridor’a açılır.',
          cmd: chapter.map,
        },
        {
          id: 'a2',
          name: isCS ? 'Kısa Savunma' : 'Güvenlik Odası',
          kind: 'room',
          x: 24,
          y: 224,
          w: 170,
          h: 142,
          desc: 'Kontrol konsolu ve ilk yardım malzemelerinin bulunduğu yan oda.',
          locationNote: 'Giriş Lobisi güney kapısı, sol duvar arkasında siper mevcut.',
        },
        {
          id: 'a3',
          name: isCS ? 'Orta Koridor' : 'Ana Koridor',
          kind: 'corridor',
          x: 220,
          y: 128,
          w: 246,
          h: 96,
          desc: 'Tüm yan odaları çıkış hattına bağlayan yüksek görünürlüklü geçit.',
          locationNote: 'Merkez aks; kutu ve sütun arkalarında siper alınabilir.',
        },
        {
          id: 'a4',
          name: isCS ? 'Bomba Alanı A' : 'Kilitli Kasa',
          kind: 'room',
          x: 240,
          y: 24,
          w: 196,
          h: 82,
          desc: isCS ? 'Ana kurulum platformu ve çapraz ateş bölgesi.' : 'Şalterle açılan yedek silah ve cephane odası.',
          locationNote: 'Ana Koridor kuzey duvarı; sandık arkasında kritik eşya bulunur.',
        },
        {
          id: 'a5',
          name: isCS ? 'Alt Tünel' : 'Havalandırma Kanalı',
          kind: 'vent',
          x: 228,
          y: 256,
          w: 230,
          h: 64,
          desc: 'Çatışmadan kaçınmak veya sürpriz açı almak için gizli yan hat.',
          locationNote: 'Güvenlik Odası doğu duvarındaki ızgara üzerinden geçilir.',
        },
        {
          id: 'a6',
          name: isCS ? 'A Rampa' : 'Asansör Şaftı',
          kind: 'elevator',
          x: 492,
          y: 44,
          w: 112,
          h: 144,
          desc: isCS ? 'Üst kota çıkan eğimli koridor geçişi.' : 'Alt/üst kat bağlantısını sağlayan ana asansör.',
          locationNote: 'Ana Koridor doğu çıkışı; kabin kapısı tam karşıdadır.',
        },
        {
          id: 'a7',
          name: isCS ? 'Yan Merdiven' : 'Merdiven Boşluğu',
          kind: 'stairs',
          x: 492,
          y: 218,
          w: 112,
          h: 148,
          desc: 'Yüksek alandan aşağıya kontrollü iniş veya kaçış yolu.',
          locationNote: 'Alt tünel doğu çıkışından hemen sağda yer alır.',
        },
        {
          id: 'a8',
          name: isCS ? 'CT Bölgesi' : 'Çıkış Odası',
          kind: 'exit',
          x: 626,
          y: 86,
          w: 110,
          h: 226,
          desc: `${chapter.name} için hedef tamamlama ve sonraki bölüme geçiş kapısı.`,
          locationNote: 'Asansör veya merdivenden çıktıktan sonra doğu ucundaki kapı.',
          cmd: chapter.map,
        },
      ],
      doors: [
        { x1: 194, y1: 152, x2: 220, y2: 152 },
        { x1: 108, y1: 176, x2: 108, y2: 224 },
        { x1: 330, y1: 106, x2: 330, y2: 128, locked: !isCS },
        { x1: 194, y1: 288, x2: 228, y2: 288 },
        { x1: 466, y1: 162, x2: 492, y2: 162 },
        { x1: 458, y1: 288, x2: 492, y2: 288 },
        { x1: 604, y1: 138, x2: 626, y2: 138 },
        { x1: 604, y1: 266, x2: 626, y2: 266 },
      ],
      route: [
        { x: 64, y: 110 },
        { x: 186, y: 158 },
        { x: 245, y: 176 },
        { x: 452, y: 176 },
        { x: 548, y: 118 },
        { x: 680, y: 176 },
      ],
      entryPos: { x: 42, y: 110 },
      exitPos: { x: 716, y: 198 },
      pins: [
        { id: 'v0-hev', kind: 'HEV', label: arsenal.hevLabel, x: 432, y: 202, roomName: isCS ? 'Orta Koridor' : 'Ana Koridor', locationNote: 'Doğu sağ duvar, asansör kapısının hemen yanı.', desc: 'Zırh değerini hızlıca tazeleyen koruma noktası.', cmd: arsenal.hevCmd },
        { id: 'v0-can', kind: 'CAN', label: isCS ? 'Ekonomi / Destek' : 'Sağlık İstasyonu', x: 58, y: 334, roomName: isCS ? 'Kısa Savunma' : 'Güvenlik Odası', locationNote: 'Sol alt köşe duvar montajlı ünite.', desc: 'Çatışma sonrası toparlanma sağlayan kaynak.', cmd: arsenal.canCmd },
        { id: 'v0-silah', kind: 'SİLAH', label: arsenal.weapon1.name, x: 282, y: 58, roomName: isCS ? 'Bomba Alanı A' : 'Kilitli Kasa', locationNote: 'Kuzey duvar sol köşe, metal sandık arkası.', desc: arsenal.weapon1.note, cmd: arsenal.weapon1.cmd },
        { id: 'v0-ceph', kind: 'CEPHANE', label: arsenal.ammo.name, x: 392, y: 58, roomName: isCS ? 'Bomba Alanı A' : 'Kilitli Kasa', locationNote: 'Sağ üst köşe, raf altı kasa.', desc: arsenal.ammo.note, cmd: arsenal.ammo.cmd },
        { id: 'v0-salt', kind: 'ŞALTER', label: 'Ana Kapı Şalteri', x: 158, y: 262, roomName: isCS ? 'Kısa Savunma' : 'Güvenlik Odası', locationNote: 'Masadaki sağ kenar kontrol kolu.', desc: 'Kuzeydeki kilitli oda kapısını veya geçiş mekanizmasını açar.' },
        { id: 'v0-sir', kind: 'SIR', label: 'Gizli Zula', x: 338, y: 288, roomName: isCS ? 'Alt Tünel' : 'Havalandırma Kanalı', locationNote: 'Tünel ortasındaki kırılabilir ahşap kapak arkası.', desc: 'Yedek zırh pili ve mermi içeren gizli bölme.', cmd: arsenal.hevCmd },
        { id: 'v0-haz', kind: 'TEHLİKE', label: arsenal.hazard1, x: 678, y: 262, roomName: isCS ? 'CT Bölgesi' : 'Çıkış Odası', locationNote: 'Doğu duvarı önünde açık ateş hattı.', desc: 'Doğrudan koşmak yerine sis veya siper kullanarak ilerle.' },
      ],
    };
  }

  if (variant === 1) {
    // Variant B: Twin-Wing Facility (Top Control + Bottom Storage + Central Shaft)
    return {
      mapCmd: chapter.map,
      chapterId: chapter.id,
      chapterName: chapter.name,
      templateLabel: 'MİMARİ PLAN • ÇİFT KANATLI TESİS',
      viewBoxW: 760,
      viewBoxH: 410,
      rooms: [
        { id: 'b1', name: 'Giriş Odası', kind: 'entry', x: 24, y: 128, w: 140, h: 154, desc: `${chapter.name} giriş airlock ve güvenli hazırlık bölgesi.`, locationNote: 'Batı ucu; kuzey ve güney koridorlara çift çıkışlı.', cmd: chapter.map },
        { id: 'b2', name: 'Kuzey Kontrol', kind: 'room', x: 196, y: 26, w: 220, h: 108, desc: 'Vana ve güç akışını yöneten üst kontrol bölümü.', locationNote: 'Giriş Odası kuzey merdiveninden çıkılır.' },
        { id: 'b3', name: 'Güney Depo', kind: 'room', x: 196, y: 276, w: 220, h: 108, desc: 'Mühimmat sandıklarının ve yedek silahların toplandığı depo.', locationNote: 'Güney kapısı sonrası sağ duvar arkasında gizli bölme var.' },
        { id: 'b4', name: 'Merkez Köprü', kind: 'corridor', x: 196, y: 162, w: 220, h: 86, desc: 'Kuzey ve güney kanatlarını birbirine bağlayan açık geçit.', locationNote: 'Korkuluksuz orta alan; aşağıya düşme riskine dikkat.' },
        { id: 'b5', name: 'Asansör Şaftı', kind: 'elevator', x: 446, y: 36, w: 124, h: 132, desc: 'Üst kattan enerji salonuna inen dikey taşıma platformu.', locationNote: 'Kuzey Kontrol doğu kapısının hemen bitişiği.' },
        { id: 'b6', name: 'Havalandırma Kanalı', kind: 'vent', x: 446, y: 242, w: 124, h: 132, desc: 'Alt kat güvenlik kapısını atlamak için kullanılan hava hattı.', locationNote: 'Güney Depo doğu duvarında gevşek kapaklı menfez.' },
        { id: 'b7', name: 'Çıkış Platformu', kind: 'exit', x: 600, y: 68, w: 136, h: 274, desc: 'Bölümün final kapısı ve sonraki haritaya açılan geçit.', locationNote: 'Her iki kanattan birleşen ana tahliye platformu.', cmd: chapter.map },
      ],
      doors: [
        { x1: 164, y1: 205, x2: 196, y2: 205 },
        { x1: 164, y1: 132, x2: 196, y2: 88 },
        { x1: 164, y1: 278, x2: 196, y2: 320 },
        { x1: 416, y1: 88, x2: 446, y2: 88, locked: true },
        { x1: 416, y1: 318, x2: 446, y2: 318 },
        { x1: 570, y1: 108, x2: 600, y2: 108 },
        { x1: 570, y1: 300, x2: 600, y2: 300 },
      ],
      route: [
        { x: 68, y: 205 },
        { x: 180, y: 205 },
        { x: 306, y: 205 },
        { x: 306, y: 80 },
        { x: 508, y: 102 },
        { x: 668, y: 188 },
      ],
      entryPos: { x: 40, y: 205 },
      exitPos: { x: 716, y: 205 },
      pins: [
        { id: 'v1-hev', kind: 'HEV', label: arsenal.hevLabel, x: 130, y: 158, roomName: 'Giriş Odası', locationNote: 'Sağ üst duvar şarj paneli.', desc: 'Çatışmaya girmeden önce zırhı tamamla.', cmd: arsenal.hevCmd },
        { id: 'v1-can', kind: 'CAN', label: 'Medkit Kutusu', x: 230, y: 350, roomName: 'Güney Depo', locationNote: 'Sol alt köşe, raf altı.', desc: 'Sağlık yenileme kiti.', cmd: arsenal.canCmd },
        { id: 'v1-silah', kind: 'SİLAH', label: arsenal.weapon2.name, x: 374, y: 350, roomName: 'Güney Depo', locationNote: 'Büyük çelik sandık arkası.', desc: arsenal.weapon2.note, cmd: arsenal.weapon2.cmd },
        { id: 'v1-ceph', kind: 'CEPHANE', label: arsenal.ammo.name, x: 306, y: 226, roomName: 'Merkez Köprü', locationNote: 'Köprü ortasındaki bariyer yanı.', desc: arsenal.ammo.note, cmd: arsenal.ammo.cmd },
        { id: 'v1-salt', kind: 'ŞALTER', label: 'Vana / Güç Şalteri', x: 374, y: 66, roomName: 'Kuzey Kontrol', locationNote: 'Doğu duvar paneli; asansör kilidini açar.', desc: 'Kilitli asansör şaftını devreye alır.' },
        { id: 'v1-sir', kind: 'SIR', label: 'Gizli Zula', x: 508, y: 308, roomName: 'Havalandırma Kanalı', locationNote: 'Kanal içi arka köşe çıkıntısı.', desc: 'Ekstra cephane ve enerji pili.', cmd: arsenal.ammo.cmd },
        { id: 'v1-haz', kind: 'TEHLİKE', label: arsenal.hazard2, x: 668, y: 274, roomName: 'Çıkış Platformu', locationNote: 'Alt platform köşesi, görüş hattı açık.', desc: 'Düşman pususuna karşı siperden temizle.' },
      ],
    };
  }

  if (variant === 2) {
    // Variant C: Multi-Deck Stairwell & Vault Loop
    return {
      mapCmd: chapter.map,
      chapterId: chapter.id,
      chapterName: chapter.name,
      templateLabel: 'MİMARİ PLAN • ÇOK KATLI GEÇİŞ',
      viewBoxW: 760,
      viewBoxH: 410,
      rooms: [
        { id: 'c1', name: 'Giriş Koridoru', kind: 'entry', x: 24, y: 24, w: 224, h: 98, desc: 'Harita başlangıcındaki dar bakım koridoru.', locationNote: 'Kuzeybatı köşe; doğuda Merdiven Boşluğu bulunur.', cmd: chapter.map },
        { id: 'c2', name: 'Merdiven Boşluğu', kind: 'stairs', x: 274, y: 24, w: 146, h: 120, desc: 'Alt kat laboratuvarlarına inen beton merdiven kulesi.', locationNote: 'Kuzey aksın ortasında; korkuluklardan aşağıya ateş açılabilir.' },
        { id: 'c3', name: 'Güvenlik Odası', kind: 'room', x: 448, y: 24, w: 288, h: 120, desc: 'Kamera ekranları ve kasa şalterinin bulunduğu yönetim odası.', locationNote: 'Doğu üst kanat; sol duvar altında şarj üniteleri mevcut.' },
        { id: 'c4', name: 'Kilitli Kasa', kind: 'room', x: 24, y: 152, w: 186, h: 230, desc: 'Yüksek değerli silah ve sağlık malzemeleri barındıran güvenli oda.', locationNote: 'Güvenlik Odası şalteri indirildikten sonra açılır.' },
        { id: 'c5', name: 'Ana Koridor', kind: 'corridor', x: 238, y: 186, w: 300, h: 92, desc: 'Merkez salon ve kasa kapısı arasındaki geniş bağlantı koridoru.', locationNote: 'Orta eksen boyunca sütunlar siper oluşturur.' },
        { id: 'c6', name: 'Havalandırma Kanalı', kind: 'vent', x: 238, y: 310, w: 300, h: 72, desc: 'Ana Koridor altından geçen dar kaçış tüneli.', locationNote: 'Kasa doğu alt köşesindeki ızgaradan girilir.' },
        { id: 'c7', name: 'Asansör Çıkışı', kind: 'exit', x: 568, y: 186, w: 168, h: 196, desc: `${chapter.name} son geçiş noktası ve yüksek güvenlik kapısı.`, locationNote: 'Ana Koridor doğu ucu; sağ üst köşede yedek panel yer alır.', cmd: chapter.map },
      ],
      doors: [
        { x1: 248, y1: 72, x2: 274, y2: 72 },
        { x1: 420, y1: 82, x2: 448, y2: 82 },
        { x1: 210, y1: 228, x2: 238, y2: 228, locked: true },
        { x1: 348, y1: 144, x2: 348, y2: 186 },
        { x1: 538, y1: 228, x2: 568, y2: 228 },
        { x1: 210, y1: 346, x2: 238, y2: 346 },
        { x1: 538, y1: 346, x2: 568, y2: 346 },
      ],
      route: [
        { x: 64, y: 74 },
        { x: 346, y: 74 },
        { x: 346, y: 232 },
        { x: 520, y: 232 },
        { x: 652, y: 272 },
      ],
      entryPos: { x: 40, y: 72 },
      exitPos: { x: 716, y: 272 },
      pins: [
        { id: 'v2-hev', kind: 'HEV', label: arsenal.hevLabel, x: 486, y: 112, roomName: 'Güvenlik Odası', locationNote: 'Sol duvar altındaki şarj istasyonu.', desc: 'Zırh yenileme ünitesi.', cmd: arsenal.hevCmd },
        { id: 'v2-can', kind: 'CAN', label: 'Medkit Kutusu', x: 68, y: 342, roomName: 'Kilitli Kasa', locationNote: 'Güneybatı köşe duvar askısı.', desc: 'Tam çatışma sonrası ilk yardım desteği.', cmd: arsenal.canCmd },
        { id: 'v2-silah', kind: 'SİLAH', label: arsenal.weapon1.name, x: 118, y: 202, roomName: 'Kilitli Kasa', locationNote: 'Kuzey rafı üzerinde, çelik sandık arkası.', desc: arsenal.weapon1.note, cmd: arsenal.weapon1.cmd },
        { id: 'v2-ceph', kind: 'CEPHANE', label: arsenal.ammo.name, x: 68, y: 256, roomName: 'Kilitli Kasa', locationNote: 'Sol duvar önündeki mühimmat kolisi.', desc: arsenal.ammo.note, cmd: arsenal.ammo.cmd },
        { id: 'v2-salt', kind: 'ŞALTER', label: 'Kasa Kilit Düğmesi', x: 678, y: 72, roomName: 'Güvenlik Odası', locationNote: 'Doğu duvar ana kontrol masası.', desc: 'Kilitli Kasa kapısını açan düğme.' },
        { id: 'v2-sir', kind: 'SIR', label: 'Gizli Menfez Zulası', x: 388, y: 346, roomName: 'Havalandırma Kanalı', locationNote: 'Kanalın orta dirseğindeki karanlık cep.', desc: 'Görünmez yedek zırh ve cephane.', cmd: arsenal.hevCmd },
        { id: 'v2-haz', kind: 'TEHLİKE', label: arsenal.hazard1, x: 646, y: 326, roomName: 'Asansör Çıkışı', locationNote: 'Çıkış platformunun güney köşesi.', desc: 'Giriş öncesi patlayıcı veya uzun menzille kontrol et.' },
      ],
    };
  }

  // Variant D: Perimeter Hall + Arena / Core
  return {
    mapCmd: chapter.map,
    chapterId: chapter.id,
    chapterName: chapter.name,
    templateLabel: 'MİMARİ PLAN • ÇEKİRDEK & ARENA',
    viewBoxW: 760,
    viewBoxH: 410,
    rooms: [
      { id: 'd1', name: 'Giriş Lobisi', kind: 'entry', x: 24, y: 140, w: 146, h: 130, desc: 'Ana arenaya açılan zırhlı giriş sığınağı.', locationNote: 'Batı duvarı girişi; doğu kapısından önce siper alın.', cmd: chapter.map },
      { id: 'd2', name: 'Ana Arena / Salon', kind: 'room', x: 204, y: 82, w: 332, h: 246, desc: 'Bölümün geniş çatışma ve manevra merkezi.', locationNote: 'Orta alan açık görüşlüdür; dört köşe siper sağlar.' },
      { id: 'd3', name: 'Üst Güvenlik Balkonu', kind: 'stairs', x: 204, y: 18, w: 196, h: 46, desc: 'Arenayı yukarıdan gören yan merdiven balkonu.', locationNote: 'Kuzey duvarındaki basamaklarla çıkılır.' },
      { id: 'd4', name: 'Bakım Kanalı', kind: 'vent', x: 204, y: 346, w: 332, h: 46, desc: 'Arenayı alt kattan çevreleyen korunaklı havalandırma tüneli.', locationNote: 'Güney duvarındaki ızgara açılarak alt geçiş kullanılır.' },
      { id: 'd5', name: 'Kilitli Kasa', kind: 'room', x: 424, y: 18, w: 112, h: 46, desc: 'Arena üstünde bulunan kilitli takviye bölmesi.', locationNote: 'Kuzeydoğu köşe; şalter açılınca erişilir.' },
      { id: 'd6', name: 'Asansör Şaftı', kind: 'elevator', x: 568, y: 82, w: 168, h: 112, desc: 'Üst güvenlik çıkışına bağlanan ağır yük asansörü.', locationNote: 'Doğu duvar kuzey kapısı.' },
      { id: 'd7', name: 'Çıkış Odası', kind: 'exit', x: 568, y: 218, w: 168, h: 110, desc: 'Bölümü tamamlayıp sonraki alana bağlanan son oda.', locationNote: 'Asansör çalışmadığında güney kapısı kullanılır.', cmd: chapter.map },
    ],
    doors: [
      { x1: 170, y1: 205, x2: 204, y2: 205 },
      { x1: 300, y1: 64, x2: 300, y2: 82 },
      { x1: 480, y1: 64, x2: 480, y2: 82, locked: true },
      { x1: 368, y1: 328, x2: 368, y2: 346 },
      { x1: 536, y1: 138, x2: 568, y2: 138 },
      { x1: 536, y1: 274, x2: 568, y2: 274 },
      { x1: 652, y1: 194, x2: 652, y2: 218 },
    ],
    route: [
      { x: 64, y: 205 },
      { x: 244, y: 205 },
      { x: 370, y: 205 },
      { x: 500, y: 140 },
      { x: 652, y: 140 },
      { x: 652, y: 272 },
    ],
    entryPos: { x: 40, y: 205 },
    exitPos: { x: 716, y: 272 },
    pins: [
      { id: 'v3-hev', kind: 'HEV', label: arsenal.hevLabel, x: 240, y: 294, roomName: 'Ana Arena / Salon', locationNote: 'Güneybatı sütunun sol duvar yüzeyi.', desc: 'Uzun çatışma ortasında zırh tazeleme noktası.', cmd: arsenal.hevCmd },
      { id: 'v3-can', kind: 'CAN', label: 'Medkit Kutusu', x: 132, y: 238, roomName: 'Giriş Lobisi', locationNote: 'Sağ alt köşe, kapı yanı.', desc: 'Arenaya girmeden önce sağlık tamamlama.', cmd: arsenal.canCmd },
      { id: 'v3-silah', kind: 'SİLAH', label: arsenal.weapon2.name, x: 480, y: 42, roomName: 'Kilitli Kasa', locationNote: 'Kasa merkez rafı, çelik bölme içi.', desc: arsenal.weapon2.note, cmd: arsenal.weapon2.cmd },
      { id: 'v3-ceph', kind: 'CEPHANE', label: arsenal.ammo.name, x: 494, y: 294, roomName: 'Ana Arena / Salon', locationNote: 'Güneydoğu köşe sandık arkası.', desc: arsenal.ammo.note, cmd: arsenal.ammo.cmd },
      { id: 'v3-salt', kind: 'ŞALTER', label: 'Arena Güç Vana / Düğme', x: 344, y: 42, roomName: 'Üst Güvenlik Balkonu', locationNote: 'Balkon doğu ucundaki kırmızı şalter.', desc: 'Kilitli Kasa ve Asansör hattını aktif eder.' },
      { id: 'v3-sir', kind: 'SIR', label: 'Gizli Zula', x: 454, y: 369, roomName: 'Bakım Kanalı', locationNote: 'Tünel doğu dirseğinde karanlık boşluk.', desc: 'Yedek zırh ve mühimmat zulası.', cmd: arsenal.ammo.cmd },
      { id: 'v3-haz', kind: 'TEHLİKE', label: arsenal.hazard2, x: 372, y: 162, roomName: 'Ana Arena / Salon', locationNote: 'Merkez açık alan; üst ve yan açılara savunmasız.', desc: 'Açık merkezde durmak yerine kenar koridorlarını kullan.' },
    ],
  };
}

export function getChapterBlueprint(
  gameId: GameId,
  chapter: ChapterItem,
  chapterIdx: number,
): ChapterBlueprint {
  return buildCustomBlueprint(gameId, chapter, chapterIdx);
}
