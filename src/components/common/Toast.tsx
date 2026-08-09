import React from 'react';

export interface ToastMessage {
  id: string;
  text: string;
  icon?: React.ReactNode;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast-message">
          {t.icon}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
};
