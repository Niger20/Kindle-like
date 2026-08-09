export type BookFormat = 'epub' | 'pdf' | 'txt' | 'md' | 'html' | 'other';
export type BookSource = 'local' | 'online';

export interface BookLocation {
  cfi?: string;         // for EPUB
  page?: number;        // for PDF / Paginated TXT
  totalPages?: number;  // total pages count
  scrollOffset?: number;// for continuous scroll mode
  chapterTitle?: string;// current chapter or section name
  chapterIndex?: number;
  chapterId?: string;   // semantic chapter ID
  blockId?: string;     // semantic block ID (e.g. "p-12", "h-3")
  percentage: number;   // 0 to 100
  location?: string;    // CFI, page string or chapter identifier
}

export interface ReadingProgress {
  bookId: string;
  percentage: number;
  page?: number;
  totalPages?: number;
  chapter?: string;
  chapterId?: string;
  blockId?: string;
  location?: string;     // CFI or string identifier
  updatedAt: number;     // timestamp
}

export interface Bookmark {
  id: string;
  bookId: string;
  location: string;
  chapterId?: string;
  blockId?: string;
  label: string;
  previewText?: string;
  createdAt: number;
  percentage?: number;
}

export interface Highlight {
  id: string;
  bookId: string;
  cfiOrRange: string;
  text: string;
  color: 'yellow' | 'green' | 'blue' | 'pink';
  note?: string;
  createdAt: number;
}

export interface Book {
  id: string;              // SHA-256 hash or "gutenberg-{id}"
  title: string;
  author: string;
  filename: string;
  format: BookFormat;
  source?: BookSource;     // 'local' | 'online'
  onlineUrl?: string;      // URL to read online
  fileSize: number;        // in bytes
  coverData?: string;      // base64 data URI, image URL or SVG string
  addedAt: number;         // timestamp
  lastOpenedAt?: number;   // timestamp
  progress: ReadingProgress;
  isFavorite?: boolean;
  tags?: string[];
  description?: string;
  language?: string;
  totalChapters?: number;
}

export interface StoredBookFile {
  id: string;              // matches Book.id
  blob: Blob;
  mimeType: string;
  filename: string;
  hash: string;
}

export type SortOption = 'recent' | 'title' | 'author' | 'progress' | 'dateAdded';
export type FilterOption = 'all' | 'in-progress' | 'finished' | 'not-started' | 'favorites';

// Semantic Normalized Content Architecture for Kindle-like Reflow Reader
export type ContentBlockType = 'heading' | 'paragraph' | 'quote' | 'list' | 'image' | 'divider';

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  level?: 1 | 2 | 3 | 4;   // for headings
  text?: string;           // for paragraphs, headings, quotes
  items?: string[];        // for lists
  src?: string;            // for images
  alt?: string;
  caption?: string;
}

export interface ChapterContent {
  id: string;
  title: string;
  blocks: ContentBlock[];
  estimatedWords?: number;
}

export interface BookContent {
  id: string;
  title: string;
  author: string;
  source: BookSource;
  format: BookFormat;
  coverData?: string;
  chapters: ChapterContent[];
  toc: Array<{
    id: string;
    label: string;
    chapterIndex: number;
    blockId?: string;
  }>;
  totalWords: number;
  totalChapters: number;
}
