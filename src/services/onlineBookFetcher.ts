import { BookContent, ChapterContent, ContentBlock } from '../types/book';
import { OnlineBookSummary } from '../types/onlineBook';

/**
 * Fetches book content from Internet Archive with CORS support and smart OCR cleaning.
 */
export class OnlineBookFetcher {
  /**
   * Fetch and normalize a book from Internet Archive into Kindle-like BookContent.
   */
  static async fetchAndNormalize(
    bookSummary: OnlineBookSummary,
    onProgress?: (stage: string, percent: number) => void
  ): Promise<BookContent> {
    const candidateIds = bookSummary.iaIds && bookSummary.iaIds.length > 0
      ? bookSummary.iaIds
      : (bookSummary.iaId ? [bookSummary.iaId] : []);

    if (candidateIds.length === 0) {
      throw new Error('Este libro no tiene un identificador de texto disponible.');
    }

    onProgress?.('Descargando contenido del libro...', 15);

    // Try up to 5 candidate IDs from Internet Archive
    const topCandidates = candidateIds.slice(0, 5);

    for (let i = 0; i < topCandidates.length; i++) {
      const iaId = topCandidates[i];
      onProgress?.(`Descargando versión digital (${i + 1}/${topCandidates.length})...`, 25 + i * 15);

      // Try formats for this candidate: _djvu.txt, _text.txt, .txt
      const urls = [
        `https://archive.org/download/${iaId}/${iaId}_djvu.txt`,
        `https://archive.org/download/${iaId}/${iaId}_text.txt`,
        `https://archive.org/download/${iaId}/${iaId}.txt`,
      ];

      for (const url of urls) {
        try {
          const text = await this.fetchWithTimeout(url, 25000);
          if (text && text.length > 1500) {
            onProgress?.('Normalizando texto y detectando capítulos...', 85);
            return this.parsePlainTextToBookContent(text, bookSummary);
          }
        } catch {
          // continue to next URL
        }
      }
    }

    throw new Error(
      'No se pudo descargar el texto completo de este libro en este momento. Por favor prueba con otra edición o libro.'
    );
  }

  /**
   * Safe fetch with timeout and CORS headers
   */
  private static async fetchWithTimeout(url: string, timeoutMs: number): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const resp = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'text/plain, */*' },
      });
      clearTimeout(timer);

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return await resp.text();
    } catch (err) {
      clearTimeout(timer);
      throw err;
    }
  }

  /**
   * Clean OCR text and parse into semantic BookContent with chapters
   */
  private static parsePlainTextToBookContent(
    rawText: string,
    summary: OnlineBookSummary
  ): BookContent {
    let text = rawText;

    // Remove boilerplate header/footer markers
    const startMarkers = ['*** START OF', '***START OF', 'START OF THIS PROJECT', 'Digitized by Google', 'Original from'];
    for (const marker of startMarkers) {
      const idx = text.indexOf(marker);
      if (idx > -1) {
        const lineEnd = text.indexOf('\n', idx);
        if (lineEnd > -1) text = text.substring(lineEnd + 1);
      }
    }

    const endMarkers = ['*** END OF', '***END OF', 'End of Project Gutenberg', 'End of the Project Gutenberg'];
    for (const marker of endMarkers) {
      const idx = text.indexOf(marker);
      if (idx > -1) {
        text = text.substring(0, idx);
      }
    }

    const lines = text.split(/\r?\n/);
    const chapters: ChapterContent[] = [];
    let currentChapterTitle = summary.title;
    let currentBlocks: ContentBlock[] = [];
    let paragraphBuffer = '';
    let blockCount = 0;

    const flushParagraph = () => {
      const trimmed = paragraphBuffer.trim();
      // Clean OCR artifact lines that are just numbers or garbage symbols
      if (trimmed && trimmed.length > 2 && !/^[0-9\s.,_\-–—]+$/.test(trimmed)) {
        blockCount++;
        currentBlocks.push({
          id: `p-${blockCount}`,
          type: 'paragraph',
          text: trimmed,
        });
      }
      paragraphBuffer = '';
    };

    // Regex for chapters (Spanish, English, Russian, French)
    const chapterRegex = /^(?:cap[íi]tulo\s+[0-9ivxlcdm]+|chapter\s+[0-9ivxlcdm]+|libro\s+[0-9ivxlcdm]+|book\s+[0-9ivxlcdm]+|parte\s+[0-9ivxlcdm]+|part\s+[0-9ivxlcdm]+|secci[óo]n\s+[0-9ivxlcdm]+|canto\s+[0-9ivxlcdm]+|act\s+[0-9ivxlcdm]+|^[0-9ivxlcdm]+\.\s+[A-ZÁÉÍÓÚÑ])/i;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();

      if (!line) {
        flushParagraph();
        continue;
      }

      // Skip standalone page numbers or OCR noise (e.g. "12", "[ 34 ]", "— 45 —")
      if (/^[\[(—\-]?\s*\d+\s*[\])—\-]?$/.test(line)) {
        continue;
      }

      // Check if line is a chapter heading
      const isHeading =
        chapterRegex.test(line) ||
        (line === line.toUpperCase() && line.length > 4 && line.length < 50 && !/[.,:;!?]/.test(line) && /[A-ZÁÉÍÓÚ]/.test(line));

      if (isHeading) {
        flushParagraph();
        // If current chapter has enough text, create a new chapter
        if (currentBlocks.length > 3) {
          chapters.push({
            id: `chap-${chapters.length + 1}`,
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

      // Accumulate paragraph (handle soft line breaks and hyphenation)
      if (paragraphBuffer.endsWith('-')) {
        paragraphBuffer = paragraphBuffer.slice(0, -1) + line;
      } else {
        paragraphBuffer += (paragraphBuffer ? ' ' : '') + line;
      }
    }

    flushParagraph();

    if (currentBlocks.length > 0) {
      chapters.push({
        id: `chap-${chapters.length + 1}`,
        title: currentChapterTitle,
        blocks: currentBlocks,
      });
    }

    const finalChapters = chapters.length > 0 ? chapters : [{
      id: 'chap-1',
      title: summary.title,
      blocks: [{ id: 'p-1', type: 'paragraph' as const, text: 'No se pudo extraer el contenido del libro.' }],
    }];

    const toc = finalChapters.map((ch, idx) => ({
      id: ch.id,
      label: ch.title,
      chapterIndex: idx,
    }));

    let totalWords = 0;
    for (const ch of finalChapters) {
      for (const b of ch.blocks) {
        if (b.text) totalWords += b.text.split(/\s+/).length;
      }
    }

    return {
      id: summary.id,
      title: summary.title,
      author: summary.author,
      source: 'online',
      format: 'txt',
      coverData: summary.coverUrl,
      chapters: finalChapters,
      toc,
      totalWords,
      totalChapters: finalChapters.length,
    };
  }
}
