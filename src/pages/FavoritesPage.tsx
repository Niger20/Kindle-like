import React, { useMemo } from 'react';
import { Book } from '../types/book';
import { BookCard } from '../components/library/BookCard';
import { Heart } from 'lucide-react';

interface FavoritesPageProps {
  books: Book[];
  onOpenBook: (book: Book) => void;
  onShowDetails: (book: Book) => void;
  onToggleFavorite: (id: string) => void;
  onResetProgress: (id: string) => void;
  onDeleteRequest: (book: Book) => void;
  onOpenImport: () => void;
}

export const FavoritesPage: React.FC<FavoritesPageProps> = ({
  books,
  onOpenBook,
  onShowDetails,
  onToggleFavorite,
  onResetProgress,
  onDeleteRequest,
}) => {
  const favoriteBooks = useMemo(() => {
    return books.filter((b) => b.isFavorite);
  }, [books]);

  return (
    <div className="library-page animate-fade-in">
      <header className="library-header">
        <div className="library-header-text">
          <h1 className="library-title">Mis Favoritos</h1>
          <p className="library-subtitle">Tus libros y lecturas destacadas.</p>
        </div>
      </header>

      {favoriteBooks.length === 0 ? (
        <div className="empty-library">
          <div className="empty-library-icon-box" style={{ color: '#EF4444' }}>
            <Heart size={40} fill="#EF4444" />
          </div>
          <h3 className="empty-library-title">No tienes libros favoritos</h3>
          <p className="empty-library-text">
            Marca tus libros favoritos desde el menú de opciones de cualquier libro para encontrarlos rápidamente aquí.
          </p>
        </div>
      ) : (
        <div className="book-grid">
          {favoriteBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onOpen={onOpenBook}
              onShowDetails={onShowDetails}
              onToggleFavorite={onToggleFavorite}
              onResetProgress={onResetProgress}
              onDeleteRequest={onDeleteRequest}
            />
          ))}
        </div>
      )}
    </div>
  );
};
