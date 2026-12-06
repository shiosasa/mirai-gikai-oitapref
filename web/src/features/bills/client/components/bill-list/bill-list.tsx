"use client";

import { useState } from "react";
import { LoadMoreButton } from "@/components/ui/load-more-button";
import { getLoadMoreState, getNextVisibleCount } from "@/lib/utils/load-more";
import type { BillWithContent } from "../../../shared/types";
import { BillCard } from "./bill-card";
import {
  type ArticleCategoryOption,
  BillCategoryFilter,
} from "./bill-category-filter";

interface BillListProps {
  bills: BillWithContent[];
  onOpenAiModal?: (bill: BillWithContent) => void;
}

const INITIAL_VISIBLE_COUNT = 10;
const LOAD_MORE_STEP = 10;

export function BillList({ bills, onOpenAiModal }: BillListProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ArticleCategoryOption>("すべて");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

  const filteredBills = bills.filter((bill) => {
    if (selectedCategory === "すべて") return true;
    return bill.tags?.some((tag) => tag.label === selectedCategory);
  });
  const { visibleItems: visibleBills, remainingCount } = getLoadMoreState(
    filteredBills,
    visibleCount,
    LOAD_MORE_STEP
  );

  return (
    <div className="space-y-4">
      <BillCategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={(category) => {
          setSelectedCategory(category);
          setVisibleCount(INITIAL_VISIBLE_COUNT);
        }}
      />

      {filteredBills.length === 0 ? (
        <div className="text-center py-12 bg-mirai-surface/50 rounded-2xl border border-dashed border-mirai-border">
          <p className="text-sm text-mirai-text-muted">
            「{selectedCategory}」に関する議案は見つかりませんでした。
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {visibleBills.map((bill) => (
              <BillCard
                key={bill.id}
                bill={bill}
                onOpenAiModal={onOpenAiModal}
              />
            ))}
          </div>
          <LoadMoreButton
            remainingCount={remainingCount}
            onClick={() =>
              setVisibleCount((count) =>
                getNextVisibleCount(count, LOAD_MORE_STEP, filteredBills.length)
              )
            }
            className="flex justify-center"
          />
        </>
      )}
    </div>
  );
}
