import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
  text: string;
  label?: string;
  variant?: 'accent' | 'surface';
  size?: 'sm' | 'md';
  className?: string;
}

export function CopyButton({
  text,
  label = 'Kopyala',
  variant = 'surface',
  size = 'sm',
  className = '',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 1500);
  };

  const baseClasses =
    'shrink-0 inline-flex items-center justify-center gap-1.5 rounded-sm font-label uppercase transition-colors duration-state-change whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]';

  const sizeClasses = size === 'md' ? 'px-gutter-md py-gutter-xs text-label-sm' : 'px-gutter-sm py-gutter-xs text-label-sm';

  const stateClasses = copied
    ? 'bg-success text-on-success border border-success'
    : variant === 'accent'
      ? 'theme-accent-bg border theme-accent-border hover:opacity-90'
      : 'bg-surface-container-high border border-outline-variant hover:border-[var(--accent)] text-on-surface';

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`${baseClasses} ${sizeClasses} ${stateClasses} ${className}`}
      aria-label={`${label}: ${text}`}
    >
      {copied ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
      <span>{copied ? 'Kopyalandı' : label}</span>
    </button>
  );
}

function fallbackCopy(value: string) {
  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    document.body.removeChild(area);
  } catch {
    // Ignore clipboard fallback failures in restricted contexts
  }
}
