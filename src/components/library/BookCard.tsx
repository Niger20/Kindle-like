import React, { useState, useRef, useEffect } from 'react';
import { Book } from '../../types/book';
import { BookCover } from '../common/BookCover';
import { formatPercentage, formatRelativeDate } from '../../utils/formatters';
import { MoreVertical, BookOpen, Heart, Info, RotateCcw, Trash2 } from 'lucide-react';

interface BookCardProps {
  book: Book;
  onOpen: (book: Book) => void;
  onShowDetails: (book: Book) => void;
  onToggleFavorite: (id: string) => void;
  onResetProgress: (id: string) => void;
  onDeleteRequest: (book: Book) => void;
  viewMode?: 'grid' | 'list';
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  onOpen,
  onShowDetails,
  onToggleFavorite,
  onResetProgress,
  onDeleteRequest,
  viewMode = 'grid',
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const handleMenuAction = (e: React.MouseEvent, action: () => void) => {
    e.stopPropagation();
    setMenuOpen(false);
    action();
  };

  const progressPercent = book.progress?.percentage || 0;

  if (viewMode === 'list') {
    return (
      <div
        className="book-list-item"
        onClick={() => onOpen(book)}
        role="button"
        tabIndex={0}
        aria-label={`Abrir libro ${book.title}`}
      >
        <div className="book-list-cover">
          <BookCover book={book} showFormatBadge={false} />
        </div>
        <div className="book-list-info">
          <div className="book-list-title">{book.title}</div>
          <div className="book-list-author">{book.author || 'Autor desconocido'}</div>
          <div className="book-list-progress-row">
            <div className="book-list-progress-bar">
              <div
                className="book-list-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="book-list-percent">{formatPercentage(progressPercent)}</span>
          </div>
        </div>
        <div style={{ position: 'relative' }} ref={menuRef}>
          <button
            className="book-card-menu-btn"
            onClick={(e) => handleMenuAction(e, () => setMenuOpen(!menuOpen))}
            aria-label="Opciones del libro"
          >
            <MoreVertical size={18} />
          </button>
          {menuOpen && (
            <div className="context-menu-popover">
              <button
                className="context-menu-item"
                onClick={(e) => handleMenuAction(e, () => onOpen(book))}
              >
                <BookOpen size={16} />
                <span>Abrir</span>
              </button>
              <button
                className="context-menu-item"
                onClick={(e) => handleMenuAction(e, () => onToggleFavorite(book.id))}
              >
                <Heart size={16} fill={book.isFavorite ? 'currentColor' : 'none'} />
                <span>{book.isFavorite ? 'Quitar favorito' : 'Marcar favorito'}</span>
              </button>
              <button
                className="context-menu-item"
                onClick={(e) => handleMenuAction(e, () => onShowDetails(book))}
              >
                <Info size={16} />
                <span>Detalles</span>
              </button>
              <button
                className="context-menu-item"
                onClick={(e) => handleMenuAction(e, () => onResetProgress(book.id))}
              >
                <RotateCcw size={16} />
                <span>Reiniciar progreso</span>
              </button>
              <button
                className="context-menu-item danger"
                onClick={(e) => handleMenuAction(e, () => onDeleteRequest(book))}
              >
                <Trash2 size={16} />
                <span>Eliminar de biblioteca</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="book-card"
      onClick={() => onOpen(book)}
      role="button"
      tabIndex={0}
      aria-label={`Abrir libro ${book.title}`}
    >
      <BookCover book={book} />

      {book.isFavorite && (
        <div className="book-card-favorite-badge" title="Favorito">
          <Heart size={14} fill="#EF4444" />
        </div>
      )}

      <div className="book-card-details">
        <div className="book-card-header-row">
          <h4 className="book-card-title">{book.title}</h4>
          <div style={{ position: 'relative' }} ref={menuRef}>
            <button
              className="book-card-menu-btn"
              onClick={(e) => handleMenuAction(e, () => setMenuOpen(!menuOpen))}
              aria-label="Opciones del libro"
            >
              <MoreVertical size={16} />
            </button>
            {menuOpen && (
              <div className="context-menu-popover">
                <button
                  className="context-menu-item"
                  onClick={(e) => handleMenuAction(e, () => onOpen(book))}
                >
                  <BookOpen size={16} />
                  <span>Abrir</span>
                </button>
                <button
                  className="context-menu-item"
                  onClick={(e) => handleMenuAction(e, () => onToggleFavorite(book.id))}
                >
                  <Heart size={16} fill={book.isFavorite ? 'currentColor' : 'none'} />
                  <span>{book.isFavorite ? 'Quitar favorito' : 'Marcar favorito'}</span>
                </button>
                <button
                  className="context-menu-item"
                  onClick={(e) => handleMenuAction(e, () => onShowDetails(book))}
                >
                  <Info size={16} />
                  <span>Información</span>
                </button>
                <button
                  className="context-menu-item"
                  onClick={(e) => handleMenuAction(e, () => onResetProgress(book.id))}
                >
                  <RotateCcw size={16} />
                  <span>Reiniciar progreso</span>
                </button>
                <button
                  className="context-menu-item danger"
                  onClick={(e) => handleMenuAction(e, () => onDeleteRequest(book))}
                >
                  <Trash2 size={16} />
                  <span>Eliminar</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="book-card-author">{book.author || 'Autor desconocido'}</p>

        <div className="book-card-footer">
          <div className="book-card-progress-bar">
            <div
              className="book-card-progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="book-card-meta-row">
            <span>{formatPercentage(progressPercent)}</span>
            <span>{book.lastOpenedAt ? formatRelativeDate(book.lastOpenedAt) : 'Sin empezar'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
