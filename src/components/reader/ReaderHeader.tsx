import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Menu, Search, Bookmark, MoreVertical, RotateCcw, Info } from 'lucide-react';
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
          title="Volver a la biblioteca"
        >
          <ArrowLeft size={22} />
        </button>

        {/* Table of contents quick access */}
        <button
          className="reader-icon-btn"
          onClick={onOpenToc}
          title="Tabla de contenidos"
          aria-label="Tabla de contenidos"
        >
          <Menu size={20} />
        </button>
      </div>

      <div className="reader-header-center">
        <div className="reader-header-title">{book.title}</div>
        {currentChapter && (
          <div className="reader-header-chapter">{currentChapter}</div>
        )}
      </div>

      <div className="reader-header-right">
        {/* Prominent "Aa" Text Configuration Button */}
        <button
          className="reader-icon-btn reader-aa-btn"
          onClick={onOpenSettings}
          title="Configurar texto y apariencia (Aa)"
          aria-label="Configurar texto y apariencia"
          style={{
            fontWeight: 800,
            fontSize: '1.05rem',
            fontFamily: 'Georgia, serif',
            letterSpacing: '-0.5px',
            backgroundColor: 'rgba(109, 93, 251, 0.12)',
            color: 'var(--color-accent)',
            border: '1px solid rgba(109, 93, 251, 0.25)',
          }}
        >
          Aa
        </button>

        {/* Toggle Bookmark button */}
        <button
          className={`reader-icon-btn ${isBookmarked ? 'active' : ''}`}
          onClick={onToggleBookmark}
          title={isBookmarked ? 'Guardado en marcadores' : 'Añadir marcador'}
          aria-label="Marcador"
        >
          <Bookmark size={19} fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>

        {/* 3-dots Reader Options Menu */}
        <div style={{ position: 'relative' }} ref={menuRef}>
          <button
            className="reader-icon-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Más opciones"
            title="Más opciones"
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
