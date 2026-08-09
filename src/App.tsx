import React, { useState, useCallback } from 'react';
import { useBooks } from './hooks/useBooks';
import { useReadingPreferences } from './hooks/useReadingPreferences';
import { Book, BookContent } from './types/book';
import { NavTab, BottomNav } from './components/navigation/BottomNav';
import { Sidebar } from './components/navigation/Sidebar';
import { LibraryPage } from './pages/LibraryPage';
import { RecentPage } from './pages/RecentPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { SettingsPage } from './pages/SettingsPage';
import { ReaderContainer } from './components/reader/ReaderContainer';
import { ImportBookModal } from './components/modals/ImportBookModal';
import { BookDetailsModal } from './components/modals/BookDetailsModal';
import { DeleteConfirmModal } from './components/modals/DeleteConfirmModal';
import { ToastContainer, ToastMessage } from './components/common/Toast';
import { BookService } from './storage/bookService';
import { CheckCircle2 } from 'lucide-react';

export const App: React.FC = () => {
  // Navigation
  const [currentTab, setCurrentTab] = useState<NavTab>('library');

  // Book Library Hook
  const {
    books,
    filteredBooks,
    continueReadingBook,
    isLoading,
    searchQuery,
    setSearchQuery,
    filter,
    setFilter,
    sortBy,
    setSortBy,
    refreshBooks,
    toggleFavorite,
    deleteBook,
    resetProgress,
  } = useBooks();

  // User Preferences & Reader Settings Hook
  const { preferences, readerSettings, updatePreferences, updateReaderSettings } =
    useReadingPreferences();

  // Reader active state
  const [activeReadingBook, setActiveReadingBook] = useState<Book | null>(null);
  const [activeReadingBlob, setActiveReadingBlob] = useState<Blob | null>(null);
  const [activeReadingContent, setActiveReadingContent] = useState<BookContent | null>(null);

  // Modals state
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [detailsBook, setDetailsBook] = useState<Book | null>(null);
  const [deleteCandidateBook, setDeleteCandidateBook] = useState<Book | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, icon?: React.ReactNode) => {
    const id = `toast-${Date.now()}`;
    setToasts((prev) => [...prev, { id, text, icon: icon || <CheckCircle2 size={16} color="#10B981" /> }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  // Open a local book in full screen reader
  const handleOpenLocalBook = async (book: Book) => {
    try {
      const blob = await BookService.getBookBlob(book.id);
      if (!blob) {
        showToast('No se encontró el archivo del libro en este dispositivo.');
        return;
      }
      await BookService.updateLastOpened(book.id);
      setActiveReadingBook(book);
      setActiveReadingBlob(blob);
      setActiveReadingContent(null);
    } catch (e) {
      console.error('Error opening book:', e);
      showToast('Error al abrir el libro.');
    }
  };

  const handleCloseReader = async () => {
    setActiveReadingBook(null);
    setActiveReadingBlob(null);
    setActiveReadingContent(null);
    await refreshBooks();
  };

  // Toggle favorite with feedback
  const handleToggleFavorite = async (id: string) => {
    await toggleFavorite(id);
    showToast('Favoritos actualizados');
  };

  // Reset progress with feedback
  const handleResetProgress = async (id: string) => {
    await resetProgress(id);
    showToast('Progreso reiniciado');
  };

  // Delete book with feedback
  const handleConfirmDelete = async () => {
    if (deleteCandidateBook) {
      await deleteBook(deleteCandidateBook.id);
      showToast(`"${deleteCandidateBook.title}" eliminado`);
      setDeleteCandidateBook(null);
    }
  };

  const favoritesCount = books.filter((b) => b.isFavorite).length;

  // If reading, render full-screen immersive Reader
  if (activeReadingBook) {
    return (
      <ReaderContainer
        book={activeReadingBook}
        fileBlob={activeReadingBlob}
        initialContent={activeReadingContent}
        settings={readerSettings}
        onUpdateSettings={updateReaderSettings}
        onBack={handleCloseReader}
        onShowDetails={(b) => setDetailsBook(b)}
        onToggleFavorite={handleToggleFavorite}
        onResetProgress={handleResetProgress}
        onDeleteRequest={(b) => setDeleteCandidateBook(b)}
      />
    );
  }

  return (
    <div className="app-container">
      {/* Desktop / Tablet Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        onOpenImport={() => setIsImportModalOpen(true)}
        booksCount={books.length}
        favoritesCount={favoritesCount}
      />

      {/* Main Viewport Content */}
      <main className="main-content">
        {currentTab === 'library' && (
          <LibraryPage
            books={books}
            filteredBooks={filteredBooks}
            continueReadingBook={continueReadingBook}
            isLoading={isLoading}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filter={filter}
            onFilterChange={setFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onOpenBook={handleOpenLocalBook}
            onOpenImport={() => setIsImportModalOpen(true)}
            onShowDetails={(b) => setDetailsBook(b)}
            onToggleFavorite={handleToggleFavorite}
            onResetProgress={handleResetProgress}
            onDeleteRequest={(b) => setDeleteCandidateBook(b)}
          />
        )}

        {currentTab === 'recent' && (
          <RecentPage
            books={books}
            onOpenBook={handleOpenLocalBook}
            onShowDetails={(b) => setDetailsBook(b)}
            onToggleFavorite={handleToggleFavorite}
            onResetProgress={handleResetProgress}
            onDeleteRequest={(b) => setDeleteCandidateBook(b)}
            onOpenImport={() => setIsImportModalOpen(true)}
          />
        )}

        {currentTab === 'favorites' && (
          <FavoritesPage
            books={books}
            onOpenBook={handleOpenLocalBook}
            onShowDetails={(b) => setDetailsBook(b)}
            onToggleFavorite={handleToggleFavorite}
            onResetProgress={handleResetProgress}
            onDeleteRequest={(b) => setDeleteCandidateBook(b)}
            onOpenImport={() => setIsImportModalOpen(true)}
          />
        )}

        {currentTab === 'settings' && (
          <SettingsPage
            preferences={preferences}
            onUpdatePreferences={updatePreferences}
            booksCount={books.length}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        favoritesCount={favoritesCount}
      />

      {/* Import Modal */}
      <ImportBookModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onBookImported={async (book, openImmediately) => {
          await refreshBooks();
          showToast('¡Libro añadido a tu biblioteca!');
          if (openImmediately) {
            handleOpenLocalBook(book);
          }
        }}
      />

      {/* Book Details Modal */}
      <BookDetailsModal
        book={detailsBook}
        isOpen={!!detailsBook}
        onClose={() => setDetailsBook(null)}
        onOpenBook={handleOpenLocalBook}
        onToggleFavorite={handleToggleFavorite}
        onResetProgress={handleResetProgress}
        onDeleteRequest={(b) => setDeleteCandidateBook(b)}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        book={deleteCandidateBook}
        isOpen={!!deleteCandidateBook}
        onClose={() => setDeleteCandidateBook(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Non-intrusive Toast Container */}
      <ToastContainer toasts={toasts} />
    </div>
  );
};
export default App;
