import JSZip from 'jszip';
import { BookContent, ChapterContent, ContentBlock } from '../types/book';

export class EpubReflowExtractor {
  /**
   * Extract EPUB zip archive into consolidated, flowing semantic BookContent
   */
  static async extractReflowContent(
    blob: Blob,
    title: string,
    author: string,
    onProgress?: (percent: number) => void
  ): Promise<BookContent> {
    const zip = await JSZip.loadAsync(blob);

    // 1. Locate root OPF
    const containerXml = await zip.file('META-INF/container.xml')?.async('text');
    if (!containerXml) {
      throw new Error('Archivo EPUB no válido (falta container.xml)');
    }

    const parser = new DOMParser();
    const containerDoc = parser.parseFromString(containerXml, 'application/xml');
    const rootfile = containerDoc.querySelector('rootfile');
    const opfPath = rootfile?.getAttribute('full-path');

    if (!opfPath) {
      throw new Error('No se pudo encontrar el manifiesto OPF');
    }

    const opfDir = opfPath.includes('/') ? opfPath.substring(0, opfPath.lastIndexOf('/') + 1) : '';
    const opfContent = await zip.file(opfPath)?.async('text');
    if (!opfContent) {
      throw new Error('No se pudo leer el contenido OPF');
    }

    const opfDoc = parser.parseFromString(opfContent, 'application/xml');

    // Extract title / author if not provided
    let bookTitle = title;
    let bookAuthor = author;

    const titleEl = opfDoc.querySelector('title') || opfDoc.querySelector('dc\\:title');
    if (titleEl?.textContent && (!bookTitle || bookTitle === 'Libro desconocido')) {
      bookTitle = titleEl.textContent.trim();
    }

    const authorEl = opfDoc.querySelector('creator') || opfDoc.querySelector('dc\\:creator');
    if (authorEl?.textContent && (!bookAuthor || bookAuthor === 'Autor desconocido')) {
      bookAuthor = authorEl.textContent.trim();
    }

    // 2. Read manifest items
    const manifestItems = new Map<string, { href: string; mediaType: string }>();
    opfDoc.querySelectorAll('manifest > item').forEach((item) => {
      const id = item.getAttribute('id');
      const href = item.getAttribute('href');
      const mediaType = item.getAttribute('media-type') || '';
      if (id && href) {
        manifestItems.set(id, { href: opfDir + href, mediaType });
      }
    });

    // 3. Read spine item references in order
    const spineItemRefs: string[] = [];
    opfDoc.querySelectorAll('spine > itemref').forEach((itemref) => {
      const idref = itemref.getAttribute('idref');
      if (idref && manifestItems.has(idref)) {
        spineItemRefs.push(manifestItems.get(idref)!.href);
      }
    });

    const chapters: ChapterContent[] = [];
    let currentChapterTitle = bookTitle || 'Inicio';
    let currentBlocks: ContentBlock[] = [];
    let blockCounter = 0;
    const totalSpines = Math.max(1, spineItemRefs.length);

    const chapterPattern = /^(?:cap[íi]tulo\s+[0-9ivxlcdm]+|chapter\s+[0-9ivxlcdm]+|secci[óo]n\s+[0-9ivxlcdm]+|libro\s+[0-9ivxlcdm]+|parte\s+[0-9ivxlcdm]+|^[0-9ivxlcdm]+\.\s+[A-ZÁÉÍÓÚÑ])/i;

    const flushChapter = (newTitle?: string) => {
      if (currentBlocks.length > 0) {
        chapters.push({
          id: `chap-${chapters.length + 1}`,
          title: currentChapterTitle,
          blocks: currentBlocks,
        });
        currentBlocks = [];
      }
      if (newTitle) {
        currentChapterTitle = newTitle;
      }
    };

    // 4. Parse all spine documents and consolidate into logical chapters
    for (let i = 0; i < spineItemRefs.length; i++) {
      if (onProgress) {
        onProgress(Math.round(((i + 1) / totalSpines) * 90));
      }

      const filePath = spineItemRefs[i];
      const decodedPath = decodeURIComponent(filePath);
      const spineFile = zip.file(decodedPath) || zip.file(filePath);

      if (!spineFile) continue;

      const htmlContent = await spineFile.async('text');
      const doc = parser.parseFromString(htmlContent, 'text/html');

      // Extract semantic nodes
      const elements = doc.querySelectorAll('h1, h2, h3, h4, p, blockquote, ul, ol, img');

      elements.forEach((el) => {
        const tagName = el.tagName.toLowerCase();
        const text = el.textContent?.trim() || '';

        if (tagName.startsWith('h')) {
          if (!text) return;
          const level = (parseInt(tagName[1], 10) as 1 | 2 | 3 | 4) || 1;

          // If it's an H1 or H2 or matches chapter pattern, start a new logical chapter
          if ((level === 1 || level === 2 || chapterPattern.test(text)) && currentBlocks.length > 5) {
            flushChapter(text);
          }

          blockCounter++;
          currentBlocks.push({
            id: `h-${blockCounter}`,
            type: 'heading',
            level: Math.min(4, Math.max(1, level)) as any,
            text,
          });
        } else if (tagName === 'blockquote') {
          if (!text) return;
          blockCounter++;
          currentBlocks.push({
            id: `q-${blockCounter}`,
            type: 'quote',
            text,
          });
        } else if (tagName === 'ul' || tagName === 'ol') {
          const items: string[] = [];
          el.querySelectorAll('li').forEach((li) => {
            const liText = li.textContent?.trim();
            if (liText) items.push(liText);
          });
          if (items.length > 0) {
            blockCounter++;
            currentBlocks.push({
              id: `list-${blockCounter}`,
              type: 'list',
              items,
            });
          }
        } else if (tagName === 'img') {
          const src = el.getAttribute('src');
          if (src) {
            blockCounter++;
            currentBlocks.push({
              id: `img-${blockCounter}`,
              type: 'image',
              src,
              alt: el.getAttribute('alt') || undefined,
            });
          }
        } else if (tagName === 'p') {
          if (!text) return;
          blockCounter++;
          currentBlocks.push({
            id: `p-${blockCounter}`,
            type: 'paragraph',
            text,
          });
        }
      });
    }

    // Flush remaining blocks
    flushChapter();

    const finalChapters = chapters.length > 0 ? chapters : [{
      id: 'chap-1',
      title: bookTitle,
      blocks: [{ id: 'p-1', type: 'paragraph' as const, text: 'Contenido procesado.' }],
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

    if (onProgress) onProgress(100);

    return {
      id: `epub-reflow-${Date.now()}`,
      title: bookTitle,
      author: bookAuthor,
      source: 'local',
      format: 'epub',
      chapters: finalChapters,
      toc,
      totalWords,
      totalChapters: finalChapters.length,
    };
  }
}
