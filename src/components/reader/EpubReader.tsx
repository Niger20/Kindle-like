import React, { useEffect, useRef, useState } from 'react';
import ePub, { Book as EpubBookInstance, Rendition } from 'epubjs';
import { ReaderSettings, TocItem, SearchResult } from '../../types/reader';
import { BookLocation } from '../../types/book';

interface EpubReaderProps {
  blob: Blob;
  initialLocation?: string;
  settings: ReaderSettings;
  onLocationChange: (loc: BookLocation) => void;
  onTocLoaded: (items: TocItem[]) => void;
  onRegisterSearchHandler: (handler: (q: string) => Promise<SearchResult[]>) => void;
  onRegisterJumpHandler: (jump: (target: any) => void) => void;
  onRegisterPageNav: (prev: () => void, next: () => void) => void;
}

export const EpubReader: React.FC<EpubReaderProps> = ({
  blob,
  initialLocation,
  settings,
  onLocationChange,
  onTocLoaded,
  onRegisterSearchHandler,
  onRegisterJumpHandler,
  onRegisterPageNav,
}) => {
  const viewerRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<EpubBookInstance | null>(null);
  const renditionRef = useRef<Rendition | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Initialize EPUB Book & Rendition
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    blob.arrayBuffer().then((buffer) => {
      if (!isMounted || !viewerRef.current) return;

      const book = ePub(buffer);
      bookRef.current = book;

      const rendition = book.renderTo(viewerRef.current, {
        width: '100%',
        height: '100%',
        flow: 'paginated',
        spread: 'none',
      });
      renditionRef.current = rendition;

      // Load locations for accurate percentage calculations
      book.ready.then(() => {
        return book.locations.generate(1000);
      }).then(() => {
        // Locations ready
      }).catch((e) => {
        console.warn('Locations generation note:', e);
      });

      // Load Navigation TOC
      book.loaded.navigation.then((nav) => {
        if (!isMounted) return;
        const tocItems: TocItem[] = (nav.toc || []).map((item) => ({
          id: item.id || item.href,
          label: item.label.trim(),
          href: item.href,
        }));
        onTocLoaded(tocItems);
      });

      // Track relocated event
      rendition.on('relocated', (location: any) => {
        if (!isMounted) return;
        const cfi = location.start.cfi;
        let percentage = 0;

        if (book.locations && book.locations.length() > 0) {
          percentage = Math.round(book.locations.percentageFromCfi(cfi) * 100);
        } else if (location.start.percentage) {
          percentage = Math.round(location.start.percentage * 100);
        }

        // Try getting chapter title
        const chapter = book.navigation?.get(cfi)?.label;

        onLocationChange({
          cfi,
          percentage: isNaN(percentage) ? 0 : Math.min(100, Math.max(0, percentage)),
          chapterTitle: chapter || undefined,
          location: cfi,
        });
      });

      // Display initial location or start
      const targetCfi = initialLocation && initialLocation.startsWith('epubcfi(') ? initialLocation : undefined;
      rendition.display(targetCfi).then(() => {
        if (isMounted) setIsLoading(false);
      }).catch(() => {
        rendition.display().then(() => {
          if (isMounted) setIsLoading(false);
        });
      });
    });

    return () => {
      isMounted = false;
      if (renditionRef.current) {
        renditionRef.current.destroy();
      }
      if (bookRef.current) {
        bookRef.current.destroy();
      }
    };
  }, [blob]);

  // 2. Apply Dynamic Theme and Typography Settings to Rendition
  useEffect(() => {
    const rendition = renditionRef.current;
    if (!rendition) return;

    // Theme color palette mappings
    let bgColor = '#FAF8F5';
    let textColor = '#212121';

    if (settings.theme === 'sepia') {
      bgColor = '#F4ECD8';
      textColor = '#3C3024';
    } else if (settings.theme === 'dark') {
      bgColor = '#141414';
      textColor = '#E6E6E6';
    } else if (settings.theme === 'black') {
      bgColor = '#000000';
      textColor = '#D6D6D6';
    }

    let fontFamily = "'Literata', 'Merriweather', serif";
    if (settings.font === 'sans') {
      fontFamily = "'Inter', -apple-system, sans-serif";
    } else if (settings.font === 'mono') {
      fontFamily = "'JetBrains Mono', monospace";
    }

    let lineHeight = '1.65';
    if (settings.lineHeight === 'compact') lineHeight = '1.35';
    if (settings.lineHeight === 'spacious') lineHeight = '2.0';

    rendition.themes.default({
      body: {
        'background-color': `${bgColor} !important`,
        'color': `${textColor} !important`,
        'font-family': `${fontFamily} !important`,
        'font-size': `${settings.fontSize}px !important`,
        'line-height': `${lineHeight} !important`,
        'text-align': `${settings.textAlign} !important`,
        'padding': '0 16px !important',
      },
      p: {
        'color': `${textColor} !important`,
        'font-family': `${fontFamily} !important`,
        'line-height': `${lineHeight} !important`,
        'text-align': `${settings.textAlign} !important`,
      },
      'h1, h2, h3, h4': {
        'color': `${textColor} !important`,
        'font-family': `${fontFamily} !important`,
      },
      a: {
        'color': 'var(--color-accent) !important',
      },
    });
  }, [settings]);

  // 3. Register navigation and search handlers
  useEffect(() => {
    const prevPage = () => {
      renditionRef.current?.prev();
    };

    const nextPage = () => {
      renditionRef.current?.next();
    };

    onRegisterPageNav(prevPage, nextPage);

    onRegisterJumpHandler((target: any) => {
      if (!renditionRef.current) return;
      if (typeof target === 'string') {
        renditionRef.current.display(target);
      } else if (typeof target === 'number' && bookRef.current?.locations) {
        // Percentage scrub
        const cfi = bookRef.current.locations.cfiFromPercentage(target / 100);
        if (cfi) renditionRef.current.display(cfi);
      } else if (target && target.href) {
        renditionRef.current.display(target.href);
      }
    });

    onRegisterSearchHandler(async (q: string) => {
      const book = bookRef.current;
      if (!book) return [];

      const results: SearchResult[] = [];
      const spine = (book.spine as any);
      if (spine && spine.each) {
        const promises: Promise<any>[] = [];
        spine.each((item: any) => {
          promises.push(
            item.load(book.load.bind(book)).then((doc: any) => {
              const textContent = doc.body?.textContent || '';
              const matchIdx = textContent.toLowerCase().indexOf(q.toLowerCase());
              if (matchIdx !== -1) {
                const start = Math.max(0, matchIdx - 30);
                const end = Math.min(textContent.length, matchIdx + 60);
                results.push({
                  cfi: item.cfiBase,
                  snippet: `"...${textContent.substring(start, end).trim()}..."`,
                });
              }
            })
          );
        });
        await Promise.all(promises);
      }
      return results.slice(0, 30);
    });
  }, []);

  return (
    <div className="epub-viewer-container">
      {isLoading && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <span>Preparando tu libro...</span>
        </div>
      )}
      <div
        ref={viewerRef}
        style={{
          width: '100%',
          height: '100%',
          maxWidth: settings.readingWidth === 'narrow' ? '560px' : settings.readingWidth === 'normal' ? '720px' : settings.readingWidth === 'wide' ? '880px' : '100%',
          margin: '0 auto',
        }}
      />
    </div>
  );
};
