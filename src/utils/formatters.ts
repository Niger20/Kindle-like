/**
 * Format bytes to readable size (e.g. 1.2 MB, 450 KB)
 */
export function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Format timestamp to relative time or date string in Spanish
 */
export function formatRelativeDate(timestamp?: number): string {
  if (!timestamp) return 'Nunca';
  
  const now = Date.now();
  const diffMinutes = Math.floor((now - timestamp) / (1000 * 60));
  
  if (diffMinutes < 1) return 'Hace un momento';
  if (diffMinutes < 60) return `Hace ${diffMinutes} min`;
  
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `Hace ${diffHours} h`;
  
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Ayer';
  if (diffDays < 7) return `Hace ${diffDays} días`;
  
  const date = new Date(timestamp);
  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
  });
}

/**
 * Format percentage (e.g. 42%)
 */
export function formatPercentage(progress: number): string {
  return `${Math.min(100, Math.max(0, Math.round(progress)))}%`;
}

/**
 * Estimate reading time remaining in minutes based on words and average WPM (200)
 */
export function estimateReadingTimeMinutes(wordCount: number, currentPercentage = 0): number {
  const wordsRemaining = wordCount * (1 - currentPercentage / 100);
  return Math.ceil(wordsRemaining / 200);
}
