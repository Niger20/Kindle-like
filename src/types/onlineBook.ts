export interface OpenLibraryDoc {
  key: string;                    // "/works/OL66554W"
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;               // cover ID for covers.openlibrary.org
  language?: string[];
  subject?: string[];
  ia?: string[];                  // Internet Archive identifiers
  has_fulltext?: boolean;
  public_scan_b?: boolean;
  edition_count?: number;
  number_of_pages_median?: number;
}

export interface OpenLibrarySearchResponse {
  numFound: number;
  start: number;
  docs: OpenLibraryDoc[];
}

export type OnlineCategory = 'popular' | 'classics' | 'spanish' | 'english';

export interface OnlineBookSummary {
  id: string;                     // "ol-{work_key}" e.g. "ol-OL66554W"
  workKey: string;                // "/works/OL66554W"
  iaId?: string;                  // Primary Internet Archive identifier
  iaIds?: string[];               // All candidate Internet Archive identifiers
  title: string;
  author: string;
  coverUrl?: string;
  languages: string[];
  subjects: string[];
  readUrl?: string;
  preferredFormat: 'txt' | 'html';
  publishYear?: number;
  pageCount?: number;
  hasFullText: boolean;
}
