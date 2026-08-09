import { getDB } from './db';
import { Bookmark, ReadingProgress } from '../types/book';

// Debounce timer map per book to avoid excessive IndexedDB writes on every scroll
const debounceTimers = new Map<string, number>();

export class ProgressService {
  /**
   * Save reading progress with debounce (500ms)
   */
  static saveProgressDebounced(
    progress: ReadingProgress,
    onSaved?: () => void
  ): void {
    const existing = debounceTimers.get(progress.bookId);
    if (existing) {
      window.clearTimeout(existing);
    }

    const timer = window.setTimeout(async () => {
      await this.saveProgressImmediate(progress);
      debounceTimers.delete(progress.bookId);
      onSaved?.();
    }, 500);

    debounceTimers.set(progress.bookId, timer);
  }

  /**
   * Immediately save reading progress (e.g. on unmount or page exit)
   */
  static async saveProgressImmediate(progress: ReadingProgress): Promise<void> {
    const db = await getDB();
    progress.updatedAt = Date.now();

    const book = await db.get('books', progress.bookId);
    if (book) {
      book.progress = progress;
      book.lastOpenedAt = Date.now();
      await db.put('books', book);
    }

    await db.put('readingProgress', progress);
  }

  /**
   * Get reading progress for a book
   */
  static async getProgress(bookId: string): Promise<ReadingProgress | undefined> {
    const db = await getDB();
    return db.get('readingProgress', bookId);
  }

  /**
   * Add a bookmark
   */
  static async addBookmark(bookmark: Omit<Bookmark, 'id' | 'createdAt'>): Promise<Bookmark> {
    const db = await getDB();
    const newBookmark: Bookmark = {
      ...bookmark,
      id: `bm-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: Date.now(),
    };
    await db.put('bookmarks', newBookmark);
    return newBookmark;
  }

  /**
   * Remove a bookmark
   */
  static async removeBookmark(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('bookmarks', id);
  }

  /**
   * Get all bookmarks for a specific book
   */
  static async getBookmarksForBook(bookId: string): Promise<Bookmark[]> {
    const db = await getDB();
    const index = db.transaction('bookmarks').store.index('by-book');
    return index.getAll(bookId);
  }
}
