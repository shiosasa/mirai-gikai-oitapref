"use client";

import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  MessageSquareQuote,
} from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  toggleElectionReportFeaturedAction,
  updateElectionReportAdminVisibilityAction,
} from "../../server/actions/election-actions";
import type {
  AdminElectionReportItem,
  AdminElectionSetting,
} from "../../shared/types/election";

type Props = {
  setting: AdminElectionSetting;
  initialReports: AdminElectionReportItem[];
};

export function ElectionReportsClient({ setting, initialReports }: Props) {
  const [reports, setReports] =
    useState<AdminElectionReportItem[]>(initialReports);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleToggleAdminPublic(item: AdminElectionReportItem) {
    const next = !item.isPublicByAdmin;
    setFeedback(null);
    startTransition(async () => {
      const res = await updateElectionReportAdminVisibilityAction(
        setting.slug,
        item.reportId,
        next
      );
      if (res.error) {
        setFeedback({ type: "error", message: res.error });
        return;
      }
      setReports((prev) =>
        prev.map((r) =>
          r.reportId === item.reportId
            ? {
                ...r,
                isPublicByAdmin: next,
                featuredAt: next ? r.featuredAt : null,
              }
            : r
        )
      );
      setFeedback({
        type: "success",
        message: next
          ? "管理者公開を承認しました。"
          : "管理者公開を取り消しました。",
      });
    });
  }

  function handleToggleFeatured(item: AdminElectionReportItem) {
    const next = !item.featuredAt;
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleElectionReportFeaturedAction(
        setting.slug,
        item.reportId,
        next
      );
      if (res.error) {
        setFeedback({ type: "error", message: res.error });
        return;
      }
      setReports((prev) =>
        prev.map((r) =>
          r.reportId === item.reportId
            ? { ...r, featuredAt: next ? new Date().toISOString() : null }
            : r
        )
      );
      setFeedback({
        type: "success",
        message: next
          ? "特設ページの「みんなの生の声」に掲載しました。"
          : "「みんなの生の声」から掲載を解除しました。",
      });
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/elections"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            選挙特設ページ管理に戻る
          </Link>
          <h1 className="mt-2 text-2xl font-bold">
            {setting.title}：「みんなの生の声」・回答レポート管理
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            本人同意がある回答について、管理者公開の承認および特設ページ「みんなの生の声」への掲載を設定します（全
            {reports.length}件）。
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-red-300 bg-red-50 text-red-900"
              : "border-emerald-300 bg-emerald-50 text-emerald-900"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {reports.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
          まだ回答レポートがありません。
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((item) => {
            const isExpanded = expandedId === item.reportId;
            return (
              <div
                key={item.reportId}
                className="rounded-xl border bg-card p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          item.isPublicByUser
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {item.isPublicByUser
                          ? "本人公開同意あり"
                          : "本人非公開"}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          item.isPublicByAdmin
                            ? "bg-blue-100 text-blue-800"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {item.isPublicByAdmin
                          ? "管理者承認済み"
                          : "管理者未承認"}
                      </span>
                      {item.featuredAt && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 font-semibold text-primary-foreground">
                          <MessageSquareQuote className="size-3" />
                          生の声掲載中
                        </span>
                      )}
                      {item.nickname && (
                        <span className="text-muted-foreground">
                          回答者：{item.nickname}
                        </span>
                      )}
                      <span className="text-muted-foreground">
                        {new Date(item.startedAt).toLocaleString("ja-JP")}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-foreground">
                      {item.summary || "（要約なし）"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={item.isPublicByAdmin ? "outline" : "default"}
                      disabled={isPending}
                      onClick={() => handleToggleAdminPublic(item)}
                    >
                      {item.isPublicByAdmin ? (
                        <>
                          <EyeOff className="mr-1 size-3.5" />
                          管理者承認を取り消す
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="mr-1 size-3.5" />
                          管理者公開を承認する
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={item.featuredAt ? "destructive" : "outline"}
                      disabled={
                        isPending ||
                        (!item.featuredAt &&
                          (!item.isPublicByUser ||
                            !item.isPublicByAdmin ||
                            !item.summary?.trim()))
                      }
                      onClick={() => handleToggleFeatured(item)}
                    >
                      {item.featuredAt ? (
                        <>
                          <EyeOff className="mr-1 size-3.5" />
                          生の声から外す
                        </>
                      ) : (
                        <>
                          <Eye className="mr-1 size-3.5" />
                          みんなの生の声に掲載する
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : item.reportId)
                      }
                    >
                      {isExpanded
                        ? "やり取りを閉じる"
                        : `やり取り全文を見る（${item.messages.length}件）`}
                    </Button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="space-y-2 border-t pt-4">
                    {item.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-lg p-3 text-sm ${
                          msg.role === "assistant"
                            ? "bg-muted/50"
                            : "bg-primary/5 border"
                        }`}
                      >
                        <p className="mb-1 text-xs font-semibold text-muted-foreground">
                          {msg.role === "assistant" ? "AI" : "回答者"}
                        </p>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
