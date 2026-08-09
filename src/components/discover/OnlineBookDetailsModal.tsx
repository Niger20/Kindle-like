import React from 'react';
import { Modal } from '../common/Modal';
import { OnlineBookSummary } from '../../types/onlineBook';
import { BookOpen, Globe, Download, Tag, FileText } from 'lucide-react';

interface OnlineBookDetailsModalProps {
  book: OnlineBookSummary | null;
  isOpen: boolean;
  onClose: () => void;
  onRead: (book: OnlineBookSummary) => void;
}

export const OnlineBookDetailsModal: React.FC<OnlineBookDetailsModalProps> = ({
  book,
  isOpen,
  onClose,
  onRead,
}) => {
  if (!book) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Libro del catálogo online"
      maxWidth="540px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Header Cover & Info */}
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <div
            style={{
              width: 100,
              height: 145,
              flexShrink: 0,
              borderRadius: 'var(--radius-sm)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-md)',
              backgroundColor: 'var(--bg-surface-hover)',
            }}
          >
            {book.coverUrl && (
              <img
                src={book.coverUrl}
                alt={book.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}
          </div>

          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                color: 'var(--color-accent)',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              <Globe size={14} />
              <span>Open Library · Internet Archive</span>
            </div>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.3 }}>
              {book.title}
            </h3>

            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              {book.author}
            </p>

            <div style={{ marginTop: 'auto', paddingTop: 8 }}>
              <button
                className="btn-add-book"
                style={{ width: '100%', padding: '10px 16px' }}
                onClick={() => {
                  onClose();
                  onRead(book);
                }}
              >
                <BookOpen size={16} />
                <span>Leer ahora</span>
              </button>
            </div>
          </div>
        </div>

        {/* Badges Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 10,
            fontSize: '0.85rem',
          }}
        >
          <div style={{ padding: '10px 12px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Idioma</div>
            <div style={{ fontWeight: 600, textTransform: 'uppercase' }}>
              {book.languages.join(', ') || 'Español'}
            </div>
          </div>

          <div style={{ padding: '10px 12px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Publicación</div>
            <div style={{ fontWeight: 600 }}>
              {book.publishYear || 'Clásico'}
            </div>
          </div>
        </div>

        {/* Subjects / Tags */}
        {book.subjects && book.subjects.length > 0 && (
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
              Temas y categorías:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {book.subjects.slice(0, 5).map((subj, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: '0.75rem',
                    padding: '4px 8px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--bg-surface-hover)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {subj}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Privacy badge */}
        <div
          style={{
            fontSize: '0.78rem',
            color: 'var(--text-tertiary)',
            textAlign: 'center',
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: 12,
          }}
        >
          🔒 Al leer este libro, tu progreso se guardará de forma privada en este navegador.
        </div>
      </div>
    </Modal>
  );
};
