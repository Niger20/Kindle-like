import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import { BookContent, BookLocation } from '../../types/book';
import { ReaderSettings, SearchResult, TocItem } from '../../types/reader';

interface ReflowReaderProps {
  content: BookContent;
  initialChapterIndex?: number;
  initialBlockId?: string;
  settings: ReaderSettings;
  onLocationChange: (loc: BookLocation) => void;
  onTocLoaded: (items: TocItem[]) => void;
  onRegisterSearchHandler: (handler: (q: string) => Promise<SearchResult[]>) => void;
  onRegisterJumpHandler: (jump: (target: any) => void) => void;
  onRegisterPageNav: (prev: () => void, next: () => void) => void;
  onToggleControls?: () => void;
}

export const ReflowReader: React.FC<ReflowReaderProps> = ({
  content,
  initialChapterIndex = 0,
  initialBlockId,
  settings,
  onLocationChange,
  onTocLoaded,
  onRegisterSearchHandler,
  onRegisterJumpHandler,
  onRegisterPageNav,
  onToggleControls,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isRestoringRef = useRef(false);
  const lastReportedRef = useRef({ chapterIdx: -1, blockId: '', pct: -1 });
  const scrollThrottleRef = useRef<number | null>(null);

  // Track touch / click to distinguish taps from text selection
  const clickStartRef = useRef<{ time: number; x: number; y: number } | null>(null);

  // 1. Load TOC into parent
  const tocItems = useMemo(() => {
    return content.toc.map((t) => ({
      id: t.id,
      label: t.label,
      page: t.chapterIndex + 1,
    }));
  }, [content]);

  useEffect(() => {
    onTocLoaded(tocItems);
  }, [tocItems]); // eslint-disable-line react-hooks/exhaustive-deps

  // 2. Scroll by a viewport-sized "page" amount (Kindle page turn ~88% of screen)
  const scrollByPage = useCallback((direction: 1 | -1) => {
    if (!containerRef.current) return;
    const viewportH = containerRef.current.clientHeight;
    const scrollAmount = Math.round(viewportH * 0.88);
    containerRef.current.scrollBy({
      top: direction * scrollAmount,
      behavior: 'smooth',
    });
  }, []);

  const prevPage = useCallback(() => scrollByPage(-1), [scrollByPage]);
  const nextPage = useCallback(() => scrollByPage(1), [scrollByPage]);

  // 3. Jump handler for TOC, search, percentage scrubbing
  const jumpTo = useCallback((target: any) => {
    if (!containerRef.current) return;
    isRestoringRef.current = true;

    if (typeof target === 'number') {
      // Percentage scrub
      const totalScrollable = containerRef.current.scrollHeight - containerRef.current.clientHeight;
      const targetTop = (target / 100) * totalScrollable;
      containerRef.current.scrollTo({ top: targetTop, behavior: 'smooth' });
    } else if (typeof target === 'string') {
      // Jump to element by ID
      const el = document.getElementById(target);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else if (target && typeof target.page === 'number') {
      // TOC item with page = chapterIndex + 1
      const chapIdx = target.page - 1;
      const chapter = content.chapters[chapIdx];
      if (chapter) {
        const el = document.getElementById(chapter.id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }

    setTimeout(() => { isRestoringRef.current = false; }, 600);
  }, [content.chapters]);

  // 4. Register navigation callbacks
  useEffect(() => {
    onRegisterPageNav(prevPage, nextPage);
  }, [prevPage, nextPage]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    onRegisterJumpHandler(jumpTo);
  }, [jumpTo]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const searchHandler = async (q: string): Promise<SearchResult[]> => {
      const results: SearchResult[] = [];
      const qLower = q.toLowerCase();
      content.chapters.forEach((chap, cIdx) => {
        chap.blocks.forEach((b) => {
          if (b.text && b.text.toLowerCase().includes(qLower)) {
            const idx = b.text.toLowerCase().indexOf(qLower);
            const start = Math.max(0, idx - 25);
            const end = Math.min(b.text.length, idx + 50);
            results.push({
              page: cIdx + 1,
              snippet: `${chap.title}: "...${b.text.substring(start, end).trim()}..."`,
              cfi: b.id,
            });
          }
        });
      });
      return results.slice(0, 30);
    };
    onRegisterSearchHandler(searchHandler);
  }, [content]); // eslint-disable-line react-hooks/exhaustive-deps

  // 5. Throttled scroll tracking
  const handleScroll = useCallback(() => {
    if (isRestoringRef.current) return;
    if (scrollThrottleRef.current) return;

    scrollThrottleRef.current = window.setTimeout(() => {
      scrollThrottleRef.current = null;
      if (!containerRef.current) return;

      const container = containerRef.current;
      const scrollTop = container.scrollTop;
      const scrollHeight = container.scrollHeight - container.clientHeight;

      const pct = scrollHeight > 0
        ? Math.min(100, Math.max(0, Math.round((scrollTop / scrollHeight) * 100)))
        : 0;

      // Detect which chapter is topmost visible
      let activeChapterIdx = 0;
      const chapterSections = container.querySelectorAll<HTMLElement>('[data-chapter-idx]');
      for (let i = 0; i < chapterSections.length; i++) {
        const sec = chapterSections[i];
        const rect = sec.getBoundingClientRect();
        if (rect.bottom >= 100) {
          activeChapterIdx = parseInt(sec.getAttribute('data-chapter-idx') || '0', 10);
          break;
        }
      }

      // Find topmost visible block
      let visibleBlockId = '';
      const blockEls = container.querySelectorAll<HTMLElement>('[data-block-id]');
      for (let i = 0; i < blockEls.length; i++) {
        const el = blockEls[i];
        const rect = el.getBoundingClientRect();
        if (rect.top >= 50 && rect.top <= window.innerHeight * 0.5) {
          visibleBlockId = el.getAttribute('data-block-id') || '';
          break;
        }
      }

      const last = lastReportedRef.current;
      if (last.chapterIdx === activeChapterIdx && last.pct === pct && last.blockId === visibleBlockId) {
        return;
      }
      lastReportedRef.current = { chapterIdx: activeChapterIdx, blockId: visibleBlockId, pct };

      const activeChapter = content.chapters[activeChapterIdx] || content.chapters[0];

      onLocationChange({
        chapterIndex: activeChapterIdx,
        chapterId: activeChapter?.id,
        chapterTitle: activeChapter?.title,
        blockId: visibleBlockId || undefined,
        totalPages: content.chapters.length,
        page: activeChapterIdx + 1,
        percentage: pct,
        location: visibleBlockId || activeChapter?.id,
      });
    }, 200);
  }, [content, onLocationChange]);

  useEffect(() => {
    return () => {
      if (scrollThrottleRef.current) window.clearTimeout(scrollThrottleRef.current);
    };
  }, []);

  // 6. Handle Tap on Screen to Toggle Controls (mobile-first)
  const handlePointerDown = (e: React.PointerEvent) => {
    clickStartRef.current = {
      time: Date.now(),
      x: e.clientX,
      y: e.clientY,
    };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!clickStartRef.current) return;
    const elapsed = Date.now() - clickStartRef.current.time;
    const diffX = Math.abs(e.clientX - clickStartRef.current.x);
    const diffY = Math.abs(e.clientY - clickStartRef.current.y);

    // If it was a quick tap without drag (< 300ms, < 10px move) and no text selected
    if (elapsed < 350 && diffX < 10 && diffY < 10) {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.toString().length === 0) {
        onToggleControls?.();
      }
    }
    clickStartRef.current = null;
  };

  // 7. Restore position on initial mount
  useEffect(() => {
    if (!containerRef.current) return;
    isRestoringRef.current = true;

    const timer = setTimeout(() => {
      if (initialBlockId) {
        const el = document.getElementById(initialBlockId);
        if (el) {
          el.scrollIntoView({ block: 'start' });
          setTimeout(() => { isRestoringRef.current = false; }, 300);
          return;
        }
      }
      if (initialChapterIndex > 0) {
        const chapter = content.chapters[initialChapterIndex];
        if (chapter) {
          const el = document.getElementById(chapter.id);
          if (el) {
            el.scrollIntoView({ block: 'start' });
          }
        }
      }
      setTimeout(() => { isRestoringRef.current = false; }, 300);
    }, 100);

    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={`reading-stream font-${settings.font} line-${settings.lineHeight} align-${settings.textAlign} margin-${settings.margins} width-${settings.readingWidth}`}
      style={{ fontSize: `${settings.fontSize}px` }}
    >
      {/* Seamless Flow of All Chapters */}
      {content.chapters.map((chapter, chapIdx) => (
        <section
          key={chapter.id}
          id={chapter.id}
          data-chapter-idx={chapIdx}
          style={{
            marginBottom: 48,
            paddingBottom: 24,
            borderBottom: chapIdx < content.chapters.length - 1 ? '1px dashed var(--reader-border)' : 'none',
          }}
        >
          {/* Chapter Title */}
          <h2
            style={{
              textAlign: 'center',
              marginTop: chapIdx === 0 ? '0.5em' : '2.2em',
              marginBottom: '1.2em',
              fontFamily: 'inherit',
              fontWeight: 700,
              color: 'var(--reader-text)',
            }}
          >
            {chapter.title}
          </h2>

          {/* Chapter Blocks */}
          {chapter.blocks.map((block) => (
            <React.Fragment key={block.id}>
              {block.type === 'heading' && (
                <h3
                  id={block.id}
                  data-block-id={block.id}
                  style={{
                    fontSize: block.level === 1 ? '1.35em' : '1.18em',
                    marginTop: '1.4em',
                    marginBottom: '0.6em',
                    fontWeight: 700,
                  }}
                >
                  {block.text}
                </h3>
              )}

              {block.type === 'paragraph' && (
                <p id={block.id} data-block-id={block.id}>
                  {block.text}
                </p>
              )}

              {block.type === 'quote' && (
                <blockquote
                  id={block.id}
                  data-block-id={block.id}
                  style={{
                    borderLeft: '3px solid var(--color-accent)',
                    paddingLeft: '16px',
                    margin: '1.2em 0',
                    fontStyle: 'italic',
                    opacity: 0.9,
                  }}
                >
                  {block.text}
                </blockquote>
              )}

              {block.type === 'list' && block.items && (
                <ul
                  id={block.id}
                  data-block-id={block.id}
                  style={{
                    paddingLeft: '24px',
                    marginBottom: '1.2em',
                  }}
                >
                  {block.items.map((item, idx) => (
                    <li key={idx} style={{ marginBottom: '0.4em' }}>
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              {block.type === 'image' && block.src && (
                <div
                  id={block.id}
                  data-block-id={block.id}
                  style={{ textAlign: 'center', margin: '1.5em 0' }}
                >
                  <img
                    src={block.src}
                    alt={block.alt || 'Ilustración del libro'}
                    style={{
                      maxWidth: '100%',
                      height: 'auto',
                      borderRadius: 'var(--radius-sm)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  />
                  {block.caption && (
                    <div style={{ fontSize: '0.8em', opacity: 0.75, marginTop: '4px' }}>
                      {block.caption}
                    </div>
                  )}
                </div>
              )}
            </React.Fragment>
          ))}
        </section>
      ))}

      {/* End of Book */}
      <div
        style={{
          textAlign: 'center',
          padding: '40px 20px 60px 20px',
          color: 'var(--reader-secondary)',
          fontSize: '0.9rem',
        }}
      >
        <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>❦</div>
        <p style={{ fontWeight: 600 }}>Fin del libro</p>
        <p style={{ fontSize: '0.8rem', opacity: 0.8, marginTop: 4 }}>
          {content.title} — {content.author}
        </p>
      </div>
    </div>
  );
};
