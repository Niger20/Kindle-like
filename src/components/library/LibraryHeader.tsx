import React from 'react';
import { Plus } from 'lucide-react';

interface LibraryHeaderProps {
  onOpenImport: () => void;
  title?: string;
  subtitle?: string;
}

export const LibraryHeader: React.FC<LibraryHeaderProps> = ({
  onOpenImport,
  title = 'Mi biblioteca',
  subtitle = 'Tus libros, siempre en tu dispositivo.',
}) => {
  return (
    <header className="library-header">
      <div className="library-header-text">
        <h1 className="library-title">{title}</h1>
        <p className="library-subtitle">{subtitle}</p>
      </div>

      <div className="library-actions">
        <button
          className="btn-add-book"
          onClick={onOpenImport}
          aria-label="Añadir libro a la biblioteca"
        >
          <Plus size={18} />
          <span>Añadir libro</span>
        </button>
      </div>
    </header>
  );
};
