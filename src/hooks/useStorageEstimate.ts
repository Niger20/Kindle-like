import { useState, useEffect, useCallback } from 'react';
import { formatFileSize } from '../utils/formatters';

export interface StorageStats {
  usedBytes: number;
  quotaBytes: number;
  usedFormatted: string;
  quotaFormatted: string;
  percentUsed: number;
  isSupported: boolean;
}

export function useStorageEstimate() {
  const [stats, setStats] = useState<StorageStats>({
    usedBytes: 0,
    quotaBytes: 0,
    usedFormatted: '0 B',
    quotaFormatted: '0 B',
    percentUsed: 0,
    isSupported: false,
  });

  const checkStorage = useCallback(async () => {
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const estimate = await navigator.storage.estimate();
        const used = estimate.usage || 0;
        const quota = estimate.quota || 1;
        const percent = Math.min(100, Math.round((used / quota) * 100));

        setStats({
          usedBytes: used,
          quotaBytes: quota,
          usedFormatted: formatFileSize(used),
          quotaFormatted: formatFileSize(quota),
          percentUsed: percent,
          isSupported: true,
        });
      } catch (err) {
        console.warn('Error estimating storage:', err);
      }
    }
  }, []);

  useEffect(() => {
    checkStorage();
  }, [checkStorage]);

  return { ...stats, refreshStorage: checkStorage };
}
