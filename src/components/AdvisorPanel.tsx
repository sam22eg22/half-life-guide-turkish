import { ChangeEvent, DragEvent, useMemo, useState } from 'react';
import { Upload, Wrench, Zap } from 'lucide-react';
import { AdviceItem, ChapterItem, ErrorItem, LayoutMode } from '../types/hud';
import { CopyButton } from './CopyButton';

interface AdvisorPanelProps {
  adviceList: AdviceItem[];
  errors: ErrorItem[];
  chapters: ChapterItem[];
  layoutMode: LayoutMode;
}

const QUICK_SYMPTOMS = ['kapı açılmıyor', 'asansör çalışmıyor', 'Xash3D çöküyor'];

export function AdvisorPanel({
  adviceList,
  errors,
  chapters,
  layoutMode,
}: AdvisorPanelProps) {
  const [keyword, setKeyword] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [sourceBadge, setSourceBadge] = useState('TAMAMEN YEREL • İNTERNETSİZ');
  const [dropTitle, setDropTitle] = useState('Kayıt Dosyası (.sav) veya Ekran Görüntüsü Seç');
  const [dropSub, setDropSub] = useState(
    'Tüm eşleştirmeler cihazında yerel olarak çalışır; veri dışarı gönderilmez.',
  );
  const [matchedChapter, setMatchedChapter] = useState<ChapterItem | null>(null);
  const [errorCat, setErrorCat] = useState('Tümü');
  const [dragging, setDragging] = useState(false);

  const isPortrait = layoutMode === 'portrait';

  const errorCats = useMemo(
    () => ['Tümü', ...Array.from(new Set(errors.map((e) => e.cat)))],
    [errors],
  );

  const currentErrorCat = errorCats.includes(errorCat) ? errorCat : 'Tümü';

  const filteredErrors = useMemo(
    () => errors.filter((e) => currentErrorCat === 'Tümü' || e.cat === currentErrorCat),
    [errors, currentErrorCat],
  );

  const matchedAdvice = useMemo(() => {
    const q = activeQuery.trim().toLowerCase();
    if (!q) return adviceList;
    const hits = adviceList.filter(
      (s) =>
        s.keys.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.body.toLowerCase().includes(q),
    );
    return hits.length > 0 ? hits : adviceList;
  }, [adviceList, activeQuery]);

  const inspectLocalFile = (file: File) => {
    const lowerName = file.name.toLowerCase();
    setDropTitle(`Seçilen Dosya: ${file.name}`);
    setSourceBadge('YEREL DOSYA EŞLEŞTİRİLDİ');

    const mapHit = chapters.find((ch) => {
      const code = ch.map.replace('map ', '').toLowerCase();
      return lowerName.includes(code);
    });

    if (mapHit) {
      setMatchedChapter(mapHit);
      setDropSub(`Yerel kayıt eşleşti: ${mapHit.id} — ${mapHit.name} (${mapHit.map}).`);
      return;
    }

    if (file.name.toLowerCase().endsWith('.sav') && file.size < 20_000_000) {
      const reader = new FileReader();
      reader.onload = () => {
        const buf = reader.result;
        if (buf instanceof ArrayBuffer) {
          const slice = new Uint8Array(buf.slice(0, Math.min(buf.byteLength, 256_000)));
          let ascii = '';
          for (let i = 0; i < slice.length; i += 1) {
            const c = slice[i];
            ascii += c >= 32 && c <= 126 ? String.fromCharCode(c) : ' ';
          }
          const lowerAscii = ascii.toLowerCase();
          const binaryHit = chapters.find((ch) => {
            const code = ch.map.replace('map ', '').toLowerCase();
            return lowerAscii.includes(code);
          });
          if (binaryHit) {
            setMatchedChapter(binaryHit);
            setDropSub(
              `Kayıt içeriğinden bölüm tespit edildi: ${binaryHit.id} — ${binaryHit.name}.`,
            );
            return;
          }
        }
        setMatchedChapter(null);
        setDropSub('Yerel kayıt anahtar kelimeleri tarandı; ilgili çözüm kartları listelendi.');
      };
      reader.readAsArrayBuffer(file);
    } else {
      setMatchedChapter(null);
      setDropSub('Dosya yerel olarak doğrulandı; belirti alanına soru yazarak eşleştirme yapabilirsin.');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) inspectLocalFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) inspectLocalFile(file);
  };

  const runAnalysis = (text?: string) => {
    const target = typeof text === 'string' ? text : keyword;
    setActiveQuery(target);
    setSourceBadge('YEREL EŞLEŞTİRME TAMAMLANDI');
  };

  return (
    <div className="flex flex-col gap-gutter-sm md:gap-gutter-md">
      <div className="rounded-none bg-surface-container-low border border-outline-variant p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-sm md:gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm theme-accent-text uppercase tracking-wider">
              YEREL VERİ TABANI • ÇEVRİMDIŞI
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              Çevrimdışı YZ Danışman
            </h2>
          </div>
          <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border theme-accent-soft uppercase whitespace-nowrap">
            {sourceBadge}
          </span>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`cursor-pointer rounded-none border border-dashed theme-accent-border transition-colors duration-state-change ${
            dragging ? 'bg-surface-container-high' : 'bg-surface-container-lowest hover:bg-surface-container'
          } ${
            isPortrait
              ? 'p-gutter-sm flex flex-col items-stretch gap-gutter-sm'
              : 'p-gutter-sm md:p-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-sm'
          }`}
        >
          <div className="flex items-center gap-gutter-sm min-w-0">
            <Upload className="w-5 h-5 theme-accent-text shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-md text-on-surface truncate">
                {dropTitle}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant text-pretty">
                {dropSub}
              </span>
            </div>
          </div>
          <span className="shrink-0 font-label text-label-md px-gutter-md py-gutter-xs rounded-sm bg-surface-container border border-outline-variant text-on-surface uppercase text-center whitespace-nowrap">
            Dosya Seç
          </span>
          <input type="file" className="hidden" onChange={handleFileChange} />
        </label>

        <div className={isPortrait ? 'flex flex-col gap-gutter-sm' : 'flex flex-col sm:flex-row gap-gutter-sm'}>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') runAnalysis();
            }}
            placeholder="Belirti veya takılma yaz (örn: kapı açılmıyor, asansör, Xash3D)..."
            className="min-w-0 flex-1 rounded-sm bg-surface-container-lowest border border-outline-variant focus:border-[var(--accent)] focus:outline-none px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-outline"
          />
          <button
            type="button"
            onClick={() => runAnalysis()}
            className="shrink-0 theme-accent-bg px-gutter-lg py-gutter-sm rounded-sm border theme-accent-border font-label text-label-md uppercase tracking-wide flex items-center justify-center gap-gutter-xs cursor-pointer hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap"
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span>Analiz Et</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-gutter-xs">
          {QUICK_SYMPTOMS.map((symptom) => (
            <button
              key={symptom}
              type="button"
              onClick={() => {
                setKeyword(symptom);
                runAnalysis(symptom);
              }}
              className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container hover:bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm cursor-pointer transition-colors duration-state-change whitespace-nowrap"
            >
              {symptom.charAt(0).toUpperCase() + symptom.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Matched Save Chapter Card */}
      {matchedChapter && (
        <article className="rounded-none bg-surface-container border border-success border-l-4 p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-success uppercase tracking-wider">
            KAYIT DOSYASI EŞLEŞTİ • {matchedChapter.id}
          </span>
          <h3 className="font-title text-title-md text-on-surface">{matchedChapter.name}</h3>
          <p className="font-body text-body-sm text-on-surface-variant">{matchedChapter.tip}</p>
          <div className="rounded-sm bg-surface-container-lowest border border-outline-variant px-gutter-sm py-gutter-xs flex items-center justify-between gap-gutter-sm">
            <code className="font-label text-label-md text-success truncate select-all">
              {matchedChapter.map}
            </code>
            <CopyButton text={matchedChapter.map} />
          </div>
        </article>
      )}

      {/* Action Advice Cards */}
      <div className="flex flex-col gap-gutter-sm" aria-live="polite">
        {matchedAdvice.map((step) => (
          <article
            key={step.step}
            className="rounded-none bg-surface-container border border-outline-variant border-l-4 theme-accent-border p-gutter-md flex flex-col gap-gutter-xs"
          >
            <span className="font-label text-label-sm theme-accent-text uppercase tracking-wider">
              {step.step}
            </span>
            <h3 className="font-title text-title-md text-on-surface">{step.title}</h3>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              {step.body}
            </p>
            {step.cmd && (
              <div className="mt-1 rounded-sm bg-surface-container-lowest border border-outline-variant px-gutter-sm py-gutter-xs flex items-center justify-between gap-gutter-sm">
                <code className="font-label text-label-md theme-accent-text truncate select-all">
                  {step.cmd}
                </code>
                <CopyButton text={step.cmd} />
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Error Troubleshooting Cards */}
      <div className="rounded-none bg-surface-container-low border border-outline-variant p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-xs">
          <div className="flex items-center gap-gutter-xs">
            <Wrench className="w-4 h-4 theme-accent-text shrink-0" />
            <h3 className="font-title text-title-md text-on-surface uppercase">
              Hata Çözüm Kartları
            </h3>
          </div>
          <span className="font-label text-label-sm theme-accent-text uppercase whitespace-nowrap">
            MOTOR &amp; OYUN
          </span>
        </div>

        <div className="flex flex-wrap gap-gutter-xs">
          {errorCats.map((cat) => {
            const active = cat === currentErrorCat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setErrorCat(cat)}
                className={`px-gutter-sm py-gutter-xs rounded-sm border font-label text-label-sm cursor-pointer transition-colors duration-state-change whitespace-nowrap ${
                  active
                    ? 'theme-accent-soft'
                    : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-gutter-xs">
          {filteredErrors.map((err) => (
            <article
              key={err.title}
              className="rounded-none bg-surface-container border border-outline-variant p-gutter-sm flex flex-col gap-gutter-xs"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <h4 className="font-title text-title-md text-on-surface text-balance">
                  {err.title}
                </h4>
                <span className="shrink-0 font-label text-label-sm px-gutter-xs py-gutter-xs rounded-sm theme-accent-soft border uppercase whitespace-nowrap">
                  {err.cat}
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                {err.desc}
              </p>
              <div className="rounded-sm bg-surface-container-lowest border border-outline-variant px-gutter-sm py-gutter-xs flex items-center justify-between gap-gutter-sm">
                <code className="font-label text-label-md theme-accent-text truncate select-all">
                  {err.cmd}
                </code>
                <CopyButton text={err.cmd} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
