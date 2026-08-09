import React, { useMemo } from 'react';
import { Book } from '../types/book';
import { BookCard } from '../components/library/BookCard';
import { Clock } from 'lucide-react';

interface RecentPageProps {
  books: Book[];
  onOpenBook: (book: Book) => void;
  onShowDetails: (book: Book) => void;
  onToggleFavorite: (id: string) => void;
  onResetProgress: (id: string) => void;
  onDeleteRequest: (book: Book) => void;
  onOpenImport: () => void;
}

export const RecentPage: React.FC<RecentPageProps> = ({
  books,
  onOpenBook,
  onShowDetails,
  onToggleFavorite,
  onResetProgress,
  onDeleteRequest,
  onOpenImport,
}) => {
  const recentBooks = useMemo(() => {
    return [...books]
      .filter((b) => b.lastOpenedAt)
      .sort((a, b) => (b.lastOpenedAt || 0) - (a.lastOpenedAt || 0));
  }, [books]);

  return (
    <div className="library-page animate-fade-in">
      <header className="library-header">
        <div className="library-header-text">
          <h1 className="library-title">Leídos recientemente</h1>
          <p className="library-subtitle">Libros ordenados por tu última sesión de lectura.</p>
        </div>
      </header>

      {recentBooks.length === 0 ? (
        <div className="empty-library">
          <div className="empty-library-icon-box">
            <Clock size={40} />
          </div>
          <h3 className="empty-library-title">No hay lecturas recientes</h3>
          <p className="empty-library-text">
            Cuando abras un libro de tu biblioteca, aparecerá registrado aquí para que continúes leyendo sin perder el hilo.
          </p>
          <button className="btn-add-book" onClick={onOpenImport}>
            Explorar biblioteca
          </button>
        </div>
      ) : (
        <div className="book-grid">
          {recentBooks.map((book) => (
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
