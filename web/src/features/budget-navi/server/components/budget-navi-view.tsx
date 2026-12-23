import "server-only";

import { ExternalLink } from "lucide-react";
import { siteConfig } from "@/config/site.config";

export function BudgetNaviView() {
  const budgetNaviUrl = siteConfig.externalLinks.budgetNavi;

  return (
    <div className="flex flex-col bg-mirai-surface">
      <iframe
        src={budgetNaviUrl}
        title={`${siteConfig.cityName} まるっと予算ナビ`}
        className="h-[calc(100dvh-136px)] min-h-[680px] w-full border-0"
      />
      <div className="flex justify-end border-t border-mirai-border px-4 py-2.5">
        <a
          href={budgetNaviUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-mirai-text-muted transition-colors hover:text-primary-accent"
        >
          <span>別タブで全画面表示する</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
