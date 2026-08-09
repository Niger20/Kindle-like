import React, { useState } from 'react';
import { SearchResult } from '../../types/reader';
import { X, Search, ChevronRight } from 'lucide-react';

interface BookSearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (query: string) => Promise<SearchResult[]>;
  onSelectResult: (result: SearchResult) => void;
}

export const BookSearchDrawer: React.FC<BookSearchDrawerProps> = ({
  isOpen,
  onClose,
  onSearch,
  onSelectResult,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  if (!isOpen) return null;

  const handlePerformSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setHasSearched(true);
    try {
      const list = await onSearch(query.trim());
      setResults(list);
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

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
            <Search size={20} color="var(--color-accent)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Buscar en el libro</h3>
          </div>
          <button onClick={onClose} className="modal-close-btn" aria-label="Cerrar búsqueda">
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '16px 20px 8px 20px', borderBottom: '1px solid var(--border-subtle)' }}>
          <form onSubmit={handlePerformSearch} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="search-input"
              style={{ paddingLeft: 14 }}
              placeholder="Buscar palabra o frase..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <button
              type="submit"
              className="btn-add-book"
              style={{ padding: '8px 14px', borderRadius: 'var(--radius-md)' }}
              disabled={isSearching}
            >
              {isSearching ? '...' : <Search size={18} />}
            </button>
          </form>
        </div>

        <div className="drawer-content">
          {isSearching && (
            <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-secondary)' }}>
              Buscando coincidencias...
            </div>
          )}

          {!isSearching && hasSearched && results.length === 0 && (
            <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-secondary)' }}>
              No se encontraron coincidencias para "{query}".
            </div>
          )}

          {!isSearching && results.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginBottom: 4 }}>
                {results.length} coincidencias encontradas:
              </div>
              {results.map((r, i) => (
                <button
                  key={i}
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface)',
                    textAlign: 'left',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    transition: 'all var(--transition-fast)',
                  }}
                  onClick={() => {
                    onSelectResult(r);
                    onClose();
                  }}
                >
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                    {r.snippet}
                  </div>
                  {r.page && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-accent)', fontWeight: 600 }}>
                      Página {r.page}
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
