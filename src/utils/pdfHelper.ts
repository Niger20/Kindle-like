import * as pdfjsLib from 'pdfjs-dist';

// Set up pdf.js worker URL for Vite / browser
// Using cloudflare CDN / local worker fallback
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
}

export interface PdfMetadata {
  title?: string;
  author?: string;
  totalPages: number;
  coverData?: string;
}

/**
 * Extract title, author, total pages, and a high quality 1st page thumbnail from a PDF Blob
 */
export async function extractPdfInfo(file: Blob): Promise<PdfMetadata> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;
  
  const totalPages = pdfDoc.numPages;
  let title = '';
  let author = '';

  try {
    const meta = await pdfDoc.getMetadata();
    const info = meta.info as Record<string, any> | undefined;
    if (info) {
      if (info.Title && typeof info.Title === 'string' && info.Title.trim()) {
        title = info.Title.trim();
      }
      if (info.Author && typeof info.Author === 'string' && info.Author.trim()) {
        author = info.Author.trim();
      }
    }
  } catch (e) {
    console.warn('Could not extract PDF metadata', e);
  }

  // Generate thumbnail from first page
  let coverData: string | undefined;
  try {
    const page1 = await pdfDoc.getPage(1);
    const viewport = page1.getViewport({ scale: 0.5 }); // thumbnail scale
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    if (ctx) {
      await page1.render({
        canvasContext: ctx,
        viewport: viewport,
      }).promise;
      coverData = canvas.toDataURL('image/jpeg', 0.85);
    }
  } catch (e) {
    console.warn('Could not generate PDF thumbnail', e);
  }

  return {
    title: title || undefined,
    author: author || undefined,
    totalPages,
    coverData,
  };
}

export { pdfjsLib };
