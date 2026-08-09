import { getDB } from './db';
import { Book, BookFormat, StoredBookFile } from '../types/book';
import { calculateFileHash } from '../utils/hash';
import { cleanTitleFromFilename } from '../utils/coverGenerator';
import { extractEpubMetadata } from '../utils/epubParser';
import { extractPdfInfo } from '../utils/pdfHelper';

export class BookService {
  /**
   * Get all books in user's local library (purging any legacy sample books)
   */
  static async getAllBooks(): Promise<Book[]> {
    const db = await getDB();
    const all = await db.getAll('books');

    // Purge any legacy sample books from IndexedDB
    const sampleIds = all.filter((b) => b.id.startsWith('sample-')).map((b) => b.id);
    if (sampleIds.length > 0) {
      const tx = db.transaction(['books', 'bookFiles', 'readingProgress', 'bookmarks'], 'readwrite');
      for (const id of sampleIds) {
        await tx.objectStore('books').delete(id);
        await tx.objectStore('bookFiles').delete(id);
        await tx.objectStore('readingProgress').delete(id);
      }
      await tx.done;
      return (await db.getAll('books')).filter((b) => !b.id.startsWith('sample-'));
    }

    return all;
  }

  /**
   * Get a single book by ID
   */
  static async getBookById(id: string): Promise<Book | undefined> {
    const db = await getDB();
    return db.get('books', id);
  }

  /**
   * Get the book file Blob for reading
   */
  static async getBookBlob(id: string): Promise<Blob | null> {
    const db = await getDB();
    const storedFile = await db.get('bookFiles', id);
    return storedFile ? storedFile.blob : null;
  }

  /**
   * Detect book format from file extension or mime type
   */
  static detectFormat(file: File): BookFormat {
    const name = file.name.toLowerCase();
    if (name.endsWith('.epub')) return 'epub';
    if (name.endsWith('.pdf')) return 'pdf';
    if (name.endsWith('.txt')) return 'txt';
    if (name.endsWith('.md') || name.endsWith('.markdown')) return 'md';
    if (file.type === 'application/epub+zip') return 'epub';
    if (file.type === 'application/pdf') return 'pdf';
    if (file.type.startsWith('text/')) return 'txt';
    return 'other';
  }

  /**
   * Import a local book file completely on device (IndexedDB)
   */
  static async importBook(
    file: File,
    onProgress?: (stage: string, percent: number) => void
  ): Promise<Book> {
    onProgress?.('Calculando firma digital del archivo...', 10);
    const hash = await calculateFileHash(file);
    const bookId = `book-${hash.substring(0, 16)}`;

    // Check if already in library
    const existing = await this.getBookById(bookId);
    if (existing) {
      onProgress?.('El libro ya está en tu biblioteca.', 100);
      return existing;
    }

    const format = this.detectFormat(file);
    const fileMeta = cleanTitleFromFilename(file.name);

    let title = fileMeta.title;
    let author = fileMeta.author || 'Autor desconocido';
    let totalPages: number | undefined;
    let coverData: string | undefined;

    // Extract format-specific metadata
    if (format === 'epub') {
      try {
        onProgress?.('Extrayendo metadatos y portada de EPUB...', 30);
        const meta = await extractEpubMetadata(file);
        if (meta.title) title = meta.title;
        if (meta.author) author = meta.author;
        if (meta.coverData) coverData = meta.coverData;
      } catch (err) {
        console.warn('Error parsing EPUB metadata:', err);
      }
    } else if (format === 'pdf') {
      try {
        onProgress?.('Analizando páginas de PDF...', 30);
        const info = await extractPdfInfo(file);
        if (info.title) title = info.title;
        if (info.author) author = info.author;
        if (info.totalPages) totalPages = info.totalPages;
        if (info.coverData) coverData = info.coverData;
      } catch (err) {
        console.warn('Error parsing PDF info:', err);
      }
    } else if (format === 'txt' || format === 'md') {
      title = fileMeta.title;
      author = 'Documento de texto';
    }

    onProgress?.('Guardando archivo de forma segura en IndexedDB...', 70);

    const newBook: Book = {
      id: bookId,
      title,
      author,
      filename: file.name,
      fileSize: file.size,
      format,
      source: 'local',
      coverData,
      addedAt: Date.now(),
      progress: {
        bookId,
        percentage: 0,
        page: 1,
        totalPages,
        updatedAt: Date.now(),
      },
    };

    const storedFile: StoredBookFile = {
      id: bookId,
      blob: file,
      mimeType: file.type || 'application/octet-stream',
      filename: file.name,
      hash,
    };

    // Save in IndexedDB transaction
    const db = await getDB();
    const tx = db.transaction(['books', 'bookFiles', 'readingProgress'], 'readwrite');
    await tx.objectStore('books').put(newBook);
    await tx.objectStore('bookFiles').put(storedFile);
    await tx.objectStore('readingProgress').put(newBook.progress);
    await tx.done;

    onProgress?.('¡Libro guardado en tu biblioteca!', 100);
    return newBook;
  }

  /**
   * Delete book completely from local device
   */
  static async deleteBook(id: string): Promise<void> {
    const db = await getDB();
    const tx = db.transaction(
      ['books', 'bookFiles', 'readingProgress', 'bookmarks', 'highlights'],
      'readwrite'
    );

    await tx.objectStore('books').delete(id);
    await tx.objectStore('bookFiles').delete(id);
    await tx.objectStore('readingProgress').delete(id);

    // Delete bookmarks
    const bmIndex = tx.objectStore('bookmarks').index('by-book');
    const bmKeys = await bmIndex.getAllKeys(id);
    for (const key of bmKeys) {
      await tx.objectStore('bookmarks').delete(key);
    }

    // Delete highlights
    const hlIndex = tx.objectStore('highlights').index('by-book');
    const hlKeys = await hlIndex.getAllKeys(id);
    for (const key of hlKeys) {
      await tx.objectStore('highlights').delete(key);
    }

    await tx.done;
  }

  /**
   * Toggle favorite status
   */
  static async toggleFavorite(id: string): Promise<boolean> {
    const db = await getDB();
    const book = await db.get('books', id);
    if (!book) return false;

    book.isFavorite = !book.isFavorite;
    await db.put('books', book);
    return book.isFavorite;
  }

  /**
   * Reset reading progress
   */
  static async resetProgress(id: string): Promise<void> {
    const db = await getDB();
    const book = await db.get('books', id);
    if (!book) return;

    book.progress = {
      bookId: id,
      percentage: 0,
      page: 1,
      totalPages: book.progress.totalPages,
      chapter: undefined,
      location: undefined,
      updatedAt: Date.now(),
    };
    await db.put('books', book);
    await db.put('readingProgress', book.progress);
  }

  /**
   * Update last opened timestamp
   */
  static async updateLastOpened(id: string): Promise<void> {
    const db = await getDB();
    const book = await db.get('books', id);
    if (!book) return;

    book.lastOpenedAt = Date.now();
    await db.put('books', book);
  }
}
