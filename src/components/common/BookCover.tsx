import React, { useMemo } from 'react';
import { Book } from '../../types/book';
import { getCoverPalette } from '../../utils/coverGenerator';

interface BookCoverProps {
  book: Book;
  className?: string;
  showFormatBadge?: boolean;
}

export const BookCover: React.FC<BookCoverProps> = ({
  book,
  className = '',
  showFormatBadge = true,
}) => {
  const palette = useMemo(() => getCoverPalette(book.id + book.title), [book.id, book.title]);
  const initialLetter = useMemo(() => {
    const clean = book.title.replace(/^[^a-zA-ZáéíóúÁÉÍÓÚñÑ]+/, '');
    return (clean[0] || 'L').toUpperCase();
  }, [book.title]);

  if (book.coverData) {
    return (
      <div className={`book-card-cover-container ${className}`}>
        <img
          src={book.coverData}
          alt={book.title}
          className="book-card-cover-img"
          loading="lazy"
        />
        {showFormatBadge && (
          <div
            style={{
              position: 'absolute',
              bottom: 6,
              left: 6,
              zIndex: 2,
              backgroundColor: 'rgba(0,0,0,0.6)',
              color: '#FFFFFF',
              fontSize: '0.65rem',
              fontWeight: 700,
              padding: '2px 5px',
              borderRadius: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {book.format}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`book-card-cover-container ${className}`}
      style={{ background: palette.bg, color: palette.text }}
    >
      <div className="book-auto-cover">
        <div className="book-auto-cover-letter">{initialLetter}</div>
        <div className="book-auto-cover-top">
          {showFormatBadge && (
            <span className="book-badge-format">{book.format}</span>
          )}
        </div>
        <div className="book-auto-cover-body">
          <h4 className="book-auto-cover-title">{book.title}</h4>
          <p className="book-auto-cover-author">{book.author || 'Autor desconocido'}</p>
        </div>
      </div>
    </div>
  );
};
