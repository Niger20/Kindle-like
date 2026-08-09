import JSZip from 'jszip';

export interface EpubMetadata {
  title?: string;
  author?: string;
  description?: string;
  language?: string;
  coverData?: string;
}

/**
 * Fast metadata and cover extractor directly from EPUB zip structure
 */
export async function extractEpubMetadata(file: Blob): Promise<EpubMetadata> {
  const result: EpubMetadata = {};

  try {
    const zip = await JSZip.loadAsync(file);
    
    // 1. Read META-INF/container.xml to find the root OPF file path
    const containerXml = await zip.file('META-INF/container.xml')?.async('text');
    if (!containerXml) return result;

    const parser = new DOMParser();
    const containerDoc = parser.parseFromString(containerXml, 'application/xml');
    const rootfileEl = containerDoc.querySelector('rootfile');
    const opfPath = rootfileEl?.getAttribute('full-path');

    if (!opfPath) return result;

    // Get OPF directory path to resolve relative image paths
    const opfDir = opfPath.includes('/') ? opfPath.substring(0, opfPath.lastIndexOf('/') + 1) : '';

    // 2. Read OPF file
    const opfContent = await zip.file(opfPath)?.async('text');
    if (!opfContent) return result;

    const opfDoc = parser.parseFromString(opfContent, 'application/xml');

    // Extract Title
    const titleEl = opfDoc.querySelector('title') || opfDoc.querySelector('dc\\:title');
    if (titleEl?.textContent) {
      result.title = titleEl.textContent.trim();
    }

    // Extract Author / Creator
    const creatorEl = opfDoc.querySelector('creator') || opfDoc.querySelector('dc\\:creator');
    if (creatorEl?.textContent) {
      result.author = creatorEl.textContent.trim();
    }

    // Extract Description
    const descEl = opfDoc.querySelector('description') || opfDoc.querySelector('dc\\:description');
    if (descEl?.textContent) {
      result.description = descEl.textContent.trim();
    }

    // Extract Language
    const langEl = opfDoc.querySelector('language') || opfDoc.querySelector('dc\\:language');
    if (langEl?.textContent) {
      result.language = langEl.textContent.trim();
    }

    // 3. Find Cover Image
    let coverHref: string | null = null;

    // A. Check for properties="cover-image"
    const coverItem = opfDoc.querySelector('item[properties~="cover-image"]');
    if (coverItem) {
      coverHref = coverItem.getAttribute('href');
    }

    // B. Check for <meta name="cover" content="cover-item-id"/>
    if (!coverHref) {
      const metaCover = opfDoc.querySelector('meta[name="cover"]');
      const coverId = metaCover?.getAttribute('content');
      if (coverId) {
        const item = opfDoc.querySelector(`item[id="${coverId}"]`);
        if (item) {
          coverHref = item.getAttribute('href');
        }
      }
    }

    // C. Check items with id or href matching "cover"
    if (!coverHref) {
      const anyCoverItem = opfDoc.querySelector('item[id*="cover" i][media-type^="image/"]');
      if (anyCoverItem) {
        coverHref = anyCoverItem.getAttribute('href');
      }
    }

    // If cover href found, extract base64 data URL
    if (coverHref) {
      // Decode URI components in href
      const decodedCoverHref = decodeURIComponent(coverHref);
      const fullCoverPath = opfDir + decodedCoverHref;
      const coverFile = zip.file(fullCoverPath) || zip.file(decodedCoverHref);

      if (coverFile) {
        const base64Data = await coverFile.async('base64');
        let mime = 'image/jpeg';
        if (fullCoverPath.endsWith('.png')) mime = 'image/png';
        if (fullCoverPath.endsWith('.webp')) mime = 'image/webp';
        if (fullCoverPath.endsWith('.gif')) mime = 'image/gif';
        result.coverData = `data:${mime};base64,${base64Data}`;
      }
    }
  } catch (e) {
    console.warn('Error extracting EPUB metadata:', e);
  }

  return result;
}
