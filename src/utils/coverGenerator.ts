// Curated elegant gradients & background palettes for automatic covers
const COVER_PALETTES = [
  { bg: 'linear-gradient(135deg, #2C3E50 0%, #000000 100%)', text: '#FFFFFF', accent: '#E74C3C' },
  { bg: 'linear-gradient(135deg, #1F1C2C 0%, #928DAB 100%)', text: '#FFFFFF', accent: '#A29BFE' },
  { bg: 'linear-gradient(135deg, #373B44 0%, #4286F4 100%)', text: '#FFFFFF', accent: '#74B9FF' },
  { bg: 'linear-gradient(135deg, #0F2027 0%, #203A43 50%, #2C5364 100%)', text: '#FFFFFF', accent: '#00CEC9' },
  { bg: 'linear-gradient(135deg, #4B1248 0%, #F0C27B 100%)', text: '#FFFFFF', accent: '#FDCB6E' },
  { bg: 'linear-gradient(135deg, #1E3C72 0%, #2A5298 100%)', text: '#FFFFFF', accent: '#81ECEC' },
  { bg: 'linear-gradient(135deg, #3A1C71 0%, #D76D77 50%, #FFAF7B 100%)', text: '#FFFFFF', accent: '#FAB1A0' },
  { bg: 'linear-gradient(135deg, #141E30 0%, #243B55 100%)', text: '#FFFFFF', accent: '#DFE6E9' },
  { bg: 'linear-gradient(135deg, #485563 0%, #29323c 100%)', text: '#FFFFFF', accent: '#55EFC4' },
  { bg: 'linear-gradient(135deg, #2B5876 0%, #4E4376 100%)', text: '#FFFFFF', accent: '#FFEAA7' },
];

export function getCoverPalette(seedStr: string) {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % COVER_PALETTES.length;
  return COVER_PALETTES[index];
}

/**
 * Clean up title from filename if title is not embedded in metadata
 */
export function cleanTitleFromFilename(filename: string): { title: string; author: string } {
  // Remove extension
  let base = filename.replace(/\.(epub|pdf|txt|md|fb2|mobi|cbz)$/i, '');
  // Clean underscores & dashes
  base = base.replace(/[_]+/g, ' ').trim();

  // Check if formatted like "Author - Title" or "Title - Author"
  if (base.includes(' - ')) {
    const parts = base.split(' - ');
    if (parts.length >= 2) {
      return {
        author: parts[0].trim(),
        title: parts.slice(1).join(' - ').trim(),
      };
    }
  }

  // Check if formatted like "Author, Title"
  if (base.includes(', ')) {
    const parts = base.split(', ');
    if (parts.length === 2) {
      return {
        author: parts[0].trim(),
        title: parts[1].trim(),
      };
    }
  }

  return {
    title: base,
    author: 'Autor desconocido',
  };
}
