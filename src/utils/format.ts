export function formatRupiah(amount: number): string {
  return 'Rp' + Math.max(0, Math.round(amount)).toLocaleString('id-ID');
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function parsePageRange(rangeText: string, maxPages: number): number {
  if (!rangeText.trim()) return maxPages;
  const parts = rangeText.split(',').map((p) => p.trim()).filter(Boolean);
  const selected = new Set<number>();

  for (const part of parts) {
    if (part.includes('-')) {
      const [startRaw, endRaw] = part.split('-');
      const start = parseInt(startRaw, 10);
      const end = parseInt(endRaw, 10);
      if (!isNaN(start) && !isNaN(end) && end >= start) {
        const clampedStart = Math.max(1, start);
        const clampedEnd = Math.min(maxPages, end);
        for (let i = clampedStart; i <= clampedEnd; i++) {
          selected.add(i);
        }
      }
    } else {
      const page = parseInt(part, 10);
      if (!isNaN(page) && page >= 1 && page <= maxPages) {
        selected.add(page);
      }
    }
  }

  return selected.size > 0 ? selected.size : maxPages;
}
