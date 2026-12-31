import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Uygulamayı Cihaza Kur"
        className="inline-flex items-center gap-1.5 px-1.5 sm:px-gutter-sm py-gutter-xs rounded-sm theme-accent-bg border theme-accent-border font-label text-label-sm uppercase whitespace-nowrap cursor-pointer hover:opacity-90 transition-opacity duration-state-change"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        {!compact && <span className="hidden sm:inline">Kur</span>}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="iOS Ana Ekrana Ekle"
          className="inline-flex items-center gap-1.5 px-1.5 sm:px-gutter-sm py-gutter-xs rounded-sm bg-surface-container hover:bg-surface-container-high border border-outline-variant hover:border-[var(--accent)] text-on-surface font-label text-label-sm uppercase whitespace-nowrap cursor-pointer transition-colors duration-state-change"
        >
          <Download className="w-3.5 h-3.5 theme-accent-text shrink-0" />
          <span className="hidden sm:inline">Kur</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-sm rounded-none bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2 border-b border-outline-variant pb-gutter-xs">
                <h3 className="font-title text-title-md text-on-surface uppercase">
                  Ana Ekrana Ekle (iOS)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Kapat"
                  className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">
                1. Safari araç çubuğundaki <strong className="text-on-surface">Paylaş</strong> simgesine dokun.
                <br />
                2. Aşağı kaydırıp <strong className="text-on-surface">Ana Ekrana Ekle</strong> seçeneğini seç.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-gutter-xs rounded-sm theme-accent-bg border theme-accent-border font-label text-label-sm uppercase cursor-pointer"
              >
                Anladım
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
