import React from 'react';
import { BookOpen, Plus, ShieldCheck } from 'lucide-react';

interface EmptyLibraryStateProps {
  onOpenImport: () => void;
  isFiltered?: boolean;
}

export const EmptyLibraryState: React.FC<EmptyLibraryStateProps> = ({
  onOpenImport,
  isFiltered = false,
}) => {
  if (isFiltered) {
    return (
      <div className="empty-library">
        <div className="empty-library-icon-box">
          <BookOpen size={40} />
        </div>
        <h3 className="empty-library-title">No hay resultados</h3>
        <p className="empty-library-text">
          No encontramos ningún libro que coincida con tus filtros o búsqueda actual.
        </p>
      </div>
    );
  }

  return (
    <div className="empty-library">
      <div className="empty-library-icon-box">
        <BookOpen size={44} />
      </div>

      <h2 className="empty-library-title">Tu biblioteca está vacía</h2>
      <p className="empty-library-text">
        Importa tus propios archivos PDF, EPUB o documentos TXT para comenzar a leer. Tus libros permanecen 100% privados en tu dispositivo.
      </p>

      <div className="empty-library-actions">
        <button
          className="btn-add-book"
          onClick={onOpenImport}
          style={{ width: '100%' }}
        >
          <Plus size={18} />
          <span>Añadir mi primer libro</span>
        </button>
      </div>

      <div className="empty-library-privacy">
        <ShieldCheck size={16} color="#10B981" />
        <span>100% privado en tu navegador · Sin subir tus archivos</span>
      </div>
    </div>
  );
};
