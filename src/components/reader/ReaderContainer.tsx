import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Book, Bookmark, BookContent, BookLocation } from '../../types/book';
import { ReaderSettings, TocItem, SearchResult } from '../../types/reader';
import { ReaderHeader } from './ReaderHeader';
import { ReaderFooter } from './ReaderFooter';
import { ReadingSettingsSheet } from './ReadingSettingsSheet';
import { TableOfContentsDrawer } from './TableOfContentsDrawer';
import { BookSearchDrawer } from './BookSearchDrawer';
import { BookmarksDrawer } from './BookmarksDrawer';
import { BookDetailsModal } from '../modals/BookDetailsModal';
import { ReflowReader } from './ReflowReader';
import { PdfReader } from './PdfReader';
import { PdfReflowExtractor } from '../../utils/pdfReflowExtractor';
import { EpubReflowExtractor } from '../../utils/epubReflowExtractor';
import { ProgressService } from '../../storage/progressService';
import { ChevronLeft, ChevronRight, Layers, Menu } from 'lucide-react';

interface ReaderContainerProps {
  book: Book;
  fileBlob?: Blob | null;
  initialContent?: BookContent | null;
  settings: ReaderSettings;
  onUpdateSettings: (settings: Partial<ReaderSettings>) => void;
  onBack: () => void;
  onShowDetails: (book: Book) => void;
  onToggleFavorite: (id: string) => void;
  onResetProgress: (id: string) => void;
  onDeleteRequest: (book: Book) => void;
}

export const ReaderContainer: React.FC<ReaderContainerProps> = ({
  book,
  fileBlob,
  initialContent,
  settings,
  onUpdateSettings,
  onBack,
  onShowDetails,
  onToggleFavorite,
  onResetProgress,
  onDeleteRequest,
}) => {
  // Controls overlay visibility (starts visible)
  const [controlsVisible, setControlsVisible] = useState(true);
  const autoHideTimerRef = useRef<number | null>(null);

  // Normalized content state
  const [normalizedContent, setNormalizedContent] = useState<BookContent | null>(initialContent || null);
  const [isExtracting, setIsExtracting] = useState<boolean>(!initialContent);
  const [extractionProgress, setExtractionProgress] = useState<number>(0);
  const [extractionStage, setExtractionStage] = useState<string>('Procesando libro...');

  // View Mode: 'reflow' (Kindle-like) vs 'original' (Canvas for PDF)
  const [viewMode, setViewMode] = useState<'reflow' | 'original'>('reflow');

  // Reader state
  const [currentLocation, setCurrentLocation] = useState<BookLocation>({
    percentage: book.progress?.percentage || 0,
    page: book.progress?.page || 1,
    chapterTitle: book.progress?.chapter,
    location: book.progress?.location,
    chapterId: book.progress?.chapterId,
    blockId: book.progress?.blockId,
  });
  const [tocItems, setTocItems] = useState<TocItem[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);

  // Drawers state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isBookmarksOpen, setIsBookmarksOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Registered navigation handlers
  const prevPageRef = useRef<(() => void) | null>(null);
  const nextPageRef = useRef<(() => void) | null>(null);
  const jumpHandlerRef = useRef<((target: any) => void) | null>(null);
  const searchHandlerRef = useRef<((q: string) => Promise<SearchResult[]>) | null>(null);

  // 1. Extract and normalize content if not already available
  useEffect(() => {
    if (initialContent) {
      setNormalizedContent(initialContent);
      setIsExtracting(false);
      return;
    }

    if (!fileBlob) return;

    let isMounted = true;
    setIsExtracting(true);

    const processBook = async () => {
      try {
        if (book.format === 'pdf') {
          setExtractionStage('Extrayendo texto y adaptando a Kindle...');
          const content = await PdfReflowExtractor.extractReflowContent(
            fileBlob,
            book.title,
            book.author,
            (pct) => {
              if (isMounted) setExtractionProgress(pct);
            }
          );
          if (isMounted) {
            setNormalizedContent(content);
            setIsExtracting(false);
          }
        } else if (book.format === 'epub') {
          setExtractionStage('Normalizando capítulos de EPUB...');
          const content = await EpubReflowExtractor.extractReflowContent(
            fileBlob,
            book.title,
            book.author,
            (pct) => {
              if (isMounted) setExtractionProgress(pct);
            }
          );
          if (isMounted) {
            setNormalizedContent(content);
            setIsExtracting(false);
          }
        } else {
          // TXT / Markdown
          const text = await fileBlob.text();
          const lines = text.split(/\r?\n/);
          const chapters = [{
            id: 'chap-1',
            title: book.title,
            blocks: lines
              .filter((l) => l.trim().length > 0)
              .map((l, idx) => ({
                id: `p-${idx + 1}`,
                type: 'paragraph' as const,
                text: l.trim(),
              })),
          }];
          if (isMounted) {
            setNormalizedContent({
              id: book.id,
              title: book.title,
              author: book.author,
              source: book.source || 'local',
              format: book.format,
              chapters,
              toc: [{ id: 'chap-1', label: book.title, chapterIndex: 0 }],
              totalWords: text.split(/\s+/).length,
              totalChapters: 1,
            });
            setIsExtracting(false);
          }
        }
      } catch (err) {
        console.error('Error normalizing document:', err);
        if (book.format === 'pdf') {
          setViewMode('original');
        }
        if (isMounted) setIsExtracting(false);
      }
    };

    processBook();

    return () => {
      isMounted = false;
    };
  }, [fileBlob, initialContent, book]);

  // 2. Load bookmarks on mount
  useEffect(() => {
    ProgressService.getBookmarksForBook(book.id).then((list) => {
      setBookmarks(list);
    });
  }, [book.id]);

  // Check if current location is bookmarked
  useEffect(() => {
    const loc = currentLocation.location || currentLocation.blockId || currentLocation.page?.toString() || '';
    const found = bookmarks.some((b) => b.location === loc || b.blockId === currentLocation.blockId);
    setIsBookmarked(found);
  }, [currentLocation, bookmarks]);

  // Auto-hide controls timer (comfortable 6 seconds)
  const resetAutoHideTimer = useCallback(() => {
    if (autoHideTimerRef.current) {
      window.clearTimeout(autoHideTimerRef.current);
    }
    if (!isSettingsOpen && !isTocOpen && !isSearchOpen && !isBookmarksOpen && !isDetailsOpen) {
      autoHideTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false);
      }, 6000);
    }
  }, [isSettingsOpen, isTocOpen, isSearchOpen, isBookmarksOpen, isDetailsOpen]);

  useEffect(() => {
    if (controlsVisible) {
      resetAutoHideTimer();
    }
    return () => {
      if (autoHideTimerRef.current) window.clearTimeout(autoHideTimerRef.current);
    };
  }, [controlsVisible, resetAutoHideTimer]);

  const toggleControls = useCallback(() => {
    setControlsVisible((prev) => !prev);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSettingsOpen || isTocOpen || isSearchOpen || isBookmarksOpen || isDetailsOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        nextPageRef.current?.();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        prevPageRef.current?.();
      } else if (e.key === 'Escape') {
        toggleControls();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSettingsOpen, isTocOpen, isSearchOpen, isBookmarksOpen, isDetailsOpen, toggleControls]);

  // Location change -> save debounced
  const handleLocationChange = (loc: BookLocation) => {
    setCurrentLocation(loc);
    ProgressService.saveProgressDebounced({
      bookId: book.id,
      percentage: loc.percentage,
      page: loc.page,
      totalPages: loc.totalPages,
      chapter: loc.chapterTitle,
      chapterId: loc.chapterId,
      blockId: loc.blockId,
      location: loc.location || loc.blockId,
      updatedAt: Date.now(),
    });
  };

  // Save immediate when leaving
  const handleBack = () => {
    ProgressService.saveProgressImmediate({
      bookId: book.id,
      percentage: currentLocation.percentage,
      page: currentLocation.page,
      totalPages: currentLocation.totalPages,
      chapter: currentLocation.chapterTitle,
      chapterId: currentLocation.chapterId,
      blockId: currentLocation.blockId,
      location: currentLocation.location || currentLocation.blockId,
      updatedAt: Date.now(),
    });
    onBack();
  };

  // Bookmark toggle
  const handleToggleBookmark = async () => {
    const loc = currentLocation.blockId || currentLocation.location || `${currentLocation.percentage}%`;
    const existing = bookmarks.find((b) => b.location === loc || b.blockId === currentLocation.blockId);

    if (existing) {
      await ProgressService.removeBookmark(existing.id);
      setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
    } else {
      const label = currentLocation.chapterTitle || `Página ${currentLocation.page || ''} (${currentLocation.percentage}%)`;
      const created = await ProgressService.addBookmark({
        bookId: book.id,
        location: loc,
        chapterId: currentLocation.chapterId,
        blockId: currentLocation.blockId,
        label,
        percentage: currentLocation.percentage,
      });
      setBookmarks((prev) => [...prev, created]);
    }
  };

  const isReflowMode = viewMode === 'reflow' && normalizedContent != null;

  return (
    <div className={`reader-wrapper reader-theme-${settings.theme}`}>
      {/* Top Header with prominent Aa button */}
      <ReaderHeader
        book={book}
        currentChapter={currentLocation.chapterTitle}
        visible={controlsVisible}
        onBack={handleBack}
        onOpenSettings={() => {
          setControlsVisible(true);
          setIsSettingsOpen(true);
        }}
        onOpenToc={() => {
          setControlsVisible(true);
          setIsTocOpen(true);
        }}
        onOpenSearch={() => {
          setControlsVisible(true);
          setIsSearchOpen(true);
        }}
        onOpenBookmarks={() => {
          setControlsVisible(true);
          setIsBookmarksOpen(true);
        }}
        onShowDetails={() => setIsDetailsOpen(true)}
        onResetProgress={() => onResetProgress(book.id)}
        isBookmarked={isBookmarked}
        onToggleBookmark={handleToggleBookmark}
      />

      {/* Main Reading Viewport */}
      <main className="reader-viewport" style={isReflowMode ? { overflow: 'visible' } : undefined}>
        {isExtracting ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              textAlign: 'center',
              padding: 24,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                border: '3px solid var(--border-subtle)',
                borderTopColor: 'var(--color-accent)',
                animation: 'pulseGlow 1.2s infinite ease-in-out',
              }}
            />
            <div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--reader-text)' }}>
                {extractionStage}
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--reader-secondary)', marginTop: 4 }}>
                Adaptando a lectura limpia tipo Kindle...
              </p>
            </div>
            <div
              style={{
                width: 240,
                height: 6,
                backgroundColor: 'var(--reader-border)',
                borderRadius: 999,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${extractionProgress}%`,
                  backgroundColor: 'var(--color-accent)',
                  transition: 'width 200ms ease',
                }}
              />
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Navigation Floating Chevrons */}
            <button
              className="reader-nav-btn reader-nav-prev"
              onClick={() => prevPageRef.current?.()}
              aria-label="Página anterior"
              title="Página anterior"
            >
              <ChevronLeft size={30} />
            </button>
            <button
              className="reader-nav-btn reader-nav-next"
              onClick={() => nextPageRef.current?.()}
              aria-label="Página siguiente"
              title="Página siguiente"
            >
              <ChevronRight size={30} />
            </button>

            {/* Reader Engine Switch */}
            {viewMode === 'reflow' && normalizedContent ? (
              <ReflowReader
                content={normalizedContent}
                initialChapterIndex={currentLocation.chapterIndex}
                initialBlockId={currentLocation.blockId}
                settings={settings}
                onLocationChange={handleLocationChange}
                onTocLoaded={setTocItems}
                onRegisterPageNav={(prev, next) => {
                  prevPageRef.current = prev;
                  nextPageRef.current = next;
                }}
                onRegisterJumpHandler={(jump) => {
                  jumpHandlerRef.current = jump;
                }}
                onRegisterSearchHandler={(search) => {
                  searchHandlerRef.current = search;
                }}
                onToggleControls={toggleControls}
              />
            ) : fileBlob && book.format === 'pdf' ? (
              <PdfReader
                blob={fileBlob}
                initialPage={currentLocation.page || 1}
                settings={settings}
                onLocationChange={handleLocationChange}
                onTocLoaded={setTocItems}
                onRegisterPageNav={(prev, next) => {
                  prevPageRef.current = prev;
                  nextPageRef.current = next;
                }}
                onRegisterJumpHandler={(jump) => {
                  jumpHandlerRef.current = jump;
                }}
                onRegisterSearchHandler={(search) => {
                  searchHandlerRef.current = search;
                }}
              />
            ) : null}
          </>
        )}
      </main>

      {/* Floating Bottom Kindle Buttons (always visible on phone for easy thumb tapping) */}
      <div className={`reader-floating-nav ${controlsVisible ? 'with-footer' : ''}`}>
        <button
          className="reader-floating-btn prev"
          onClick={() => prevPageRef.current?.()}
          aria-label="Página anterior"
          title="Página anterior"
        >
          <ChevronLeft size={22} />
        </button>

        {/* Center tap pill to open menu anytime */}
        {!controlsVisible && (
          <button
            className="reader-floating-menu-trigger"
            onClick={toggleControls}
            aria-label="Mostrar controles"
            title="Mostrar controles"
          >
            <Menu size={16} />
            <span>Menú</span>
          </button>
        )}

        <button
          className="reader-floating-btn next"
          onClick={() => nextPageRef.current?.()}
          aria-label="Página siguiente"
          title="Página siguiente"
        >
          <ChevronRight size={22} />
        </button>
      </div>

      {/* Footer Progress & Page Navigation */}
      <ReaderFooter
        percentage={currentLocation.percentage}
        currentPage={currentLocation.page}
        totalPages={currentLocation.totalPages}
        chapterTitle={currentLocation.chapterTitle}
        visible={controlsVisible}
        onScrub={(pct) => jumpHandlerRef.current?.(pct)}
        onPrevPage={() => prevPageRef.current?.()}
        onNextPage={() => nextPageRef.current?.()}
      />

      {/* PDF View Mode Switcher (Reflow vs Original Canvas) */}
      {book.format === 'pdf' && !isExtracting && (
        <div
          style={{
            position: 'fixed',
            top: 'calc(var(--header-height) + var(--safe-top) + 10px)',
            right: '16px',
            zIndex: 125,
            opacity: controlsVisible ? 1 : 0,
            pointerEvents: controlsVisible ? 'auto' : 'none',
            transition: 'opacity var(--transition-fast)',
          }}
        >
          <button
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--reader-surface)',
              border: '1px solid var(--reader-border)',
              color: 'var(--reader-text)',
              fontSize: '0.78rem',
              fontWeight: 600,
              boxShadow: 'var(--shadow-sm)',
            }}
            onClick={() => setViewMode((v) => (v === 'reflow' ? 'original' : 'reflow'))}
          >
            <Layers size={14} color="var(--color-accent)" />
            <span>{viewMode === 'reflow' ? 'Ver original PDF' : 'Ver texto Kindle'}</span>
          </button>
        </div>
      )}

      {/* Reading Settings Sheet ("Aa") */}
      <ReadingSettingsSheet
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
        bookFormat={book.format}
      />

      {/* Table of Contents Drawer */}
      <TableOfContentsDrawer
        isOpen={isTocOpen}
        onClose={() => setIsTocOpen(false)}
        items={tocItems}
        currentHrefOrId={currentLocation.location}
        onSelectItem={(item) => jumpHandlerRef.current?.(item)}
      />

      {/* Book Search Drawer */}
      <BookSearchDrawer
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSearch={async (q) => (searchHandlerRef.current ? searchHandlerRef.current(q) : [])}
        onSelectResult={(r) => jumpHandlerRef.current?.(r.matchIndex !== undefined ? r.matchIndex : r.page)}
      />

      {/* Bookmarks Drawer */}
      <BookmarksDrawer
        isOpen={isBookmarksOpen}
        onClose={() => setIsBookmarksOpen(false)}
        bookmarks={bookmarks}
        onSelectBookmark={(bm) => jumpHandlerRef.current?.(bm.blockId || bm.location)}
        onDeleteBookmark={async (id) => {
          await ProgressService.removeBookmark(id);
          setBookmarks((prev) => prev.filter((b) => b.id !== id));
        }}
      />

      {/* Book Details Modal */}
      <BookDetailsModal
        book={book}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        onOpenBook={() => setIsDetailsOpen(false)}
        onToggleFavorite={onToggleFavorite}
        onResetProgress={onResetProgress}
        onDeleteRequest={onDeleteRequest}
      />
    </div>
  );
};
