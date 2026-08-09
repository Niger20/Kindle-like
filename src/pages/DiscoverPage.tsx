import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BooksApi } from '../services/booksApi';
import { OnlineBookSummary, OnlineCategory } from '../types/onlineBook';
import { DiscoverCard } from '../components/discover/DiscoverCard';
import { OnlineBookDetailsModal } from '../components/discover/OnlineBookDetailsModal';
import { Search, X, Compass, ChevronLeft, ChevronRight, AlertCircle, Globe } from 'lucide-react';

interface DiscoverPageProps {
  onReadOnlineBook: (book: OnlineBookSummary) => void;
}

export const DiscoverPage: React.FC<DiscoverPageProps> = ({ onReadOnlineBook }) => {
  const [books, setBooks] = useState<OnlineBookSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [category, setCategory] = useState<OnlineCategory>('popular');
  const [onlySpanish, setOnlySpanish] = useState<boolean>(true); // Default to Spanish only
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedBook, setSelectedBook] = useState<OnlineBookSummary | null>(null);
  const searchTimerRef = useRef<number | null>(null);
  const initialLoadDone = useRef(false);

  // Load books from Open Library
  const loadBooks = useCallback(async (opts: {
    query?: string;
    category?: OnlineCategory;
    language?: string;
    page?: number;
  }) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await BooksApi.fetchBooks({
        query: opts.query,
        category: opts.category || category,
        language: opts.language !== undefined ? opts.language : (onlySpanish ? 'spa' : undefined),
        page: opts.page || 1,
      });
      setBooks(data.books);
      setTotalCount(data.totalCount);
      setCurrentPage(data.page);
      setTotalPages(data.totalPages);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'No pudimos cargar el catálogo. Comprueba tu conexión.');
    } finally {
      setIsLoading(false);
    }
  }, [category, onlySpanish]);

  // Initial load
  useEffect(() => {
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      loadBooks({ category: 'popular', language: 'spa' });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced search
  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (searchTimerRef.current) {
      window.clearTimeout(searchTimerRef.current);
    }

    searchTimerRef.current = window.setTimeout(() => {
      if (val.trim()) {
        setActiveQuery(val.trim());
        loadBooks({ query: val.trim(), language: onlySpanish ? 'spa' : undefined, page: 1 });
      } else {
        setActiveQuery('');
        loadBooks({ category, language: onlySpanish ? 'spa' : undefined, page: 1 });
      }
    }, 450);
  };

  const handleCategoryChange = (cat: OnlineCategory) => {
    setCategory(cat);
    setSearchQuery('');
    setActiveQuery('');
    loadBooks({ category: cat, language: onlySpanish ? 'spa' : undefined, page: 1 });
  };

  const handleToggleSpanishOnly = (spa: boolean) => {
    setOnlySpanish(spa);
    if (activeQuery) {
      loadBooks({ query: activeQuery, language: spa ? 'spa' : undefined, page: 1 });
    } else {
      loadBooks({ category, language: spa ? 'spa' : undefined, page: 1 });
    }
  };

  const handlePageChange = (newPage: number) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (activeQuery) {
      loadBooks({ query: activeQuery, language: onlySpanish ? 'spa' : undefined, page: newPage });
    } else {
      loadBooks({ category, language: onlySpanish ? 'spa' : undefined, page: newPage });
    }
  };

  return (
    <div className="library-page animate-fade-in">
      <header className="library-header" style={{ marginBottom: 20 }}>
        <div className="library-header-text">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Compass size={28} color="var(--color-accent)" />
            <h1 className="library-title">Descubrir</h1>
          </div>
          <p className="library-subtitle">
            Explora y lee miles de libros en español listos para abrir en tu lector.
          </p>
        </div>
      </header>

      {/* Search & Category Pills */}
      <div className="library-toolbar">
        <div className="search-box">
          <Search className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Buscar libros o autores en español..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            aria-label="Buscar libros en español"
          />
          {searchQuery && (
            <button
              className="search-clear-btn"
              onClick={() => {
                setSearchQuery('');
                setActiveQuery('');
                loadBooks({ category, language: onlySpanish ? 'spa' : undefined, page: 1 });
              }}
              aria-label="Borrar búsqueda"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="filter-pills">
          <button
            className={`filter-pill ${onlySpanish ? 'active' : ''}`}
            onClick={() => handleToggleSpanishOnly(true)}
            style={{ fontWeight: 700 }}
          >
            🇪🇸 Solo en español
          </button>

          <button
            className={`filter-pill ${!onlySpanish ? 'active' : ''}`}
            onClick={() => handleToggleSpanishOnly(false)}
          >
            <Globe size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
            Todos los idiomas
          </button>

          <button
            className={`filter-pill ${!activeQuery && category === 'popular' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('popular')}
          >
            🔥 Populares
          </button>

          <button
            className={`filter-pill ${!activeQuery && category === 'classics' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('classics')}
          >
            🏛️ Clásicos
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="book-grid">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="book-card"
              style={{
                height: 280,
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                opacity: 0.6,
                animation: 'pulseGlow 1.2s infinite ease-in-out',
              }}
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && errorMsg && (
        <div style={{ textAlign: 'center', padding: '60px 20px', maxWidth: 480, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <AlertCircle size={40} color="#EF4444" />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{errorMsg}</h3>
          <button className="btn-add-book" onClick={() => loadBooks({ query: activeQuery || undefined, category })}>
            Reintentar
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !errorMsg && books.length === 0 && (
        <div className="empty-library">
          <div className="empty-library-icon-box"><Compass size={40} /></div>
          <h3 className="empty-library-title">No se encontraron libros en español</h3>
          <p className="empty-library-text">
            No encontramos resultados con texto completo disponible en español. Intenta con otro término o activa "Todos los idiomas".
          </p>
        </div>
      )}

      {/* Results Grid */}
      {!isLoading && !errorMsg && books.length > 0 && (
        <>
          {activeQuery && (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              {totalCount.toLocaleString()} resultados para "<strong>{activeQuery}</strong>" {onlySpanish ? '(en español)' : ''}
            </p>
          )}

          <div className="book-grid">
            {books.map((book) => (
              <DiscoverCard
                key={book.id}
                book={book}
                onRead={onReadOnlineBook}
                onShowDetails={(b) => setSelectedBook(b)}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 36, paddingTop: 20, borderTop: '1px solid var(--border-subtle)' }}>
              <button
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px',
                  borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)', color: 'var(--text-primary)',
                  fontWeight: 600, fontSize: '0.9rem',
                  opacity: currentPage > 1 ? 1 : 0.4, cursor: currentPage > 1 ? 'pointer' : 'not-allowed',
                }}
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                <ChevronLeft size={18} />
                <span>Anterior</span>
              </button>

              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Página {currentPage} de {Math.min(totalPages, 50)}
              </span>

              <button
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px',
                  borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)', color: 'var(--text-primary)',
                  fontWeight: 600, fontSize: '0.9rem',
                  opacity: currentPage < totalPages ? 1 : 0.4, cursor: currentPage < totalPages ? 'pointer' : 'not-allowed',
                }}
                disabled={currentPage >= totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                <span>Siguiente</span>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}

      {/* Details Modal */}
      <OnlineBookDetailsModal
        book={selectedBook}
        isOpen={!!selectedBook}
        onClose={() => setSelectedBook(null)}
        onRead={onReadOnlineBook}
      />
    </div>
  );
};
