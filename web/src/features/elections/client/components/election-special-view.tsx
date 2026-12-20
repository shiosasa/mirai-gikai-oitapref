"use client";

import {
  ELECTION_SOCIAL_LINK_TYPES,
  OITA_PREF_DISTRICTS,
} from "@mirai-gikai/shared/elections/election-constants";
import {
  extractDistinctDistricts,
  filterCandidatesByDistrict,
  formatDateWithWeekdayJa,
  formatVoteCountJa,
  getCandidateTermByNoticeDate,
  getElectionResultBadgeLabel,
  getPressSourceDisplayLabel,
  resolveEffectiveIssueFields,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/elections/election-utils";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ExternalLink,
  FileText,
  Info,
  MessageSquare,
  MessageSquareQuote,
  Sparkles,
  User,
  Vote,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site.config";
import {
  stanceLabels,
  stanceTextColors,
} from "@/features/interview-report/shared/constants";
import { cn } from "@/lib/utils";
import type {
  ElectionCandidate,
  ElectionFeaturedVoice,
  ElectionSetting,
} from "../../shared/types/election";
import { getElectionResultBadgeClass } from "../../shared/utils/election-result-badge";
import { ElectionSocialIcon } from "./election-social-icon";

type Props = {
  setting: ElectionSetting;
  candidates: ElectionCandidate[];
  hasInterview?: boolean;
  featuredVoices?: ElectionFeaturedVoice[];
};

const SOCIAL_LABEL_MAP = new Map<string, string>(
  ELECTION_SOCIAL_LINK_TYPES.map((item) => [item.type, item.label])
);

export function ElectionSpecialView({
  setting,
  candidates,
  hasInterview = false,
  featuredVoices = [],
}: Props) {
  const sortedCandidates = sortCandidatesByKana(candidates);
  const candidateTerm = getCandidateTermByNoticeDate(setting.notice_date);
  const hasAnyResult = sortedCandidates.some(
    (c) => c.election_result !== "none"
  );
  const districts = extractDistinctDistricts(
    sortedCandidates,
    OITA_PREF_DISTRICTS
  );
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const visibleCandidates = filterCandidatesByDistrict(
    sortedCandidates,
    selectedDistrict
  );
  const issueFields = resolveEffectiveIssueFields(setting.issue_fields);
  const [showComparison, setShowComparison] = useState(
    visibleCandidates.length <= 12
  );
  const [showAllVoices, setShowAllVoices] = useState(false);
  const displayedVoices = showAllVoices
    ? featuredVoices
    : featuredVoices.slice(0, 3);
  const remainingVoicesCount = Math.max(0, featuredVoices.length - 3);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* ヘッダー */}
      <header className="space-y-4 rounded-2xl border border-brand-accent bg-card p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
            <Vote aria-hidden="true" className="size-3.5" />
            選挙特設ページ
          </span>
          {hasAnyResult && (
            <span className="inline-flex items-center rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              開票結果・当選情報掲載中
            </span>
          )}
          {setting.updated_at && (
            <span className="text-xs text-mirai-text-muted">
              最終更新：
              {new Date(setting.updated_at).toLocaleDateString("ja-JP")}
            </span>
          )}
        </div>
        <h1 className="text-2xl font-bold text-mirai-text sm:text-3xl">
          {setting.title}
        </h1>

        {/* 選挙スケジュール（曜日付き） */}
        <dl className="grid gap-3 pt-2 sm:grid-cols-3">
          <div className="rounded-xl border border-mirai-border bg-mirai-surface p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-mirai-text-muted">
              <CalendarDays aria-hidden="true" className="size-3.5" />
              告示日
            </dt>
            <dd className="mt-1 text-sm font-bold text-mirai-text">
              {formatDateWithWeekdayJa(setting.notice_date)}
            </dd>
          </div>
          <div className="rounded-xl border border-mirai-border bg-mirai-surface p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-mirai-text-muted">
              <CalendarDays aria-hidden="true" className="size-3.5" />
              期日前投票期間
            </dt>
            <dd className="mt-1 text-sm font-bold text-mirai-text">
              {setting.early_voting_start && setting.early_voting_end
                ? `${formatDateWithWeekdayJa(setting.early_voting_start)} 〜 ${formatDateWithWeekdayJa(setting.early_voting_end)}`
                : "未定"}
            </dd>
          </div>
          <div className="rounded-xl border border-brand-accent bg-brand-light/40 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-brand">
              <Vote aria-hidden="true" className="size-3.5" />
              投開票日
            </dt>
            <dd className="mt-1 text-sm font-bold text-mirai-text">
              {formatDateWithWeekdayJa(setting.voting_date)}
            </dd>
          </div>
        </dl>
      </header>

      {/* 掲載基準・中立性ポリシー（折りたたみUI） */}
      {setting.policy_note && (
        <details className="group rounded-xl border border-mirai-border bg-mirai-surface">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-bold text-mirai-text">
            <span className="flex items-center gap-2">
              <Info aria-hidden="true" className="size-4 text-primary" />
              掲載基準と中立性に関するルール（クリックで開閉）
            </span>
            <ChevronDown
              aria-hidden="true"
              className="size-4 shrink-0 text-mirai-text-secondary transition-transform group-open:rotate-180"
            />
          </summary>
          <div className="border-t border-mirai-border px-4 py-3.5">
            <p className="whitespace-pre-line text-xs leading-relaxed text-mirai-text-secondary sm:text-sm">
              {setting.policy_note}
            </p>
          </div>
        </details>
      )}

      {/* 選挙区フィルタ（県議選など district が登録されている場合のみ表示） */}
      {districts.length > 0 && (
        <section aria-label="選挙区で絞り込み" className="space-y-2">
          <p className="text-xs font-semibold text-mirai-text-muted">
            選挙区で絞り込む
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={selectedDistrict === null ? "default" : "outline"}
              onClick={() => setSelectedDistrict(null)}
            >
              すべて（{sortedCandidates.length}名）
            </Button>
            {districts.map((district) => {
              const count = sortedCandidates.filter(
                (c) => c.district?.trim() === district
              ).length;
              return (
                <Button
                  key={district}
                  type="button"
                  size="sm"
                  variant={
                    selectedDistrict === district ? "default" : "outline"
                  }
                  onClick={() =>
                    setSelectedDistrict((prev) =>
                      prev === district ? null : district
                    )
                  }
                >
                  {district}（{count}）
                </Button>
              );
            })}
          </div>
        </section>
      )}

      {/* 立候補予定者一覧（全員同一規格・縦並び配置） */}
      <section aria-labelledby="candidates-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-l-4 border-brand pl-3">
          <h2
            id="candidates-heading"
            className="text-xl font-bold text-mirai-text"
          >
            {candidateTerm}一覧
          </h2>
          <p className="text-xs text-mirai-text-muted">
            ふりがな五十音順・同一項目で掲載（{visibleCandidates.length}名）
          </p>
        </div>

        {visibleCandidates.length === 0 ? (
          <p className="rounded-xl border border-mirai-border bg-card p-6 text-center text-sm text-mirai-text-secondary">
            現在掲載できる{candidateTerm}情報は準備中です。
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCandidates.map((candidate) => (
              <article
                key={candidate.id}
                className="flex flex-col justify-between rounded-2xl border border-mirai-border bg-card p-5 shadow-xs"
              >
                <div className="space-y-4">
                  {/* 似顔絵と氏名・基本情報を縦並び配置（折り返し崩れ防止） */}
                  <div className="flex flex-col items-center space-y-3 text-center">
                    <div className="relative aspect-square w-32 overflow-hidden rounded-xl border border-mirai-border bg-mirai-surface">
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

                    <div className="w-full space-y-1.5">
                      <p className="text-xs text-mirai-text-muted">
                        {candidate.kana}
                      </p>
                      <h3 className="text-lg font-bold text-mirai-text">
                        {candidate.name}
                      </h3>
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        <Badge variant="secondary">{candidate.status}</Badge>
                        {candidate.age !== null && (
                          <Badge variant="outline">{candidate.age}歳</Badge>
                        )}
                        {candidate.district && (
                          <Badge variant="outline">{candidate.district}</Badge>
                        )}
                      </div>
                      <p className="text-xs text-mirai-text-secondary">
                        推薦・支持：{candidate.party_support || "未発表"}
                      </p>
                      {(getElectionResultBadgeLabel(
                        candidate.election_result
                      ) ||
                        formatVoteCountJa(candidate.vote_count)) && (
                        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                          {getElectionResultBadgeLabel(
                            candidate.election_result
                          ) && (
                            <Badge
                              className={getElectionResultBadgeClass(
                                candidate.election_result
                              )}
                            >
                              {getElectionResultBadgeLabel(
                                candidate.election_result
                              )}
                            </Badge>
                          )}
                          {formatVoteCountJa(candidate.vote_count) && (
                            <span className="text-xs font-semibold text-mirai-text">
                              得票数：{formatVoteCountJa(candidate.vote_count)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 経歴 */}
                  <div className="space-y-1 border-t border-mirai-border pt-3">
                    <p className="text-xs font-semibold text-mirai-text-muted">
                      主な経歴
                    </p>
                    <p className="line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-mirai-text">
                      {candidate.profile_summary || "情報は準備中です。"}
                    </p>
                  </div>

                  {/* 主な主張・キーワード */}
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

                  {/* 公式・SNSリンク */}
                  {candidate.social_links.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {candidate.social_links.map((link) => {
                        const displayLabel =
                          link.label ||
                          SOCIAL_LABEL_MAP.get(link.type) ||
                          link.type;
                        return (
                          <a
                            key={`${link.type}-${link.url}`}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-mirai-border bg-mirai-surface px-2.5 py-1 text-xs font-medium text-mirai-text transition-colors hover:border-primary hover:bg-brand-light/40"
                          >
                            <ElectionSocialIcon
                              type={link.type}
                              className="size-3.5"
                            />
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

                  {/* 選挙公報PDF（公式URL設定時のみ表示） */}
                  {candidate.gazette_url && (
                    <a
                      href={candidate.gazette_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-brand-accent bg-brand-light/30 px-3 py-2 text-xs font-semibold text-mirai-text transition-colors hover:bg-brand-light/60"
                    >
                      <FileText
                        aria-hidden="true"
                        className="size-3.5 text-brand"
                      />
                      <span>選挙公報PDFを見る（公式）</span>
                      <ExternalLink aria-hidden="true" className="size-3" />
                    </a>
                  )}
                </div>

                {/* 詳細ページへの導線 */}
                <div className="mt-4 border-t border-mirai-border pt-3">
                  <div className="mb-2 flex items-center justify-between text-[11px] text-mirai-text-muted">
                    <span>
                      {getPressSourceDisplayLabel(
                        candidate.source_category,
                        candidate.is_ai_summarized
                      )}
                    </span>
                    <span>回答：{candidate.contact_status}</span>
                  </div>
                  <Link
                    href={`/elections/${setting.slug}/candidates/${candidate.id}`}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    <span>詳しい政策・回答を見る</span>
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 方針・争点別の比較セクション（項目ごとに全候補者を横並び・クリックで一括開閉） */}
      {visibleCandidates.length > 0 && (
        <section aria-labelledby="issues-compare-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-brand pl-3">
            <div>
              <h2
                id="issues-compare-heading"
                className="text-xl font-bold text-mirai-text"
              >
                方針・争点別の比較
              </h2>
              <p className="mt-1 text-xs text-mirai-text-secondary">
                項目をクリックすると、全候補者分の全文と出典リンクをまとめて確認できます。本人回答の全文は各候補者の詳細ページをご覧ください。
              </p>
            </div>
            {visibleCandidates.length > 6 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowComparison((prev) => !prev)}
              >
                {showComparison ? "比較表を閉じる" : "比較表を開く"}
              </Button>
            )}
          </div>

          {showComparison && (
            <div className="space-y-4">
              {[
                { key: "__summary__", label: "要旨（報道・会見・公報）" },
                ...issueFields,
              ].map((item) => (
                <details
                  key={item.key}
                  className="group rounded-2xl border border-mirai-border bg-card shadow-xs"
                >
                  <summary className="cursor-pointer list-none p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-base font-bold text-mirai-text">
                        <Sparkles
                          aria-hidden="true"
                          className="size-4 text-primary"
                        />
                        {item.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                        <span>全員の全文・出典を見る</span>
                        <ChevronDown
                          aria-hidden="true"
                          className="size-4 transition-transform group-open:rotate-180"
                        />
                      </span>
                    </div>

                    {/* 横並び（均等幅）プレビュー */}
                    <div
                      className="mt-3 grid gap-3"
                      style={{
                        gridTemplateColumns: `repeat(${Math.min(visibleCandidates.length, 4)}, minmax(0, 1fr))`,
                      }}
                    >
                      {visibleCandidates.map((candidate) => {
                        const text =
                          item.key === "__summary__"
                            ? candidate.press_summary
                            : candidate.issue_answers[item.key];
                        return (
                          <div
                            key={`${item.key}-preview-${candidate.id}`}
                            className="rounded-xl border border-mirai-border bg-mirai-surface p-3"
                          >
                            <p className="text-xs font-bold text-mirai-text">
                              {candidate.name}
                            </p>
                            <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-mirai-text-secondary">
                              {text || "未公表（確認時点）"}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </summary>

                  {/* 展開時：全候補者の全文＆出典リンク */}
                  <div
                    className="grid gap-4 border-t border-mirai-border p-4 sm:p-5"
                    style={{
                      gridTemplateColumns: `repeat(${Math.min(visibleCandidates.length, 4)}, minmax(0, 1fr))`,
                    }}
                  >
                    {visibleCandidates.map((candidate) => {
                      const text =
                        item.key === "__summary__"
                          ? candidate.press_summary
                          : candidate.issue_answers[item.key];
                      return (
                        <div
                          key={`${item.key}-full-${candidate.id}`}
                          className="space-y-2 rounded-xl border border-mirai-border bg-mirai-surface/60 p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-mirai-text">
                              {candidate.name}
                            </p>
                            <Link
                              href={`/elections/${setting.slug}/candidates/${candidate.id}`}
                              className="text-[11px] font-semibold text-primary hover:underline"
                            >
                              詳細へ →
                            </Link>
                          </div>
                          <p className="whitespace-pre-line text-xs leading-relaxed text-mirai-text-secondary">
                            {text || "未公表（確認時点）"}
                          </p>
                          {candidate.press_sources.length > 0 && (
                            <ul className="space-y-1 border-t border-mirai-border pt-2">
                              {candidate.press_sources.map((src) => (
                                <li key={src.url}>
                                  <a
                                    href={src.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                                  >
                                    <span>{src.title}</span>
                                    <ExternalLink
                                      aria-hidden="true"
                                      className="size-3"
                                    />
                                  </a>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </details>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 匿名AIインタビュー ＋ みんなの生の声（一体カード） */}
      {(hasInterview || featuredVoices.length > 0) && (
        <section
          aria-labelledby="election-interview-heading"
          className="overflow-hidden rounded-2xl border border-brand-accent bg-card shadow-xs"
        >
          {hasInterview && (
            <div className="space-y-3 bg-brand-light/40 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-brand">
                    <MessageSquare aria-hidden="true" className="size-3.5" />
                    匿名AIインタビュー
                  </p>
                  <h2
                    id="election-interview-heading"
                    className="text-lg font-bold text-mirai-text sm:text-xl"
                  >
                    選挙や{siteConfig.municipalityKind}
                    政への声を聞かせてください
                  </h2>
                  <p className="text-xs leading-relaxed text-mirai-text-secondary sm:text-sm">
                    投票に行く予定の方も、迷っている方や行かない予定の方も、有権者でない方も歓迎です。AIが中立な立場で4問ほどお聞きします（所要約5分）。
                  </p>
                </div>
                <Link
                  href={`/elections/${setting.slug}/interview`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <span>AIインタビューに参加する</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </div>
          )}

          {featuredVoices.length > 0 && (
            <div
              className={cn(
                "space-y-4 p-6",
                hasInterview && "border-t border-brand-accent/60"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-base font-bold text-mirai-text">
                  <MessageSquareQuote
                    aria-hidden="true"
                    className="size-4 text-brand"
                  />
                  みんなの生の声（{featuredVoices.length}件）
                </h3>
              </div>
              <ul className="grid gap-3 md:grid-cols-3">
                {displayedVoices.map((voice) => (
                  <li
                    key={voice.reportId}
                    className="flex flex-col justify-between space-y-2 rounded-xl border border-mirai-border bg-mirai-surface p-4"
                  >
                    <div className="space-y-2">
                      {(voice.municipalityConnectionLabel ||
                        voice.roleLabel ||
                        voice.stance) && (
                        <p className="flex flex-wrap items-center gap-x-2 text-xs text-mirai-text-secondary">
                          {voice.municipalityConnectionLabel && (
                            <span>{voice.municipalityConnectionLabel}</span>
                          )}
                          {voice.roleLabel && <span>{voice.roleLabel}</span>}
                          {voice.stance && stanceLabels[voice.stance] && (
                            <span
                              className={cn(
                                "font-semibold",
                                stanceTextColors[voice.stance]
                              )}
                            >
                              {stanceLabels[voice.stance]}
                            </span>
                          )}
                        </p>
                      )}
                      <p className="line-clamp-4 text-sm leading-relaxed text-mirai-text">
                        {voice.summary}
                      </p>
                    </div>
                    <Link
                      href={`/report/${voice.reportId}`}
                      className="inline-block text-xs font-semibold text-brand hover:underline"
                    >
                      インタビューレポートを読む →
                    </Link>
                  </li>
                ))}
              </ul>
              {remainingVoicesCount > 0 && (
                <div className="flex justify-center pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAllVoices((prev) => !prev)}
                  >
                    {showAllVoices
                      ? "閉じる"
                      : `続きを見る（残り${remainingVoicesCount}件）`}
                  </Button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 既存の議会情報への導線 */}
      <section
        aria-labelledby="council-links-heading"
        className="rounded-2xl border border-mirai-border bg-card p-6 shadow-xs"
      >
        <h2
          id="council-links-heading"
          className="flex items-center gap-2 text-lg font-bold text-mirai-text"
        >
          <BookOpen aria-hidden="true" className="size-5 text-primary" />
          {siteConfig.councilName}のこれまでの議論を知る
        </h2>
        <p className="mt-1 text-sm text-mirai-text-secondary">
          選挙の争点とあわせて、{siteConfig.councilName}
          の本会議・委員会や一般質問の記録もご確認いただけます。
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Link
            href="/committees"
            className="flex items-center justify-between rounded-xl border border-mirai-border bg-mirai-surface px-4 py-3 text-sm font-semibold text-mirai-text transition-colors hover:border-primary hover:bg-brand-light/30"
          >
            <span>本会議・委員会の議事録</span>
            <ArrowRight aria-hidden="true" className="size-4 text-primary" />
          </Link>
          <Link
            href="/general-questions"
            className="flex items-center justify-between rounded-xl border border-mirai-border bg-mirai-surface px-4 py-3 text-sm font-semibold text-mirai-text transition-colors hover:border-primary hover:bg-brand-light/30"
          >
            <span>一般質問（一問一答）</span>
            <ArrowRight aria-hidden="true" className="size-4 text-primary" />
          </Link>
          <Link
            href="/topics"
            className="flex items-center justify-between rounded-xl border border-mirai-border bg-mirai-surface px-4 py-3 text-sm font-semibold text-mirai-text transition-colors hover:border-primary hover:bg-brand-light/30"
          >
            <span>トピックス解説記事</span>
            <ArrowRight aria-hidden="true" className="size-4 text-primary" />
          </Link>
        </div>
      </section>
    </div>
  );
}
