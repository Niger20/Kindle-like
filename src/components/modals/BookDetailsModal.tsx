import React from 'react';
import { Modal } from '../common/Modal';
import { Book } from '../../types/book';
import { BookCover } from '../common/BookCover';
import { formatFileSize, formatPercentage, formatRelativeDate } from '../../utils/formatters';
import { Play, Heart, RotateCcw, Trash2, Calendar, HardDrive, FileType, BookOpen } from 'lucide-react';

interface BookDetailsModalProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenBook: (book: Book) => void;
  onToggleFavorite: (id: string) => void;
  onResetProgress: (id: string) => void;
  onDeleteRequest: (book: Book) => void;
}

export const BookDetailsModal: React.FC<BookDetailsModalProps> = ({
  book,
  isOpen,
  onClose,
  onOpenBook,
  onToggleFavorite,
  onResetProgress,
  onDeleteRequest,
}) => {
  if (!book) return null;

  const percent = book.progress?.percentage || 0;
  const isStarted = percent > 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Información del libro"
      maxWidth="540px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Cover & Main Titles */}
        <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>
          <div style={{ width: 100, height: 145, flexShrink: 0, borderRadius: 'var(--radius-sm)', overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
            <BookCover book={book} />
          </div>

          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.3 }}>
              {book.title}
            </h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
              {book.author || 'Autor desconocido'}
            </p>

            <div style={{ marginTop: 'auto', paddingTop: 8 }}>
              <button
                className="btn-add-book"
                style={{ width: '100%', padding: '10px 16px' }}
                onClick={() => {
                  onClose();
                  onOpenBook(book);
                }}
              >
                <Play size={16} fill="currentColor" />
                <span>{isStarted ? 'Continuar leyendo' : 'Comenzar a leer'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Progress Card */}
        <div
          style={{
            backgroundColor: 'var(--bg-primary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Progreso de lectura
            </span>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-accent)' }}>
              {formatPercentage(percent)}
            </span>
          </div>
          <div style={{ height: 6, backgroundColor: 'var(--border-subtle)', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${percent}%`, backgroundColor: 'var(--color-accent)' }} />
          </div>
          {book.progress?.chapter && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>
              Último punto: {book.progress.chapter}
            </span>
          )}
        </div>

        {/* Metadata Details Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 12,
            fontSize: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--bg-surface-hover)', borderRadius: 'var(--radius-sm)' }}>
            <FileType size={18} color="var(--color-accent)" />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Formato</div>
              <div style={{ fontWeight: 600, textTransform: 'uppercase' }}>{book.format}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--bg-surface-hover)', borderRadius: 'var(--radius-sm)' }}>
            <HardDrive size={18} color="var(--color-accent)" />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Tamaño</div>
              <div style={{ fontWeight: 600 }}>{formatFileSize(book.fileSize)}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--bg-surface-hover)', borderRadius: 'var(--radius-sm)' }}>
            <Calendar size={18} color="var(--color-accent)" />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Añadido</div>
              <div style={{ fontWeight: 600 }}>{formatRelativeDate(book.addedAt)}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--bg-surface-hover)', borderRadius: 'var(--radius-sm)' }}>
            <BookOpen size={18} color="var(--color-accent)" />
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Última lectura</div>
              <div style={{ fontWeight: 600 }}>{book.lastOpenedAt ? formatRelativeDate(book.lastOpenedAt) : 'Sin empezar'}</div>
            </div>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div style={{ display: 'flex', gap: 10, borderTop: '1px solid var(--border-subtle)', paddingTop: 16 }}>
          <button
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '10px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.85rem',
              fontWeight: 500,
              color: 'var(--text-primary)',
            }}
            onClick={() => onToggleFavorite(book.id)}
          >
            <Heart size={16} fill={book.isFavorite ? '#EF4444' : 'none'} color={book.isFavorite ? '#EF4444' : 'currentColor'} />
            <span>{book.isFavorite ? 'Favorito' : 'Marcar favorito'}</span>
          </button>

          <button
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '10px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.85rem',
              fontWeight: 500,
              color: 'var(--text-primary)',
            }}
            onClick={() => onResetProgress(book.id)}
          >
            <RotateCcw size={16} />
            <span>Reiniciar</span>
          </button>

          <button
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              color: '#EF4444',
              fontSize: '0.85rem',
              fontWeight: 500,
            }}
            onClick={() => {
              onClose();
              onDeleteRequest(book);
            }}
            aria-label="Eliminar libro"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </Modal>
  );
};
