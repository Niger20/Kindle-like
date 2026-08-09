import React from 'react';
import { TocItem } from '../../types/reader';
import { X, ChevronRight, BookOpen } from 'lucide-react';

interface TableOfContentsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: TocItem[];
  onSelectItem: (item: TocItem) => void;
  currentHrefOrId?: string;
}

export const TableOfContentsDrawer: React.FC<TableOfContentsDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onSelectItem,
  currentHrefOrId,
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
            <BookOpen size={20} color="var(--color-accent)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Tabla de contenido</h3>
          </div>
          <button onClick={onClose} className="modal-close-btn" aria-label="Cerrar índice">
            <X size={20} />
          </button>
        </div>

        <div className="drawer-content">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--text-secondary)' }}>
              No se encontraron capítulos o índice estructurado en este libro.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {items.map((item, index) => {
                const isActive =
                  currentHrefOrId &&
                  (item.href?.includes(currentHrefOrId) ||
                    item.id === currentHrefOrId ||
                    item.cfi === currentHrefOrId);

                return (
                  <button
                    key={item.id || index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: isActive ? 'var(--color-accent-light)' : 'transparent',
                      color: isActive ? 'var(--color-accent)' : 'var(--text-primary)',
                      fontWeight: isActive ? 600 : 400,
                      fontSize: '0.92rem',
                      textAlign: 'left',
                      transition: 'all var(--transition-fast)',
                    }}
                    onClick={() => {
                      onSelectItem(item);
                      onClose();
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.label}
                    </span>
                    <ChevronRight size={16} style={{ flexShrink: 0, opacity: 0.6 }} />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
