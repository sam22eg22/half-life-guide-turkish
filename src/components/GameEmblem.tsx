import { GameId } from '../types/hud';

interface GameEmblemProps {
  gameId: GameId;
  className?: string;
}

export function GameEmblem({ gameId, className = 'w-5 h-5' }: GameEmblemProps) {
  switch (gameId) {
    case 'hl1':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M6.5 4.5H10.2L15.8 19.5H12.7L11.1 14.8L8.1 19.5H4.9L9.8 11.8L8.2 7.2H6.5V4.5Z" fill="currentColor" />
        </svg>
      );
    case 'bs':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 2.5L4.5 5.8V11.6C4.5 16.5 7.7 20.9 12 22C16.3 20.9 19.5 16.5 19.5 11.6V5.8L12 2.5Z" stroke="currentColor" strokeWidth="2" />
          <path d="M9.5 12L11.3 13.8L15 10.1" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
        </svg>
      );
    case 'decay':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="9" cy="12" r="5" stroke="currentColor" strokeWidth="2" />
          <circle cx="15" cy="12" r="5" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'cs16':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="2" />
          <path d="M12 2.5V6.5M12 17.5V21.5M2.5 12H6.5M17.5 12H21.5" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="1.8" fill="currentColor" />
        </svg>
      );
    case 'hl2':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" strokeDasharray="10 3" />
          <path d="M9.2 7.5H11.5L14.8 16.5H12.9L12 13.8L10.2 16.5H8.4L11.2 12L10.3 9.2H9.2V7.5Z" fill="currentColor" />
        </svg>
      );
    case 'ep1':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <polygon points="12,2.5 20.5,7.2 20.5,16.8 12,21.5 3.5,16.8 3.5,7.2" stroke="currentColor" strokeWidth="2" />
          <path d="M9.2 7.5H11.5L14.8 16.5H12.9L12 13.8L10.2 16.5H8.4L11.2 12L10.3 9.2H9.2V7.5Z" fill="currentColor" />
        </svg>
      );
    case 'ep2':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 3C7.5 5.2 5 9.2 5 13.5C5 17.5 8 20.5 12 20.5C16 20.5 19 17.5 19 13.5C19 9.2 16.5 5.2 12 3Z" stroke="currentColor" strokeWidth="2" />
          <path d="M9.5 9H11.5L14.5 16.5H12.8L12 14.3L10.5 16.5H8.8L11.2 12.7L10.4 10.4H9.5V9Z" fill="currentColor" />
        </svg>
      );
  }
}
