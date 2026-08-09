import * as pdfjsLib from 'pdfjs-dist';
import { BookContent, ChapterContent, ContentBlock } from '../types/book';

interface ExtractedLine {
  text: string;
  y: number;
  x: number;
  height: number;
  pageNum: number;
}

export class PdfReflowExtractor {
  /**
   * Extract and clean text from PDF Blob into Kindle-like reflowable BookContent
   */
  static async extractReflowContent(
    blob: Blob,
    title: string,
    author: string,
    onProgress?: (percent: number) => void
  ): Promise<BookContent> {
    const arrayBuffer = await blob.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const numPages = pdf.numPages;

    const allLines: ExtractedLine[] = [];
    const headerFooterCounts = new Map<string, number>();

    // 1. Extract text lines from all pages
    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      if (onProgress) {
        onProgress(Math.round((pageNum / numPages) * 60));
      }

      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.0 });
      const pageHeight = viewport.height;
      const textContent = await page.getTextContent();

      // Group text items that share roughly the same Y coordinate into lines
      const lineMap = new Map<number, { text: string; x: number; height: number }[]>();

      for (const item of textContent.items as any[]) {
        if (!item.str || item.str.trim() === '') continue;

        // Y coordinate rounded to group text on the same line
        const y = Math.round(item.transform[5]);
        const x = item.transform[4];
        const height = item.height || Math.abs(item.transform[0]);

        // Snap Y to nearest 3 pixels
        const snappedY = Math.round(y / 3) * 3;

        if (!lineMap.has(snappedY)) {
          lineMap.set(snappedY, []);
        }
        lineMap.get(snappedY)!.push({ text: item.str, x, height });
      }

      // Sort lines top to bottom (PDF coordinates have Y=0 at bottom, so higher Y means top)
      const sortedYs = Array.from(lineMap.keys()).sort((a, b) => b - a);

      for (const y of sortedYs) {
        const itemsOnLine = lineMap.get(y)!.sort((a, b) => a.x - b.x);
        const lineText = itemsOnLine.map((i) => i.text).join(' ').trim();
        const minX = itemsOnLine[0].x;
        const maxHeight = Math.max(...itemsOnLine.map((i) => i.height));

        if (!lineText) continue;

        // Check if in header area (top 8% of page) or footer area (bottom 8% of page)
        const isHeaderArea = y > pageHeight * 0.90;
        const isFooterArea = y < pageHeight * 0.10;

        if (isHeaderArea || isFooterArea) {
          const normText = lineText.toLowerCase().replace(/\d+/g, '#').trim();
          headerFooterCounts.set(normText, (headerFooterCounts.get(normText) || 0) + 1);
        }

        allLines.push({
          text: lineText,
          y,
          x: minX,
          height: maxHeight,
          pageNum,
        });
      }
    }

    if (onProgress) onProgress(75);

    // 2. Filter out repeating headers, footers, and standalone page numbers
    const cleanLines: string[] = [];

    for (const line of allLines) {
      const trimmed = line.text.trim();

      // Skip standalone numbers (page numbers)
      if (/^\d{1,4}$/.test(trimmed)) continue;
      if (/^p[áa]g(?:ina)?\.?\s*\d+$/i.test(trimmed)) continue;

      // Skip frequent header/footer text (> 2 occurrences in header/footer area)
      const normText = trimmed.toLowerCase().replace(/\d+/g, '#').trim();
      if ((headerFooterCounts.get(normText) || 0) >= 3) {
        continue;
      }

      cleanLines.push(trimmed);
    }

    if (onProgress) onProgress(85);

    // 3. Reconstruct Paragraphs and detect Headings & Chapters
    const chapters: ChapterContent[] = [];
    let currentChapterTitle = 'Inicio';
    let currentBlocks: ContentBlock[] = [];
    let paragraphBuffer = '';
    let blockCount = 0;

    const flushParagraph = () => {
      if (paragraphBuffer.trim()) {
        blockCount++;
        currentBlocks.push({
          id: `p-${blockCount}`,
          type: 'paragraph',
          text: paragraphBuffer.trim(),
        });
        paragraphBuffer = '';
      }
    };

    const chapterRegex = /^(?:cap[íi]tulo\s+[0-9ivxlcdm]+|chapter\s+[0-9ivxlcdm]+|secci[óo]n\s+[0-9ivxlcdm]+|parte\s+[0-9ivxlcdm]+|libro\s+[0-9ivxlcdm]+|^[0-9ivxlcdm]+\.\s+[A-ZÁÉÍÓÚÑ])/i;

    for (let i = 0; i < cleanLines.length; i++) {
      const line = cleanLines[i];

      // Check if line is a chapter heading
      const isChapterHeading = chapterRegex.test(line) || (line.length < 50 && /^([A-ZÁÉÍÓÚÑ\s]{4,})$/.test(line) && line.split(' ').length <= 6);

      if (isChapterHeading) {
        flushParagraph();

        if (currentBlocks.length > 0) {
          chapters.push({
            id: `chapter-${chapters.length + 1}`,
            title: currentChapterTitle,
            blocks: currentBlocks,
          });
          currentBlocks = [];
        }

        currentChapterTitle = line;
        blockCount++;
        currentBlocks.push({
          id: `h-${blockCount}`,
          type: 'heading',
          level: 1,
          text: line,
        });
        continue;
      }

      // Check for subheadings (short bold/title line)
      const isSubheading = line.length < 60 && (line.startsWith('#') || line.endsWith(':') && line.length < 35);
      if (isSubheading) {
        flushParagraph();
        blockCount++;
        currentBlocks.push({
          id: `h-${blockCount}`,
          type: 'heading',
          level: 2,
          text: line.replace(/^#+\s*/, ''),
        });
        continue;
      }

      // Check for blockquote (starts with quote mark or «)
      if (/^[«"“]/.test(line) && line.length > 30) {
        flushParagraph();
        blockCount++;
        currentBlocks.push({
          id: `q-${blockCount}`,
          type: 'quote',
          text: line,
        });
        continue;
      }

      // Check for bullet list item
      if (/^[•\-–*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
        flushParagraph();
        blockCount++;
        currentBlocks.push({
          id: `list-${blockCount}`,
          type: 'list',
          items: [line.replace(/^[•\-–*]\s+|\d+\.\s+/, '')],
        });
        continue;
      }

      // Regular paragraph line merging logic:
      // Handle hyphenation at line break (e.g. "revolu-" + "ción" -> "revolución")
      if (paragraphBuffer.endsWith('-') || paragraphBuffer.endsWith('—')) {
        paragraphBuffer = paragraphBuffer.slice(0, -1) + line;
      } else {
        // If buffer exists, check if it ended with a sentence break
        const endsWithPeriod = /[.!?…:]$/.test(paragraphBuffer.trim());
        const startsWithCapital = /^[A-ZÁÉÍÓÚÑ]/.test(line);

        if (endsWithPeriod && startsWithCapital && paragraphBuffer.length > 80) {
          // New paragraph!
          flushParagraph();
          paragraphBuffer = line;
        } else {
          // Continuation of current paragraph
          paragraphBuffer += (paragraphBuffer ? ' ' : '') + line;
        }
      }
    }

    flushParagraph();

    if (currentBlocks.length > 0) {
      chapters.push({
        id: `chapter-${chapters.length + 1}`,
        title: currentChapterTitle,
        blocks: currentBlocks,
      });
    }

    const finalChapters = chapters.length > 0 ? chapters : [{
      id: 'chapter-1',
      title: title || 'Lectura',
      blocks: [{ id: 'p-1', type: 'paragraph' as const, text: 'No se pudo extraer texto del documento.' }],
    }];

    // Build TOC
    const toc = finalChapters.map((ch, idx) => ({
      id: ch.id,
      label: ch.title,
      chapterIndex: idx,
    }));

    let totalWords = 0;
    for (const ch of finalChapters) {
      for (const b of ch.blocks) {
        if (b.text) {
          totalWords += b.text.split(/\s+/).length;
        }
      }
    }

    if (onProgress) onProgress(100);

    return {
      id: `pdf-reflow-${Date.now()}`,
      title: title || 'Documento PDF',
      author: author || 'Autor desconocido',
      source: 'local',
      format: 'pdf',
      chapters: finalChapters,
      toc,
      totalWords,
      totalChapters: finalChapters.length,
    };
  }
}
