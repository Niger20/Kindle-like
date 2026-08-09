import React from 'react';
import { formatPercentage } from '../../utils/formatters';

interface ReaderFooterProps {
  percentage: number;
  currentPage?: number;
  totalPages?: number;
  timeRemainingMinutes?: number;
  visible: boolean;
  onScrub: (percentage: number) => void;
  chapterTitle?: string;
}

export const ReaderFooter: React.FC<ReaderFooterProps> = ({
  percentage,
  currentPage,
  totalPages,
  timeRemainingMinutes,
  visible,
  onScrub,
  chapterTitle,
}) => {
  return (
    <>
      {/* Discrete minimal bar when controls are hidden */}
      <div className="reader-discrete-bar" aria-hidden="true">
        <div
          className="reader-discrete-fill"
          style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
        />
      </div>

      {/* Full interactive footer when controls are visible */}
      <footer className={`reader-footer ${visible ? '' : 'hidden'}`}>
        <div className="reader-progress-row">
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={Math.round(percentage)}
            onChange={(e) => onScrub(Number(e.target.value))}
            className="reader-progress-slider"
            aria-label="Barra de progreso de lectura"
          />
          <span className="reader-progress-text">{formatPercentage(percentage)}</span>
        </div>

        <div className="reader-footer-info">
          <span>{chapterTitle || 'Leyendo'}</span>

          <div>
            {totalPages && totalPages > 1 ? (
              <span>Página {currentPage || 1} de {totalPages}</span>
            ) : timeRemainingMinutes && timeRemainingMinutes > 0 ? (
              <span>~{timeRemainingMinutes} min restantes</span>
            ) : (
              <span>{formatPercentage(percentage)} completado</span>
            )}
          </div>
        </div>
      </footer>
    </>
  );
};
