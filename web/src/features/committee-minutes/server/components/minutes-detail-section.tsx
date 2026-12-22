import { ExternalLink, FileText } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { hasMinutesContent } from "../../shared/utils/minutes-availability";
import { MinutesContent } from "./minutes-content";

type MinutesDetailSectionProps = {
  content?: string | null;
  minutesDisplayMode?: string | null;
  minutesPdfUrl?: string | null;
  councilBaseUrl?: string | null;
};

function getSafeExternalUrl(rawUrl: string | null | undefined): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

/** 詳細議事録セクション（本文・公式PDFリンク・両方の表示に対応） */
export function MinutesDetailSection({
  content,
  minutesDisplayMode,
  minutesPdfUrl,
  councilBaseUrl,
}: MinutesDetailSectionProps) {
  const mode =
    minutesDisplayMode === "pdf" || minutesDisplayMode === "both"
      ? minutesDisplayMode
      : "text";

  const safePdfUrl =
    mode === "pdf" || mode === "both"
      ? getSafeExternalUrl(minutesPdfUrl)
      : null;
  const showText =
    (mode === "text" || mode === "both") && hasMinutesContent(content);

  if (!safePdfUrl && !showText) {
    return null;
  }

  return (
    <section className="bg-white rounded-lg p-6 border border-mirai-border space-y-4">
      <h2 className="text-lg font-bold text-mirai-text">📝 詳細議事録</h2>

      {safePdfUrl && (
        <div className="rounded-lg border border-mirai-border bg-brand-light/40 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-primary-accent shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-mirai-text">
                公式議事録（PDF）
              </p>
              <p className="text-xs text-mirai-text-secondary">
                {siteConfig.councilName}
                公式サイトの議事録PDFを別タブで開きます。
              </p>
            </div>
          </div>
          <a
            href={safePdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors shrink-0"
          >
            <span>公式PDFを開く</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}

      {showText && content && <MinutesContent content={content} />}

      {/* 出典情報・検索システムへのリンク */}
      <div className="pt-4 border-t border-mirai-border text-xs text-mirai-text-muted flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <span>出典：{siteConfig.councilName}会議録</span>
        {councilBaseUrl && (
          <a
            href={councilBaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-accent hover:underline inline-flex items-center gap-1 font-medium"
          >
            {siteConfig.councilName}公式サイトより ↗
          </a>
        )}
      </div>
    </section>
  );
}
