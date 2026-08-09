export type ReaderTheme = 'light' | 'sepia' | 'dark' | 'black';
export type FontFamily = 'serif' | 'sans' | 'mono';
export type LineHeight = 'compact' | 'normal' | 'spacious';
export type MarginSize = 'small' | 'medium' | 'large';
export type ReadingWidth = 'narrow' | 'normal' | 'wide' | 'full';
export type TextAlignment = 'left' | 'justify';
export type PageAnimation = 'none' | 'slide' | 'fade';
export type PdfViewMode = 'page' | 'continuous';

export interface ReaderSettings {
  theme: ReaderTheme;
  font: FontFamily;
  fontSize: number;          // in px (e.g. 14 - 28)
  lineHeight: LineHeight;
  margins: MarginSize;
  readingWidth: ReadingWidth;
  textAlign: TextAlignment;
  pageAnimation: PageAnimation;
  pdfViewMode: PdfViewMode;
  pdfFitToWidth: boolean;
}

export interface TocItem {
  id: string;
  label: string;
  href?: string;
  cfi?: string;
  page?: number;
  subitems?: TocItem[];
}

export interface SearchResult {
  cfi?: string;
  page?: number;
  snippet: string;
  matchIndex?: number;
}
