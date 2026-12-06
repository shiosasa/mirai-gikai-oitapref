import { describe, expect, it } from "vitest";
import { getLoadMoreState, getNextVisibleCount } from "./load-more";

describe("getLoadMoreState", () => {
  it("slices items to initial visibleCount and reports remaining count", () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8];
    const state = getLoadMoreState(items, 5, 5);

    expect(state).toEqual({
      visibleItems: [1, 2, 3, 4, 5],
      totalCount: 8,
      remainingCount: 3,
      nextStepCount: 3,
      hasMore: true,
    });
  });

  it("caps nextStepCount at step when remaining items exceed step", () => {
    const items = Array.from({ length: 14 }, (_, i) => i + 1);
    const state = getLoadMoreState(items, 5, 5);

    expect(state.visibleItems).toHaveLength(5);
    expect(state.remainingCount).toBe(9);
    expect(state.nextStepCount).toBe(5);
    expect(state.hasMore).toBe(true);
  });

  it("returns hasMore=false when visibleCount meets or exceeds totalCount", () => {
    const items = ["a", "b", "c"];
    const state = getLoadMoreState(items, 5, 5);

    expect(state).toEqual({
      visibleItems: ["a", "b", "c"],
      totalCount: 3,
      remainingCount: 0,
      nextStepCount: 0,
      hasMore: false,
    });
  });

  it("handles empty arrays cleanly", () => {
    const state = getLoadMoreState([], 5, 5);

    expect(state).toEqual({
      visibleItems: [],
      totalCount: 0,
      remainingCount: 0,
      nextStepCount: 0,
      hasMore: false,
    });
  });

  it("clamps negative visibleCount and non-positive step", () => {
    const items = [1, 2, 3];
    const state = getLoadMoreState(items, -2, 0);

    expect(state).toEqual({
      visibleItems: [],
      totalCount: 3,
      remainingCount: 3,
      nextStepCount: 1,
      hasMore: true,
    });
  });
});

describe("getNextVisibleCount", () => {
  it("increments by step up to totalCount", () => {
    expect(getNextVisibleCount(5, 5, 12)).toBe(10);
    expect(getNextVisibleCount(10, 5, 12)).toBe(12);
    expect(getNextVisibleCount(12, 5, 12)).toBe(12);
  });

  it("clamps negative inputs safely", () => {
    expect(getNextVisibleCount(-3, 0, -1)).toBe(0);
    expect(getNextVisibleCount(0, 5, 3)).toBe(3);
  });
});
