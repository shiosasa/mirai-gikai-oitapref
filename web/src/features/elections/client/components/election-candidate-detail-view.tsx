import {
  ELECTION_DIRECT_QUESTIONS,
  ELECTION_SOCIAL_LINK_TYPES,
} from "@mirai-gikai/shared/elections/election-constants";
import {
  formatDateWithWeekdayJa,
  formatVoteCountJa,
  getElectionResultBadgeLabel,
  getPressSourceDisplayLabel,
  resolveEffectiveIssueFields,
} from "@mirai-gikai/shared/elections/election-utils";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  MessageSquare,
  Newspaper,
  Sparkles,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type {
  ElectionCandidate,
  ElectionSetting,
} from "../../shared/types/election";
import { getElectionResultBadgeClass } from "../../shared/utils/election-result-badge";
import { ElectionSocialIcon } from "./election-social-icon";

type Props = {
  setting: ElectionSetting;
  candidate: ElectionCandidate;
};

const SOCIAL_LABEL_MAP = new Map<string, string>(
  ELECTION_SOCIAL_LINK_TYPES.map((item) => [item.type, item.label])
);

function getContactStatusBadgeClass(status: string): string {
  switch (status) {
    case "回答済":
      return "bg-primary text-primary-foreground";
    case "依頼中":
      return "border border-brand-accent bg-brand-light text-mirai-text";
    case "回答辞退":
      return "bg-muted text-mirai-text-secondary";
    default:
      return "border border-mirai-border bg-mirai-surface text-mirai-text-muted";
  }
}

export function ElectionCandidateDetailView({ setting, candidate }: Props) {
  const issueFields = resolveEffectiveIssueFields(setting.issue_fields);
  const pressLabel = getPressSourceDisplayLabel(
    candidate.source_category,
    candidate.is_ai_summarized
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <Link
        href={`/elections/${setting.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-mirai-text-secondary hover:text-primary"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {setting.title} 特設ページへ戻る
      </Link>

      {/* 基本プロフィール */}
      <section className="space-y-5 rounded-2xl border border-mirai-border bg-card p-6 shadow-xs">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
          <div className="relative aspect-square w-32 shrink-0 overflow-hidden rounded-xl border border-mirai-border bg-mirai-surface">
            {candidate.avatar_url ? (
              <Image
                src={candidate.avatar_url}
                alt={`${candidate.name}の似顔絵`}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-1 p-2 text-center text-mirai-text-muted">
                <User aria-hidden="true" className="size-8" />
                <span className="text-xs font-medium leading-tight">
                  似顔絵作成中
                </span>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs text-mirai-text-muted">{candidate.kana}</p>
            <h1 className="text-2xl font-bold text-mirai-text">
              {candidate.name}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
              <Badge variant="secondary">{candidate.status}</Badge>
              {candidate.age !== null && (
                <Badge variant="outline">{candidate.age}歳</Badge>
              )}
              {candidate.district && (
                <Badge variant="outline">{candidate.district}</Badge>
              )}
            </div>
            <p className="text-sm text-mirai-text-secondary">
              推薦・支持：{candidate.party_support || "未発表"}
            </p>
            {(getElectionResultBadgeLabel(candidate.election_result) ||
              formatVoteCountJa(candidate.vote_count)) && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1 sm:justify-start">
                {getElectionResultBadgeLabel(candidate.election_result) && (
                  <Badge
                    className={getElectionResultBadgeClass(
                      candidate.election_result
                    )}
                  >
                    {getElectionResultBadgeLabel(candidate.election_result)}
                  </Badge>
                )}
                {formatVoteCountJa(candidate.vote_count) && (
                  <span className="text-sm font-semibold text-mirai-text">
                    得票数：{formatVoteCountJa(candidate.vote_count)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-1.5 border-t border-mirai-border pt-4">
          <h2 className="text-xs font-semibold text-mirai-text-muted">
            主な経歴
          </h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-mirai-text">
            {candidate.profile_summary || "情報は準備中です。"}
          </p>
        </div>

        {candidate.policy_tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {candidate.policy_tags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="border-brand-accent bg-brand-light/40 text-xs text-mirai-text"
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {candidate.social_links.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {candidate.social_links.map((link) => {
              const displayLabel =
                link.label || SOCIAL_LABEL_MAP.get(link.type) || link.type;
              return (
                <a
                  key={`${link.type}-${link.url}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-mirai-border bg-mirai-surface px-3 py-1.5 text-xs font-medium text-mirai-text transition-colors hover:border-primary hover:bg-brand-light/40"
                >
                  <ElectionSocialIcon type={link.type} className="size-3.5" />
                  <span>{displayLabel}</span>
                  <ExternalLink
                    aria-hidden="true"
                    className="size-3 text-mirai-text-muted"
                  />
                </a>
              );
            })}
          </div>
        )}

        {candidate.gazette_url && (
          <div className="space-y-1 border-t border-mirai-border pt-4">
            <a
              href={candidate.gazette_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-brand-accent bg-brand-light/30 px-4 py-2 text-sm font-semibold text-mirai-text transition-colors hover:bg-brand-light/60"
            >
              <FileText aria-hidden="true" className="size-4 text-brand" />
              <span>選挙公報PDFを見る（公式）</span>
              <ExternalLink aria-hidden="true" className="size-3.5" />
            </a>
            {candidate.gazette_published_at && (
              <p className="text-xs text-mirai-text-muted">
                公報確認日：
                {formatDateWithWeekdayJa(candidate.gazette_published_at)}
              </p>
            )}
          </div>
        )}
      </section>

      {/* AI整理情報（報道・会見・選挙公報ベース） */}
      <section className="space-y-4 rounded-2xl border border-mirai-border bg-card p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-mirai-text">
            {candidate.is_ai_summarized ? (
              <Sparkles aria-hidden="true" className="size-4 text-primary" />
            ) : (
              <Newspaper aria-hidden="true" className="size-4 text-primary" />
            )}
            {pressLabel}
          </h2>
        </div>
        <p className="whitespace-pre-line text-sm leading-relaxed text-mirai-text-secondary">
          {candidate.press_summary ||
            "報道・会見・公報に基づく整理情報は現在準備中です。"}
        </p>

        {/* 争点別方針一覧 */}
        <div className="space-y-3 border-t border-mirai-border pt-4">
          <h3 className="text-sm font-bold text-mirai-text">争点別の方針</h3>
          <dl className="space-y-3">
            {issueFields.map((issue) => (
              <div
                key={issue.key}
                className="rounded-xl border border-mirai-border bg-mirai-surface p-3.5"
              >
                <dt className="text-xs font-bold text-mirai-text">
                  {issue.label}
                </dt>
                <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-mirai-text-secondary">
                  {candidate.issue_answers[issue.key] || "未公表（確認時点）"}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 出典リンク一覧 */}
        {candidate.press_sources.length > 0 && (
          <div className="space-y-2 border-t border-mirai-border pt-4">
            <h3 className="text-xs font-bold text-mirai-text-muted">出典</h3>
            <ul className="space-y-1.5">
              {candidate.press_sources.map((src) => (
                <li key={src.url}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-wrap items-center gap-1.5 text-sm text-primary hover:underline"
                  >
                    <span>{src.title}</span>
                    {src.date && (
                      <span className="text-xs text-mirai-text-muted">
                        （{src.date}）
                      </span>
                    )}
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 本人・事務所の回答情報 */}
      <section className="space-y-4 rounded-2xl border border-brand-accent bg-brand-light/20 p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-mirai-text">
            <MessageSquare aria-hidden="true" className="size-4 text-brand" />
            本人・事務所の回答情報
          </h2>
          <span
            className={`rounded-full px-3 py-0.5 text-xs font-semibold ${getContactStatusBadgeClass(candidate.contact_status)}`}
          >
            {candidate.contact_status}
          </span>
        </div>

        {candidate.contact_status === "回答済" ? (
          <div className="space-y-3">
            {candidate.direct_headline && (
              <p className="text-base font-bold text-mirai-text">
                {candidate.direct_headline}
              </p>
            )}
            <dl className="space-y-3">
              {ELECTION_DIRECT_QUESTIONS.map((q) => {
                const ans = candidate.direct_answers[q.key];
                if (!ans) return null;
                return (
                  <div
                    key={q.key}
                    className="rounded-xl border border-mirai-border bg-card p-3.5"
                  >
                    <dt className="text-xs font-semibold text-mirai-text-muted">
                      {q.label}
                    </dt>
                    <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-mirai-text">
                      {ans}
                    </dd>
                  </div>
                );
              })}
            </dl>
            {candidate.answered_at && (
              <p className="text-xs text-mirai-text-muted">
                回答日：{formatDateWithWeekdayJa(candidate.answered_at)}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-mirai-text-secondary">
            現在のステータス：{candidate.contact_status}
            （回答が届き次第、原文のまま掲載します）
          </p>
        )}
      </section>
    </div>
  );
}
