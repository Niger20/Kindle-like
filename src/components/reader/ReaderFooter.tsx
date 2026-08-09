import React from 'react';
import { formatPercentage } from '../../utils/formatters';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ReaderFooterProps {
  percentage: number;
  currentPage?: number;
  totalPages?: number;
  timeRemainingMinutes?: number;
  visible: boolean;
  onScrub: (percentage: number) => void;
  chapterTitle?: string;
  onPrevPage?: () => void;
  onNextPage?: () => void;
}

export const ReaderFooter: React.FC<ReaderFooterProps> = ({
  percentage,
  currentPage,
  totalPages,
  timeRemainingMinutes,
  visible,
  onScrub,
  chapterTitle,
  onPrevPage,
  onNextPage,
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
        {/* Progress Slider Row */}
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

        {/* Page navigation & info row */}
        <div className="reader-footer-nav-row">
          {/* Left: Previous page button */}
          <button
            className="reader-footer-nav-btn prev"
            onClick={onPrevPage}
            aria-label="Página anterior"
            title="Página anterior"
          >
            <ChevronLeft size={20} />
            <span>Anterior</span>
          </button>

          {/* Center: Info */}
          <div className="reader-footer-center-info">
            <span className="reader-footer-chapter-text">{chapterTitle || 'Leyendo'}</span>
            {totalPages && totalPages > 1 ? (
              <span className="reader-footer-sub-text">Pág. {currentPage || 1} de {totalPages}</span>
            ) : (
              <span className="reader-footer-sub-text">{formatPercentage(percentage)} leído</span>
            )}
          </div>

          {/* Right: Next page button */}
          <button
            className="reader-footer-nav-btn next"
            onClick={onNextPage}
            aria-label="Página siguiente"
            title="Página siguiente"
          >
            <span>Siguiente</span>
            <ChevronRight size={20} />
          </button>
        </div>
      </footer>
    </>
  );
};
