"use client";

import {
  ELECTION_DIRECT_QUESTIONS,
  ELECTION_ISSUE_KEYS,
  ELECTION_SOCIAL_LINK_TYPES,
  OITA_PREF_DISTRICTS,
} from "@mirai-gikai/shared/elections/election-constants";
import {
  extractDistinctDistricts,
  filterCandidatesByDistrict,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/elections/election-utils";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ExternalLink,
  Info,
  MessageSquare,
  Newspaper,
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
import type {
  ElectionCandidate,
  ElectionSetting,
} from "../../shared/types/election";
import { ElectionSocialIcon } from "./election-social-icon";

type Props = {
  setting: ElectionSetting;
  candidates: ElectionCandidate[];
};

const SOCIAL_LABEL_MAP = new Map<string, string>(
  ELECTION_SOCIAL_LINK_TYPES.map((item) => [item.type, item.label])
);

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "未定";
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getContactStatusBadgeClass(status: string): string {
  switch (status) {
    case "回答済":
      return "bg-primary text-primary-foreground";
    case "依頼中":
      return "bg-brand-light text-mirai-text border border-brand-accent";
    case "回答辞退":
      return "bg-muted text-mirai-text-secondary";
    default:
      return "bg-mirai-surface text-mirai-text-muted border border-mirai-border";
  }
}

export function ElectionSpecialView({ setting, candidates }: Props) {
  const sortedCandidates = sortCandidatesByKana(candidates);
  const districts = extractDistinctDistricts(
    sortedCandidates,
    OITA_PREF_DISTRICTS
  );
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const visibleCandidates = filterCandidatesByDistrict(
    sortedCandidates,
    selectedDistrict
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* ヘッダー */}
      <header className="space-y-4 rounded-2xl border border-brand-accent bg-card p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
            <Vote aria-hidden="true" className="size-3.5" />
            選挙特設ページ
          </span>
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

        {/* 選挙スケジュール */}
        <dl className="grid gap-3 pt-2 sm:grid-cols-3">
          <div className="rounded-xl border border-mirai-border bg-mirai-surface p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-mirai-text-muted">
              <CalendarDays aria-hidden="true" className="size-3.5" />
              告示日
            </dt>
            <dd className="mt-1 text-sm font-bold text-mirai-text">
              {formatDate(setting.notice_date)}
            </dd>
          </div>
          <div className="rounded-xl border border-mirai-border bg-mirai-surface p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-mirai-text-muted">
              <CalendarDays aria-hidden="true" className="size-3.5" />
              期日前投票期間
            </dt>
            <dd className="mt-1 text-sm font-bold text-mirai-text">
              {setting.early_voting_start && setting.early_voting_end
                ? `${formatDate(setting.early_voting_start)} 〜 ${formatDate(setting.early_voting_end)}`
                : "未定"}
            </dd>
          </div>
          <div className="rounded-xl border border-brand-accent bg-brand-light/40 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-brand">
              <Vote aria-hidden="true" className="size-3.5" />
              投開票日
            </dt>
            <dd className="mt-1 text-sm font-bold text-mirai-text">
              {formatDate(setting.voting_date)}
            </dd>
          </div>
        </dl>
      </header>

      {/* 掲載基準・中立性ポリシー */}
      {setting.policy_note && (
        <section
          aria-labelledby="election-policy-heading"
          className="rounded-xl border border-mirai-border bg-mirai-surface p-4 sm:p-5"
        >
          <h2
            id="election-policy-heading"
            className="flex items-center gap-2 text-sm font-bold text-mirai-text"
          >
            <Info aria-hidden="true" className="size-4 text-primary" />
            掲載基準と中立性について
          </h2>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-mirai-text-secondary sm:text-sm">
            {setting.policy_note}
          </p>
        </section>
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

      {/* 立候補予定者一覧 */}
      <section aria-labelledby="candidates-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-l-4 border-brand pl-3">
          <h2
            id="candidates-heading"
            className="text-xl font-bold text-mirai-text"
          >
            立候補予定者一覧
          </h2>
          <p className="text-xs text-mirai-text-muted">
            ふりがな五十音順・同一項目で掲載（{visibleCandidates.length}名）
          </p>
        </div>

        {visibleCandidates.length === 0 ? (
          <p className="rounded-xl border border-mirai-border bg-card p-6 text-center text-sm text-mirai-text-secondary">
            現在掲載できる立候補予定者情報は準備中です。
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {visibleCandidates.map((candidate) => (
              <article
                key={candidate.id}
                className="flex flex-col justify-between rounded-2xl border border-mirai-border bg-card p-5 shadow-xs sm:p-6"
              >
                <div className="space-y-4">
                  {/* 上部プロフィール（全員同一サイズ・同一項目） */}
                  <div className="flex items-start gap-4">
                    <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl border border-mirai-border bg-mirai-surface">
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
                          <User aria-hidden="true" className="size-7" />
                          <span className="text-[10px] font-medium leading-tight">
                            似顔絵作成中
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-xs text-mirai-text-muted">
                        {candidate.kana}
                      </p>
                      <h3 className="text-lg font-bold text-mirai-text">
                        {candidate.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5">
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
                    </div>
                  </div>

                  {/* 経歴 */}
                  <div className="space-y-1 border-t border-mirai-border pt-3">
                    <p className="text-xs font-semibold text-mirai-text-muted">
                      主な経歴
                    </p>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-mirai-text">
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
                    <div className="flex flex-wrap gap-2">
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
                            className="inline-flex items-center gap-1.5 rounded-lg border border-mirai-border bg-mirai-surface px-2.5 py-1.5 text-xs font-medium text-mirai-text transition-colors hover:border-primary hover:bg-brand-light/40"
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

                  {/* 1. AI要約枠（出馬会見・報道ベース） */}
                  <div className="space-y-2 rounded-xl border border-mirai-border bg-mirai-surface p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-mirai-text">
                        {candidate.is_ai_summarized ? (
                          <>
                            <Sparkles
                              aria-hidden="true"
                              className="size-3.5 text-primary"
                            />
                            報道・会見をもとにAIで整理
                          </>
                        ) : (
                          <>
                            <Newspaper
                              aria-hidden="true"
                              className="size-3.5 text-primary"
                            />
                            報道・会見情報
                          </>
                        )}
                      </span>
                    </div>
                    <p className="whitespace-pre-line text-xs leading-relaxed text-mirai-text-secondary sm:text-sm">
                      {candidate.press_summary ||
                        "報道・会見に基づく整理情報は現在準備中です。"}
                    </p>
                    {candidate.press_sources.length > 0 && (
                      <ul className="space-y-1 border-t border-mirai-border pt-2">
                        {candidate.press_sources.map((src) => (
                          <li key={src.url}>
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex flex-wrap items-center gap-1 text-xs text-primary hover:underline"
                            >
                              <span>{src.title}</span>
                              {src.date && (
                                <span className="text-mirai-text-muted">
                                  （{src.date}）
                                </span>
                              )}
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

                  {/* 2. 本人回答枠（直接取材・アンケート） */}
                  <div className="space-y-2 rounded-xl border border-brand-accent bg-brand-light/20 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-mirai-text">
                        <MessageSquare
                          aria-hidden="true"
                          className="size-3.5 text-brand"
                        />
                        本人・事務所の回答情報
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getContactStatusBadgeClass(candidate.contact_status)}`}
                      >
                        {candidate.contact_status}
                      </span>
                    </div>
                    {candidate.contact_status === "回答済" ? (
                      <div className="space-y-2">
                        {candidate.direct_headline && (
                          <p className="text-sm font-semibold text-mirai-text">
                            {candidate.direct_headline}
                          </p>
                        )}
                        <dl className="space-y-2">
                          {ELECTION_DIRECT_QUESTIONS.map((q) => {
                            const ans = candidate.direct_answers[q.key];
                            if (!ans) return null;
                            return (
                              <div key={q.key} className="space-y-0.5">
                                <dt className="text-xs font-semibold text-mirai-text-muted">
                                  {q.label}
                                </dt>
                                <dd className="whitespace-pre-line text-xs leading-relaxed text-mirai-text sm:text-sm">
                                  {ans}
                                </dd>
                              </div>
                            );
                          })}
                        </dl>
                        {candidate.answered_at && (
                          <p className="text-[11px] text-mirai-text-muted">
                            回答日：{formatDate(candidate.answered_at)}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-mirai-text-secondary">
                        現在のステータス：{candidate.contact_status}
                        （回答が届き次第、原文のまま掲載します）
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 争点別比較テーブル */}
      {visibleCandidates.length > 0 && (
        <section aria-labelledby="issues-compare-heading" className="space-y-4">
          <div className="border-l-4 border-brand pl-3">
            <h2
              id="issues-compare-heading"
              className="text-xl font-bold text-mirai-text"
            >
              争点別の主張比較
            </h2>
            <p className="mt-1 text-xs text-mirai-text-secondary">
              報道・会見等から確認できた範囲で、各分野の主張を一覧で比較できます。
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-mirai-border bg-card shadow-xs">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-mirai-border bg-mirai-surface">
                  <th className="w-48 p-3.5 text-xs font-bold text-mirai-text">
                    争点分野
                  </th>
                  {visibleCandidates.map((candidate) => (
                    <th
                      key={candidate.id}
                      className="min-w-44 border-l border-mirai-border p-3.5 text-xs font-bold text-mirai-text"
                    >
                      {candidate.name}
                      {candidate.district && (
                        <span className="mt-0.5 block font-normal text-mirai-text-muted">
                          {candidate.district}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-mirai-border">
                {ELECTION_ISSUE_KEYS.map((issue) => (
                  <tr key={issue.key} className="align-top">
                    <th className="bg-mirai-surface/50 p-3.5 font-semibold text-mirai-text">
                      <span className="block text-xs sm:text-sm">
                        {issue.label}
                      </span>
                      <span className="mt-0.5 block text-[11px] font-normal text-mirai-text-muted">
                        {issue.description}
                      </span>
                    </th>
                    {visibleCandidates.map((candidate) => (
                      <td
                        key={`${issue.key}-${candidate.id}`}
                        className="border-l border-mirai-border p-3.5 text-xs leading-relaxed text-mirai-text-secondary sm:text-sm"
                      >
                        {candidate.issue_answers[issue.key] || "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
