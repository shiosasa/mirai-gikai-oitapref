"use client";

import { ArrowRight, MessageSquare } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LoadMoreButton } from "@/components/ui/load-more-button";
import type { GeneralQuestion } from "@/features/general-questions/shared/types";
import { getLoadMoreState, getNextVisibleCount } from "@/lib/utils/load-more";

const INITIAL_VISIBLE_COUNT = 5;
const LOAD_MORE_STEP = 5;

type PoliticianGeneralQuestionCardItem = {
  key: string;
  href: string;
  title: string;
  summary: string | null;
};

type Props = {
  generalQuestions: GeneralQuestion[];
};

export function PoliticianGeneralQuestionsSection({ generalQuestions }: Props) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

  if (generalQuestions.length === 0) {
    return null;
  }

  const items: PoliticianGeneralQuestionCardItem[] = generalQuestions.flatMap(
    (gq) =>
      gq.topics.length > 0
        ? gq.topics.map((topic, index) => ({
            key: `${gq.id}-${index}`,
            href: `/general-questions?id=${gq.id}`,
            title: topic.title,
            summary: topic.question_summary || null,
          }))
        : [
            {
              key: gq.id,
              href: `/general-questions?id=${gq.id}`,
              title: "一般質問",
              summary: gq.summary || null,
            },
          ]
  );

  const { visibleItems, remainingCount } = getLoadMoreState(
    items,
    visibleCount,
    LOAD_MORE_STEP
  );

  return (
    <section
      aria-labelledby="politician-gq-heading"
      className="border-b border-mirai-border py-7"
    >
      <h2
        id="politician-gq-heading"
        className="flex items-center gap-2 text-lg font-bold text-mirai-text"
      >
        <MessageSquare aria-hidden="true" className="size-5 text-primary" />
        一般質問（一問一答）
      </h2>
      <p className="mt-3 rounded-lg border border-mirai-border bg-mirai-surface p-3 text-xs leading-relaxed text-mirai-text-secondary">
        ※
        全発言を網羅するものではなく、「子育て・教育」「安心・安全・防災」「まちづくり・暮らし」「まちの仕組み・選挙」のテーマに当てはまるものを同じ基準でAI抽出し、順次掲載しています。
      </p>
      <div className="mt-4 space-y-3">
        {visibleItems.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary hover:bg-brand-light/30"
          >
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-bold text-mirai-text">{item.title}</p>
              {item.summary ? (
                <p className="line-clamp-2 text-xs text-mirai-text-secondary">
                  {item.summary}
                </p>
              ) : null}
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
              一問一答を見る
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </span>
          </Link>
        ))}
      </div>
      <LoadMoreButton
        remainingCount={remainingCount}
        onClick={() =>
          setVisibleCount((count) =>
            getNextVisibleCount(count, LOAD_MORE_STEP, items.length)
          )
        }
      />
    </section>
  );
}
