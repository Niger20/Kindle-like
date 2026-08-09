import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Type, Menu, Search, Bookmark, MoreVertical, RotateCcw, Info, X } from 'lucide-react';
import { Book } from '../../types/book';

interface ReaderHeaderProps {
  book: Book;
  currentChapter?: string;
  visible: boolean;
  onBack: () => void;
  onOpenSettings: () => void;
  onOpenToc: () => void;
  onOpenSearch: () => void;
  onOpenBookmarks: () => void;
  onShowDetails: () => void;
  onResetProgress: () => void;
  isBookmarked?: boolean;
  onToggleBookmark: () => void;
}

export const ReaderHeader: React.FC<ReaderHeaderProps> = ({
  book,
  currentChapter,
  visible,
  onBack,
  onOpenSettings,
  onOpenToc,
  onOpenSearch,
  onOpenBookmarks,
  onShowDetails,
  onResetProgress,
  isBookmarked = false,
  onToggleBookmark,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  return (
    <header className={`reader-header ${visible ? '' : 'hidden'}`}>
      <div className="reader-header-left">
        <button
          className="reader-icon-btn"
          onClick={onBack}
          aria-label="Volver a la biblioteca"
        >
          <ArrowLeft size={22} />
        </button>
      </div>

      <div className="reader-header-center">
        <div className="reader-header-title">{book.title}</div>
        {currentChapter && (
          <div className="reader-header-chapter">{currentChapter}</div>
        )}
      </div>

      <div className="reader-header-right">
        {/* Toggle Bookmark button */}
        <button
          className={`reader-icon-btn ${isBookmarked ? 'active' : ''}`}
          onClick={onToggleBookmark}
          title={isBookmarked ? 'Guardado en marcadores' : 'Añadir marcador'}
          aria-label="Marcador"
        >
          <Bookmark size={20} fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>

        {/* Aa Reading Settings */}
        <button
          className="reader-icon-btn"
          onClick={onOpenSettings}
          title="Ajustes de lectura"
          aria-label="Ajustes de lectura"
        >
          <Type size={20} />
        </button>

        {/* 3-dots Reader Options Menu */}
        <div style={{ position: 'relative' }} ref={menuRef}>
          <button
            className="reader-icon-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Más opciones"
          >
            <MoreVertical size={20} />
          </button>

          {menuOpen && (
            <div className="context-menu-popover">
              <button
                className="context-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenToc();
                }}
              >
                <Menu size={16} />
                <span>Tabla de contenido</span>
              </button>

              <button
                className="context-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSearch();
                }}
              >
                <Search size={16} />
                <span>Buscar en el libro</span>
              </button>

              <button
                className="context-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenBookmarks();
                }}
              >
                <Bookmark size={16} />
                <span>Marcadores y notas</span>
              </button>

              <button
                className="context-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  onShowDetails();
                }}
              >
                <Info size={16} />
                <span>Información del libro</span>
              </button>

              <button
                className="context-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  onResetProgress();
                }}
              >
                <RotateCcw size={16} />
                <span>Reiniciar progreso</span>
              </button>

              <button
                className="context-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  onBack();
                }}
              >
                <ArrowLeft size={16} />
                <span>Salir del lector</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
