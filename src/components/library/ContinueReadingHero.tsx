import React from 'react';
import { Book } from '../../types/book';
import { BookCover } from '../common/BookCover';
import { formatPercentage } from '../../utils/formatters';
import { BookOpen, Play } from 'lucide-react';

interface ContinueReadingHeroProps {
  book: Book;
  onOpen: (book: Book) => void;
}

export const ContinueReadingHero: React.FC<ContinueReadingHeroProps> = ({ book, onOpen }) => {
  const percent = book.progress?.percentage || 0;

  return (
    <div
      className="continue-hero"
      onClick={() => onOpen(book)}
      role="button"
      tabIndex={0}
      aria-label={`Continuar leyendo ${book.title}`}
    >
      <div className="continue-hero-cover">
        <BookCover book={book} showFormatBadge={false} />
      </div>

      <div className="continue-hero-info">
        <div className="continue-hero-tag">
          <BookOpen size={14} />
          <span>Continúa leyendo</span>
        </div>

        <h3 className="continue-hero-title">{book.title}</h3>
        <p className="continue-hero-author">
          {book.author || 'Autor desconocido'}
          {book.progress?.chapter ? ` · ${book.progress.chapter}` : ''}
        </p>

        <div className="continue-hero-meta">
          <div className="continue-hero-progress-bar">
            <div
              className="continue-hero-progress-fill"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="continue-hero-percent">{formatPercentage(percent)}</span>
        </div>
      </div>

      <button
        className="continue-hero-btn"
        onClick={(e) => {
          e.stopPropagation();
          onOpen(book);
        }}
      >
        <Play size={16} fill="currentColor" />
        <span>Continuar</span>
      </button>
    </div>
  );
};
