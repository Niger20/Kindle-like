import React from 'react';
import { OnlineBookSummary } from '../../types/onlineBook';
import { BookOpen, Globe } from 'lucide-react';

interface DiscoverCardProps {
  book: OnlineBookSummary;
  onRead: (book: OnlineBookSummary) => void;
  onShowDetails: (book: OnlineBookSummary) => void;
}

export const DiscoverCard: React.FC<DiscoverCardProps> = ({
  book,
  onRead,
  onShowDetails,
}) => {
  const languageLabel = book.languages[0]?.toUpperCase() || 'ES';

  return (
    <div
      className="book-card"
      onClick={() => onShowDetails(book)}
      role="button"
      tabIndex={0}
      aria-label={`Ver detalles de ${book.title}`}
    >
      <div className="book-card-cover-container">
        {book.coverUrl ? (
          <img
            src={book.coverUrl}
            alt={book.title}
            className="book-card-cover-img"
            loading="lazy"
            onError={(e) => {
              // fallback if Gutenberg image is missing
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        ) : null}

        {/* Badges: Online + Language */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: 8,
            zIndex: 2,
            backgroundColor: 'rgba(109, 93, 251, 0.9)',
            color: '#FFFFFF',
            fontSize: '0.65rem',
            fontWeight: 700,
            padding: '2px 6px',
            borderRadius: '4px',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          Online
        </div>

        <div
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 2,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            color: '#FFFFFF',
            fontSize: '0.65rem',
            fontWeight: 700,
            padding: '2px 6px',
            borderRadius: '4px',
          }}
        >
          {languageLabel}
        </div>
      </div>

      <div className="book-card-details">
        <h4 className="book-card-title">{book.title}</h4>
        <p className="book-card-author">{book.author}</p>

        <div style={{ marginTop: 'auto', paddingTop: 10 }}>
          <button
            className="btn-add-book"
            style={{
              width: '100%',
              padding: '8px 12px',
              fontSize: '0.85rem',
              minHeight: 38,
            }}
            onClick={(e) => {
              e.stopPropagation();
              onRead(book);
            }}
          >
            <BookOpen size={15} />
            <span>Leer ahora</span>
          </button>
        </div>
      </div>
    </div>
  );
};
