import React from 'react';
import { Modal } from '../common/Modal';
import { Book } from '../../types/book';
import { Trash2 } from 'lucide-react';

interface DeleteConfirmModalProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  book,
  isOpen,
  onClose,
  onConfirm,
}) => {
  if (!book) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="¿Eliminar este libro?"
      maxWidth="460px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          ¿Estás seguro de que deseas eliminar <strong>"{book.title}"</strong> de tu biblioteca?
        </p>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>
          Esto eliminará el archivo del almacenamiento local de tu navegador junto con tu progreso de lectura y marcadores.
        </p>

        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <button
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              fontWeight: 600,
              fontSize: '0.92rem',
            }}
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '10px 16px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              backgroundColor: '#EF4444',
              color: '#FFFFFF',
              fontWeight: 600,
              fontSize: '0.92rem',
            }}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            <Trash2 size={16} />
            <span>Eliminar</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
