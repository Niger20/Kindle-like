import React, { useState } from 'react';
import { Book, FilterOption, SortOption } from '../types/book';
import { BookCard } from '../components/library/BookCard';
import { ContinueReadingHero } from '../components/library/ContinueReadingHero';
import { LibraryFilters } from '../components/library/LibraryFilters';
import { EmptyLibraryState } from '../components/library/EmptyLibraryState';
import { Library, Plus } from 'lucide-react';

interface LibraryPageProps {
  books: Book[];
  filteredBooks: Book[];
  continueReadingBook: Book | null;
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filter: FilterOption;
  onFilterChange: (f: FilterOption) => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  onOpenBook: (book: Book) => void;
  onOpenImport: () => void;
  onShowDetails: (book: Book) => void;
  onToggleFavorite: (id: string) => void;
  onResetProgress: (id: string) => void;
  onDeleteRequest: (book: Book) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({
  books,
  filteredBooks,
  continueReadingBook,
  isLoading,
  searchQuery,
  onSearchChange,
  filter,
  onFilterChange,
  sortBy,
  onSortChange,
  onOpenBook,
  onOpenImport,
  onShowDetails,
  onToggleFavorite,
  onResetProgress,
  onDeleteRequest,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  if (isLoading) {
    return (
      <div className="library-page animate-fade-in">
        <div className="book-grid">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="book-card"
              style={{
                height: 280,
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                opacity: 0.6,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  // Pure Empty State when 0 books exist
  if (books.length === 0) {
    return (
      <div className="library-page animate-fade-in">
        <EmptyLibraryState onOpenImport={onOpenImport} isFiltered={false} />
      </div>
    );
  }

  return (
    <div className="library-page animate-fade-in">
      {/* Top Header */}
      <header className="library-header">
        <div className="library-header-text">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Library size={28} color="var(--color-accent)" />
            <h1 className="library-title">Mi biblioteca</h1>
          </div>
          <p className="library-subtitle">
            {books.length} {books.length === 1 ? 'libro' : 'libros'} guardados en tu dispositivo.
          </p>
        </div>

        <button className="btn-add-book" onClick={onOpenImport} aria-label="Añadir libro">
          <Plus size={18} />
          <span>Añadir libro</span>
        </button>
      </header>

      {/* Hero Continue Reading */}
      {continueReadingBook && !searchQuery && filter === 'all' && (
        <ContinueReadingHero
          book={continueReadingBook}
          onOpen={onOpenBook}
        />
      )}

      {/* Toolbar & Filters */}
      <LibraryFilters
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        filter={filter}
        onFilterChange={onFilterChange}
        sortBy={sortBy}
        onSortChange={onSortChange}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        totalCount={filteredBooks.length}
      />

      {/* Books Content */}
      {filteredBooks.length === 0 ? (
        <EmptyLibraryState
          onOpenImport={onOpenImport}
          isFiltered={true}
        />
      ) : viewMode === 'grid' ? (
        <div className="book-grid">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onOpen={onOpenBook}
              onShowDetails={onShowDetails}
              onToggleFavorite={onToggleFavorite}
              onResetProgress={onResetProgress}
              onDeleteRequest={onDeleteRequest}
              viewMode="grid"
            />
          ))}
        </div>
      ) : (
        <div className="book-list">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onOpen={onOpenBook}
              onShowDetails={onShowDetails}
              onToggleFavorite={onToggleFavorite}
              onResetProgress={onResetProgress}
              onDeleteRequest={onDeleteRequest}
              viewMode="list"
            />
          ))}
        </div>
      )}
    </div>
  );
};
