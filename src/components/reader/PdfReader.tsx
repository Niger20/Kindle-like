import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { ReaderSettings, TocItem, SearchResult } from '../../types/reader';
import { BookLocation } from '../../types/book';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface PdfReaderProps {
  blob: Blob;
  initialPage?: number;
  settings: ReaderSettings;
  onLocationChange: (loc: BookLocation) => void;
  onTocLoaded: (items: TocItem[]) => void;
  onRegisterSearchHandler: (handler: (q: string) => Promise<SearchResult[]>) => void;
  onRegisterJumpHandler: (jump: (target: any) => void) => void;
  onRegisterPageNav: (prev: () => void, next: () => void) => void;
}

export const PdfReader: React.FC<PdfReaderProps> = ({
  blob,
  initialPage = 1,
  settings,
  onLocationChange,
  onTocLoaded,
  onRegisterSearchHandler,
  onRegisterJumpHandler,
  onRegisterPageNav,
}) => {
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const renderTaskRef = useRef<any>(null);

  // 1. Load PDF Document from Blob
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    blob.arrayBuffer().then((buffer) => {
      pdfjsLib.getDocument({ data: buffer }).promise.then((doc) => {
        if (!isMounted) return;
        setPdfDoc(doc);
        setTotalPages(doc.numPages);
        setIsLoading(false);

        // Load TOC Outline
        doc.getOutline().then((outline) => {
          if (outline && outline.length > 0) {
            const tocItems: TocItem[] = outline.map((item, idx) => ({
              id: `pdf-toc-${idx}`,
              label: item.title,
            }));
            onTocLoaded(tocItems);
          }
        }).catch(() => {/* no outline */});
      }).catch((err) => {
        console.error('Error loading PDF document:', err);
        setIsLoading(false);
      });
    });

    return () => {
      isMounted = false;
    };
  }, [blob]);

  // 2. Render Page on Canvas
  const renderPage = useCallback(
    async (pageNum: number) => {
      if (!pdfDoc || !canvasRef.current) return;

      try {
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
        }

        const page = await pdfDoc.getPage(pageNum);
        const containerWidth = containerRef.current?.clientWidth || window.innerWidth;
        const unscaledViewport = page.getViewport({ scale: 1 });

        // Calculate scale to fit width if fitToWidth is on
        let fitScale = (containerWidth - 32) / unscaledViewport.width;
        if (fitScale > 2.0) fitScale = 1.8;
        if (fitScale < 0.6) fitScale = 0.6;

        const effectiveScale = (settings.pdfFitToWidth ? fitScale : 1.0) * scale;
        const viewport = page.getViewport({ scale: effectiveScale });

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const pixelRatio = window.devicePixelRatio || 1;
        canvas.width = viewport.width * pixelRatio;
        canvas.height = viewport.height * pixelRatio;
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;

        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        const renderContext = {
          canvasContext: ctx,
          viewport: viewport,
        };

        const renderTask = page.render(renderContext);
        renderTaskRef.current = renderTask;
        await renderTask.promise;
      } catch (err: any) {
        if (err.name !== 'RenderingCancelledException') {
          console.error('PDF page render error:', err);
        }
      }
    },
    [pdfDoc, scale, settings.pdfFitToWidth]
  );

  useEffect(() => {
    if (pdfDoc && currentPage >= 1 && currentPage <= totalPages) {
      renderPage(currentPage);
    }
  }, [pdfDoc, currentPage, renderPage, totalPages]);

  // 3. Navigation
  const prevPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  }, []);

  const nextPage = useCallback(() => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  }, [totalPages]);

  const zoomIn = () => setScale((s) => Math.min(3.0, s + 0.2));
  const zoomOut = () => setScale((s) => Math.max(0.5, s - 0.2));
  const resetZoom = () => setScale(1.0);

  // 4. Register handlers with parent
  useEffect(() => {
    onRegisterPageNav(prevPage, nextPage);

    onRegisterJumpHandler((target: any) => {
      if (typeof target === 'number') {
        // target is percentage or page
        if (target <= 100 && target >= 0) {
          const targetPage = Math.max(1, Math.min(totalPages, Math.round((target / 100) * totalPages)));
          setCurrentPage(targetPage);
        } else {
          setCurrentPage(Math.max(1, Math.min(totalPages, target)));
        }
      } else if (target && target.page) {
        setCurrentPage(Math.max(1, Math.min(totalPages, target.page)));
      }
    });

    onRegisterSearchHandler(async (q: string) => {
      if (!pdfDoc) return [];
      const results: SearchResult[] = [];
      const queryLower = q.toLowerCase();

      for (let p = 1; p <= Math.min(totalPages, 50); p++) {
        const page = await pdfDoc.getPage(p);
        const textContent = await page.getTextContent();
        const fullText = textContent.items.map((i: any) => i.str).join(' ');

        if (fullText.toLowerCase().includes(queryLower)) {
          const matchIdx = fullText.toLowerCase().indexOf(queryLower);
          const start = Math.max(0, matchIdx - 30);
          const end = Math.min(fullText.length, matchIdx + 60);
          results.push({
            page: p,
            snippet: `Pág. ${p}: "...${fullText.substring(start, end).trim()}..."`,
          });
        }
      }
      return results;
    });
  }, [pdfDoc, totalPages, prevPage, nextPage]);

  // 5. Notify location changes
  useEffect(() => {
    if (totalPages > 0) {
      const percentage = Math.round((currentPage / totalPages) * 100);
      onLocationChange({
        page: currentPage,
        totalPages: totalPages,
        percentage,
        location: currentPage.toString(),
      });
    }
  }, [currentPage, totalPages]);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <span>Cargando PDF...</span>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="pdf-viewer-container">
      <div className="pdf-page-canvas-wrapper">
        <canvas ref={canvasRef} className="pdf-page-canvas" />
      </div>

      {/* Quick Floating Zoom Controls */}
      <div className="pdf-zoom-bar">
        <button className="reader-icon-btn" onClick={zoomIn} title="Aumentar zoom" aria-label="Aumentar zoom">
          <ZoomIn size={18} />
        </button>
        <button className="reader-icon-btn" onClick={zoomOut} title="Reducir zoom" aria-label="Reducir zoom">
          <ZoomOut size={18} />
        </button>
        <button className="reader-icon-btn" onClick={resetZoom} title="Restablecer tamaño" aria-label="Restablecer tamaño">
          <Maximize2 size={18} />
        </button>
      </div>
    </div>
  );
};
