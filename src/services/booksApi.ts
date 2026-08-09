import { OpenLibraryDoc, OpenLibrarySearchResponse, OnlineBookSummary, OnlineCategory } from '../types/onlineBook';

const OL_SEARCH_URL = 'https://openlibrary.org/search.json';
const OL_COVER_BASE = 'https://covers.openlibrary.org/b/id';

// Category presets — default to Spanish editions
const CATEGORY_QUERIES: Record<OnlineCategory, { q: string; extra?: string }> = {
  popular: { q: 'language:spa subject:fiction', extra: '&sort=editions' },
  classics: { q: 'language:spa subject:classic literature', extra: '&sort=editions' },
  spanish: { q: 'language:spa', extra: '&sort=editions' },
  english: { q: 'language:eng subject:classic', extra: '&sort=editions' },
};

export class BooksApi {
  /**
   * Search Open Library with Spanish language filter by default.
   */
  static async fetchBooks(options: {
    query?: string;
    category?: OnlineCategory;
    language?: string; // default 'spa'
    page?: number;
  }): Promise<{
    books: OnlineBookSummary[];
    totalCount: number;
    page: number;
    totalPages: number;
  }> {
    const limit = 20;
    const page = options.page || 1;
    const offset = (page - 1) * limit;
    const lang = options.language !== undefined ? options.language : 'spa';

    let url: string;

    if (options.query && options.query.trim()) {
      const cleanQuery = options.query.trim();
      // If language filter is active (e.g. 'spa'), add language constraint to Open Library search
      const langParam = lang ? `&language=${encodeURIComponent(lang)}` : '';
      const q = encodeURIComponent(cleanQuery);
      url = `${OL_SEARCH_URL}?q=${q}${langParam}&has_fulltext=true&limit=${limit}&offset=${offset}&fields=key,title,author_name,first_publish_year,cover_i,language,subject,ia,has_fulltext,public_scan_b,edition_count,number_of_pages_median`;
    } else {
      const cat = options.category || 'spanish';
      const preset = CATEGORY_QUERIES[cat] || CATEGORY_QUERIES.spanish;
      const q = encodeURIComponent(preset.q);
      url = `${OL_SEARCH_URL}?q=${q}&has_fulltext=true&limit=${limit}&offset=${offset}&fields=key,title,author_name,first_publish_year,cover_i,language,subject,ia,has_fulltext,public_scan_b,edition_count,number_of_pages_median${preset.extra || ''}`;
    }

    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`Open Library HTTP ${response.status}`);
      }

      const data: OpenLibrarySearchResponse = await response.json();

      let summaries = data.docs
        .map((doc) => this.mapOpenLibraryDoc(doc))
        .filter((b): b is OnlineBookSummary => b !== null);

      // Fallback: If strict language search returned 0 results, try broader search
      if (summaries.length === 0 && options.query && lang === 'spa') {
        const fallbackUrl = `${OL_SEARCH_URL}?q=${encodeURIComponent(options.query.trim())}&has_fulltext=true&limit=${limit}&offset=${offset}&fields=key,title,author_name,first_publish_year,cover_i,language,subject,ia,has_fulltext,public_scan_b,edition_count,number_of_pages_median`;
        try {
          const fallbackResp = await fetch(fallbackUrl, { headers: { Accept: 'application/json' } });
          if (fallbackResp.ok) {
            const fallbackData: OpenLibrarySearchResponse = await fallbackResp.json();
            summaries = fallbackData.docs
              .map((doc) => this.mapOpenLibraryDoc(doc))
              .filter((b): b is OnlineBookSummary => b !== null);
          }
        } catch {
          // keep empty summaries
        }
      }

      return {
        books: summaries,
        totalCount: data.numFound,
        page,
        totalPages: Math.ceil(data.numFound / limit),
      };
    } catch (err) {
      console.error('Error fetching from Open Library:', err);
      throw new Error('No pudimos cargar el catálogo de Open Library. Comprueba tu conexión e inténtalo de nuevo.');
    }
  }

  /**
   * Map Open Library document into OnlineBookSummary
   */
  private static mapOpenLibraryDoc(doc: OpenLibraryDoc): OnlineBookSummary | null {
    if (!doc.ia || doc.ia.length === 0) return null;

    // Filter out audiobooks (librivox)
    const validIaList = doc.ia.filter((id) => !id.includes('_librivox'));
    if (validIaList.length === 0) return null;

    // Sort to prioritize full public scans
    const sortedIa = [...validIaList].sort((a, b) => {
      const isPriorityA = a.includes('gut') || a.includes('uoft') || a.includes('goog') || a.includes('spa') || a.includes('dostoy');
      const isPriorityB = b.includes('gut') || b.includes('uoft') || b.includes('goog') || b.includes('spa') || b.includes('dostoy');
      if (isPriorityA && !isPriorityB) return -1;
      if (!isPriorityA && isPriorityB) return 1;
      return 0;
    });

    const primaryIa = sortedIa[0];
    const author = doc.author_name?.[0] || 'Autor clásico';
    const coverUrl = doc.cover_i ? `${OL_COVER_BASE}/${doc.cover_i}-M.jpg` : undefined;
    const workId = doc.key.replace('/works/', '');
    const languages = doc.language?.slice(0, 3) || ['es'];
    const subjects = (doc.subject || []).filter((s) => s.length < 50 && !s.includes('--')).slice(0, 6);
    const readUrl = `https://archive.org/download/${primaryIa}/${primaryIa}_djvu.txt`;

    return {
      id: `ol-${workId}`,
      workKey: doc.key,
      iaId: primaryIa,
      iaIds: sortedIa,
      title: doc.title || 'Sin título',
      author,
      coverUrl,
      languages,
      subjects,
      readUrl,
      preferredFormat: 'txt',
      publishYear: doc.first_publish_year,
      pageCount: doc.number_of_pages_median,
      hasFullText: true,
    };
  }
}
