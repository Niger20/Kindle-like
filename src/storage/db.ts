import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Book, Bookmark, Highlight, ReadingProgress, StoredBookFile } from '../types/book';
import { UserPreferences } from '../types/preferences';

const DB_NAME = 'luma-reader-db';
const DB_VERSION = 1;

export interface LumaDBSchema extends DBSchema {
  books: {
    key: string;
    value: Book;
    indexes: {
      'by-added': number;
      'by-last-opened': number;
      'by-favorite': number;
    };
  };
  bookFiles: {
    key: string;
    value: StoredBookFile;
  };
  readingProgress: {
    key: string; // bookId
    value: ReadingProgress;
  };
  preferences: {
    key: string;
    value: UserPreferences;
  };
  bookmarks: {
    key: string;
    value: Bookmark;
    indexes: {
      'by-book': string;
    };
  };
  highlights: {
    key: string;
    value: Highlight;
    indexes: {
      'by-book': string;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<LumaDBSchema>> | null = null;

export function getDB(): Promise<IDBPDatabase<LumaDBSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<LumaDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Books Store
        if (!db.objectStoreNames.contains('books')) {
          const bookStore = db.createObjectStore('books', { keyPath: 'id' });
          bookStore.createIndex('by-added', 'addedAt');
          bookStore.createIndex('by-last-opened', 'lastOpenedAt');
          bookStore.createIndex('by-favorite', 'isFavorite');
        }

        // Book Files Store (Blobs)
        if (!db.objectStoreNames.contains('bookFiles')) {
          db.createObjectStore('bookFiles', { keyPath: 'id' });
        }

        // Reading Progress Store
        if (!db.objectStoreNames.contains('readingProgress')) {
          db.createObjectStore('readingProgress', { keyPath: 'bookId' });
        }

        // Preferences Store
        if (!db.objectStoreNames.contains('preferences')) {
          db.createObjectStore('preferences');
        }

        // Bookmarks Store
        if (!db.objectStoreNames.contains('bookmarks')) {
          const bookmarkStore = db.createObjectStore('bookmarks', { keyPath: 'id' });
          bookmarkStore.createIndex('by-book', 'bookId');
        }

        // Highlights Store
        if (!db.objectStoreNames.contains('highlights')) {
          const highlightStore = db.createObjectStore('highlights', { keyPath: 'id' });
          highlightStore.createIndex('by-book', 'bookId');
        }
      },
    });
  }
  return dbPromise;
}
