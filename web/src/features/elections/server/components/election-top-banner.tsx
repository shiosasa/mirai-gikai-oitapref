import { ArrowRight, Vote } from "lucide-react";
import Link from "next/link";
import type { ElectionSetting } from "../../shared/types/election";

export function ElectionTopBanner({
  elections,
}: {
  elections: ElectionSetting[];
}) {
  if (elections.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {elections.map((election) => (
        <Link
          key={election.id}
          href={`/elections/${election.slug}`}
          className="flex items-center justify-between gap-4 rounded-2xl border border-brand-accent bg-brand-light/40 px-5 py-4 transition-colors hover:border-primary hover:bg-brand-light/70"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
              <Vote aria-hidden="true" className="size-5" />
            </span>
            <div>
              <span className="inline-block rounded-full bg-card px-2 py-0.5 text-[11px] font-bold text-brand">
                選挙特設ページ
              </span>
              <p className="mt-1 text-base font-bold text-mirai-text">
                {election.title}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary">
            特設ページを見る
            <ArrowRight aria-hidden="true" className="size-4" />
          </span>
        </Link>
      ))}
    </div>
  );
}
