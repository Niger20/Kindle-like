import { useState, useEffect, useMemo, useCallback } from 'react';
import { Book, FilterOption, SortOption } from '../types/book';
import { BookService } from '../storage/bookService';

export function useBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterOption>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  const refreshBooks = useCallback(async () => {
    try {
      setIsLoading(true);
      const list = await BookService.getAllBooks();
      setBooks(list);
    } catch (err) {
      console.error('Error loading books:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBooks();
  }, [refreshBooks]);

  // Filter and sort books in memory for instant responsiveness
  const filteredBooks = useMemo(() => {
    let result = [...books];

    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.filename.toLowerCase().includes(q)
      );
    }

    // 2. Category Filter
    switch (filter) {
      case 'in-progress':
        result = result.filter((b) => b.progress.percentage > 0 && b.progress.percentage < 100);
        break;
      case 'finished':
        result = result.filter((b) => b.progress.percentage >= 100);
        break;
      case 'not-started':
        result = result.filter((b) => b.progress.percentage === 0);
        break;
      case 'favorites':
        result = result.filter((b) => b.isFavorite);
        break;
      case 'all':
      default:
        break;
    }

    // 3. Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'recent': {
          const timeA = a.lastOpenedAt || a.addedAt;
          const timeB = b.lastOpenedAt || b.addedAt;
          return timeB - timeA;
        }
        case 'title':
          return a.title.localeCompare(b.title, 'es', { sensitivity: 'base' });
        case 'author':
          return a.author.localeCompare(b.author, 'es', { sensitivity: 'base' });
        case 'progress':
          return b.progress.percentage - a.progress.percentage;
        case 'dateAdded':
        default:
          return b.addedAt - a.addedAt;
      }
    });

    return result;
  }, [books, searchQuery, filter, sortBy]);

  // Book in progress with most recent read time
  const continueReadingBook = useMemo(() => {
    const inProgress = books
      .filter((b) => b.progress.percentage > 0 && b.progress.percentage < 100)
      .sort((a, b) => (b.lastOpenedAt || b.addedAt) - (a.lastOpenedAt || a.addedAt));
    return inProgress.length > 0 ? inProgress[0] : null;
  }, [books]);

  const toggleFavorite = async (id: string) => {
    await BookService.toggleFavorite(id);
    await refreshBooks();
  };

  const deleteBook = async (id: string) => {
    await BookService.deleteBook(id);
    await refreshBooks();
  };

  const resetProgress = async (id: string) => {
    await BookService.resetProgress(id);
    await refreshBooks();
  };

  return {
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
  };
}
