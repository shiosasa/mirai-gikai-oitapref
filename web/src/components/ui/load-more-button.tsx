"use client";

import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

type LoadMoreButtonProps = {
  remainingCount: number;
  onClick: () => void;
  className?: string;
};

export function LoadMoreButton({
  remainingCount,
  onClick,
  className,
}: LoadMoreButtonProps) {
  if (remainingCount <= 0) {
    return null;
  }

  return (
    <div className={className ?? "mt-4 flex justify-center"}>
      <Button
        type="button"
        variant="outline"
        onClick={onClick}
        className="gap-1.5 rounded-full border-mirai-border bg-card px-5 text-sm font-semibold text-mirai-text hover:bg-mirai-surface"
      >
        <span>もっと見る（残り{remainingCount}件）</span>
        <ChevronDown aria-hidden="true" className="size-4" />
      </Button>
    </div>
  );
}
