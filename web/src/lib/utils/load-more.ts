export type LoadMoreState<T> = {
  visibleItems: T[];
  totalCount: number;
  remainingCount: number;
  nextStepCount: number;
  hasMore: boolean;
};

/**
 * Compute sliced items and remaining counts for incremental "Load More" lists.
 */
export function getLoadMoreState<T>(
  items: readonly T[],
  visibleCount: number,
  step: number
): LoadMoreState<T> {
  const totalCount = items.length;
  const safeVisibleCount = Math.max(0, Math.floor(visibleCount));
  const safeStep = Math.max(1, Math.floor(step));
  const clampedVisibleCount = Math.min(safeVisibleCount, totalCount);
  const visibleItems = items.slice(0, clampedVisibleCount);
  const remainingCount = Math.max(0, totalCount - clampedVisibleCount);
  const nextStepCount = Math.min(safeStep, remainingCount);

  return {
    visibleItems,
    totalCount,
    remainingCount,
    nextStepCount,
    hasMore: remainingCount > 0,
  };
}

/**
 * Compute the next visible item count after clicking "Load More".
 */
export function getNextVisibleCount(
  currentCount: number,
  step: number,
  totalCount: number
): number {
  const safeCurrent = Math.max(0, Math.floor(currentCount));
  const safeStep = Math.max(1, Math.floor(step));
  const safeTotal = Math.max(0, Math.floor(totalCount));

  return Math.min(safeCurrent + safeStep, safeTotal);
}
