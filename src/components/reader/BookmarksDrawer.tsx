import React from 'react';
import { Bookmark } from '../../types/book';
import { X, Bookmark as BookmarkIcon, Trash2, Calendar } from 'lucide-react';
import { formatRelativeDate } from '../../utils/formatters';

interface BookmarksDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bookmarks: Bookmark[];
  onSelectBookmark: (bm: Bookmark) => void;
  onDeleteBookmark: (id: string) => void;
}

export const BookmarksDrawer: React.FC<BookmarksDrawerProps> = ({
  isOpen,
  onClose,
  bookmarks,
  onSelectBookmark,
  onDeleteBookmark,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="drawer-card">
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookmarkIcon size={20} color="var(--color-accent)" fill="var(--color-accent)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Marcadores</h3>
          </div>
          <button onClick={onClose} className="modal-close-btn" aria-label="Cerrar marcadores">
            <X size={20} />
          </button>
        </div>

        <div className="drawer-content">
          {bookmarks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--text-secondary)' }}>
              <BookmarkIcon size={32} style={{ margin: '0 auto 12px auto', opacity: 0.4 }} />
              <p>No tienes marcadores guardados en este libro.</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: 6 }}>
                Pulsa el icono de marcador en la barra superior mientras lees para guardar tu posición.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {bookmarks.map((bm) => (
                <div
                  key={bm.id}
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <button
                    style={{
                      flex: 1,
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                    onClick={() => {
                      onSelectBookmark(bm);
                      onClose();
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      {bm.label}
                    </span>
                    {bm.previewText && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        "{bm.previewText}"
                      </span>
                    )}
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={12} />
                      {formatRelativeDate(bm.createdAt)}
                    </span>
                  </button>

                  <button
                    onClick={() => onDeleteBookmark(bm.id)}
                    style={{
                      padding: 8,
                      color: 'var(--text-tertiary)',
                      borderRadius: 'var(--radius-sm)',
                      flexShrink: 0,
                    }}
                    aria-label="Eliminar marcador"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
