import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ReaderSettings, TocItem, SearchResult } from '../../types/reader';
import { BookLocation } from '../../types/book';

interface TextReaderProps {
  blob: Blob;
  initialLocation?: string;
  settings: ReaderSettings;
  onLocationChange: (loc: BookLocation) => void;
  onTocLoaded: (items: TocItem[]) => void;
  onRegisterSearchHandler: (handler: (q: string) => Promise<SearchResult[]>) => void;
  onRegisterJumpHandler: (jump: (target: any) => void) => void;
  onRegisterPageNav: (prev: () => void, next: () => void) => void;
}

interface TextChapter {
  id: string;
  title: string;
  content: string[];
}

export const TextReader: React.FC<TextReaderProps> = ({
  blob,
  initialLocation,
  settings,
  onLocationChange,
  onTocLoaded,
  onRegisterSearchHandler,
  onRegisterJumpHandler,
  onRegisterPageNav,
}) => {
  const [text, setText] = useState<string>('');
  const [chapters, setChapters] = useState<TextChapter[]>([]);
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Read blob text
  useEffect(() => {
    let isMounted = true;
    blob.text().then((content) => {
      if (!isMounted) return;
      setText(content);

      // Parse chapters by regex patterns (# Header, Capítulo X, Chapter X, etc.)
      const lines = content.split(/\r?\n/);
      const parsedChapters: TextChapter[] = [];
      let currentTitle = 'Inicio';
      let currentLines: string[] = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        const isHeader =
          line.startsWith('# ') ||
          line.startsWith('## ') ||
          /^cap[ií]tulo\s+[0-9ivxlcdm]+/i.test(line) ||
          /^chapter\s+[0-9ivxlcdm]+/i.test(line);

        if (isHeader) {
          if (currentLines.length > 0) {
            parsedChapters.push({
              id: `chap-${parsedChapters.length}`,
              title: currentTitle,
              content: currentLines,
            });
            currentLines = [];
          }
          currentTitle = line.replace(/^#+\s*/, '');
        } else {
          currentLines.push(lines[i]);
        }
      }

      if (currentLines.length > 0) {
        parsedChapters.push({
          id: `chap-${parsedChapters.length}`,
          title: currentTitle,
          content: currentLines,
        });
      }

      const finalChapters = parsedChapters.length > 0 ? parsedChapters : [{ id: 'chap-0', title: 'Lectura', content: lines }];
      setChapters(finalChapters);

      // Notify TOC items
      const toc: TocItem[] = finalChapters.map((ch, idx) => ({
        id: ch.id,
        label: ch.title,
        page: idx + 1,
      }));
      onTocLoaded(toc);

      // Restore initial chapter index if any
      if (initialLocation) {
        const initialIdx = parseInt(initialLocation, 10);
        if (!isNaN(initialIdx) && initialIdx >= 0 && initialIdx < finalChapters.length) {
          setCurrentChapterIndex(initialIdx);
        }
      }
    });

    return () => {
      isMounted = false;
    };
  }, [blob]);

  // 2. Navigation handlers
  const prevChapter = () => {
    if (currentChapterIndex > 0) {
      setCurrentChapterIndex((prev) => prev - 1);
      containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const nextChapter = () => {
    if (currentChapterIndex < chapters.length - 1) {
      setCurrentChapterIndex((prev) => prev + 1);
      containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    onRegisterPageNav(prevChapter, nextChapter);
    onRegisterJumpHandler((target: any) => {
      if (typeof target === 'number') {
        // Percentage scrub
        const targetIdx = Math.min(
          chapters.length - 1,
          Math.floor((target / 100) * chapters.length)
        );
        setCurrentChapterIndex(targetIdx);
      } else if (target && typeof target.id === 'string') {
        const idx = chapters.findIndex((c) => c.id === target.id);
        if (idx !== -1) setCurrentChapterIndex(idx);
      }
    });

    onRegisterSearchHandler(async (q: string) => {
      const results: SearchResult[] = [];
      const queryLower = q.toLowerCase();
      chapters.forEach((chap, cIdx) => {
        chap.content.forEach((line) => {
          if (line.toLowerCase().includes(queryLower)) {
            results.push({
              page: cIdx + 1,
              snippet: `${chap.title}: "...${line.trim()}..."`,
            });
          }
        });
      });
      return results.slice(0, 30);
    });
  }, [chapters, currentChapterIndex]);

  // 3. Track location changes
  useEffect(() => {
    if (chapters.length === 0) return;
    const current = chapters[currentChapterIndex];
    const percentage = Math.round(((currentChapterIndex + 1) / chapters.length) * 100);

    onLocationChange({
      location: currentChapterIndex.toString(),
      chapterTitle: current?.title,
      chapterIndex: currentChapterIndex,
      totalPages: chapters.length,
      page: currentChapterIndex + 1,
      percentage,
    });
  }, [currentChapterIndex, chapters]);

  const currentChapter = chapters[currentChapterIndex];

  // Process paragraphs
  const paragraphs = useMemo(() => {
    if (!currentChapter) return [];
    const paras: string[] = [];
    let buffer = '';

    for (const line of currentChapter.content) {
      if (line.trim() === '') {
        if (buffer.trim()) {
          paras.push(buffer.trim());
          buffer = '';
        }
      } else {
        buffer += (buffer ? ' ' : '') + line.trim();
      }
    }
    if (buffer.trim()) paras.push(buffer.trim());
    return paras;
  }, [currentChapter]);

  if (!currentChapter) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <span>Cargando documento...</span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`reading-stream font-${settings.font} line-${settings.lineHeight} align-${settings.textAlign} margin-${settings.margins} width-${settings.readingWidth}`}
      style={{ fontSize: `${settings.fontSize}px` }}
    >
      <h2>{currentChapter.title}</h2>

      {paragraphs.map((p, idx) => (
        <p key={idx}>{p}</p>
      ))}

      {/* End of chapter indicator */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 48,
          paddingTop: 24,
          borderTop: '1px solid var(--reader-border)',
          fontSize: '0.9rem',
          opacity: 0.8,
        }}
      >
        <button
          onClick={prevChapter}
          disabled={currentChapterIndex === 0}
          style={{ opacity: currentChapterIndex === 0 ? 0.3 : 1 }}
        >
          ← Capítulo anterior
        </button>

        <span>
          {currentChapterIndex + 1} / {chapters.length}
        </span>

        <button
          onClick={nextChapter}
          disabled={currentChapterIndex >= chapters.length - 1}
          style={{ opacity: currentChapterIndex >= chapters.length - 1 ? 0.3 : 1 }}
        >
          Siguiente capítulo →
        </button>
      </div>
    </div>
  );
};
