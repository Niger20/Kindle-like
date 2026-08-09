/**
 * Generate a stable SHA-256 hash from a File or ArrayBuffer.
 * Falls back to a deterministic hash if SubtleCrypto is not available.
 */
export async function calculateFileHash(file: File | Blob): Promise<string> {
  try {
    const arrayBuffer = await file.slice(0, 512 * 1024).arrayBuffer(); // first 512KB for fast hash + size
    if (window.crypto && window.crypto.subtle) {
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      return `${hashHex.substring(0, 16)}-${file.size}`;
    }
  } catch (e) {
    console.warn('SubtleCrypto error, using fallback hash', e);
  }

  // Fast fallback hash
  const name = (file as File).name || 'file';
  let hash = 0;
  const str = `${name}-${file.size}-${file.type}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `luma-${Math.abs(hash).toString(16)}-${file.size}`;
}
