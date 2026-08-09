import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = '580px',
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="bottom-sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="bottom-sheet-card" style={{ maxWidth }}>
        <div className="bottom-sheet-handle-bar" />
        <div className="modal-header" style={{ padding: '12px 20px' }}>
          <h3 className="modal-title" style={{ fontSize: '1.1rem' }}>
            {title}
          </h3>
          <button
            onClick={onClose}
            className="modal-close-btn"
            aria-label="Cerrar panel"
          >
            <X size={20} />
          </button>
        </div>
        <div className="modal-body" style={{ padding: '16px 20px 24px 20px' }}>
          {children}
        </div>
      </div>
    </div>
  );
};
