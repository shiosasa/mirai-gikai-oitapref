"use client";

import type { Database } from "@mirai-gikai/supabase";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { EditField } from "@/features/content-management/client/components/edit-field";
import { SaveForm } from "@/features/content-management/client/components/save-form";
import {
  minutesDisplayMode,
  sessionInput,
  sessionMetadataInput,
} from "@/features/content-management/shared/utils/content-input";
import { saveSession } from "../../server/actions/save-minutes";
import { SessionMetadata } from "./session-metadata";

type Session = Database["public"]["Tables"]["meeting_sessions"]["Row"];
type DisplayMode = "text" | "pdf" | "both";

const DISPLAY_MODE_OPTIONS: readonly {
  value: DisplayMode;
  label: string;
  description: string;
}[] = [
  {
    value: "text",
    label: "本文を掲載する",
    description: "詳細議事録の原文テキストを画面上に掲載します。",
  },
  {
    value: "pdf",
    label: "公式PDFにリンクを貼る",
    description:
      "公開画面では本文を表示せず、公式議事録PDFへの外部リンクを掲載します（原文は内部・AI要約用に保存できます）。",
  },
  {
    value: "both",
    label: "本文と公式PDFリンクの両方を掲載する",
    description: "公式議事録PDFへのリンクと本文の両方を掲載します。",
  },
];

function resolveInitialMode(value: string | undefined): DisplayMode {
  const parsed = minutesDisplayMode.safeParse(value);
  return parsed.success ? parsed.data : "text";
}

export function SessionForm({
  meetingId,
  session,
}: {
  meetingId: number;
  session?: Session;
}) {
  const router = useRouter();
  const [displayMode, setDisplayMode] = useState<DisplayMode>(() =>
    resolveInitialMode(session?.minutes_display_mode)
  );
  const metadata = sessionMetadataInput.safeParse({
    attendees: session?.attendees ?? null,
    bills: session?.bills ?? null,
  });
  if (!metadata.success) {
    return (
      <p role="alert" className="text-destructive">
        出席者・議案データの形式を確認できませんでした。既存情報を失わないよう編集を停止しています。データの形式を確認してください。
      </p>
    );
  }
  const showPdfUrl = displayMode === "pdf" || displayMode === "both";

  return (
    <SaveForm
      label={session ? "議事録を保存" : "開催日と議事録を追加"}
      confirmMessage="この議事録には下書き状態がありません。原文・発言者・数字・議案との対応を確認済みですか？保存すると公開サイトに反映されます。"
      save={async (data) => {
        const rawMetadata = data.get("metadata");
        if (typeof rawMetadata !== "string")
          throw new Error("出席者・議案を読み取れませんでした");
        const entries = Object.fromEntries(data);
        const input = sessionInput.parse({
          ...entries,
          minutes_display_mode: displayMode,
          minutes_pdf_url:
            typeof entries.minutes_pdf_url === "string"
              ? entries.minutes_pdf_url
              : (session?.minutes_pdf_url ?? ""),
          content:
            typeof entries.content === "string"
              ? entries.content
              : (session?.content ?? ""),
          ...sessionMetadataInput.parse(JSON.parse(rawMetadata)),
        });
        const id = await saveSession(meetingId, session?.id ?? null, input);
        if (!session) router.push(`/minutes/${meetingId}/sessions/${id}`);
      }}
    >
      <EditField
        name="session_title"
        label="開催日の見出し"
        value={session?.session_title}
        required
      />
      <EditField
        name="date"
        label="開催日"
        type="date"
        value={session?.date}
        required
      />
      <EditField
        name="summary"
        label="かんたんな要約"
        value={session?.summary}
        multiline
      />
      <EditField
        name="detailed_summary"
        label="詳細な要約"
        value={session?.detailed_summary}
        multiline
        hint="未登録なら、公開画面ではかんたんな要約を残して準備中と表示します。"
      />
      <EditField
        name="decisions"
        label="決定事項"
        value={session?.decisions}
        multiline
      />
      <SessionMetadata initial={metadata.data} />
      <fieldset className="space-y-3 rounded-lg border p-4">
        <legend className="px-1 text-sm font-medium">
          詳細議事録の掲載方法
        </legend>
        <div className="space-y-2">
          {DISPLAY_MODE_OPTIONS.map((option) => (
            <Label
              key={option.value}
              className="flex cursor-pointer items-start gap-3 rounded-md border p-3 font-normal hover:bg-muted/50"
            >
              <input
                type="radio"
                name="minutes_display_mode"
                value={option.value}
                checked={displayMode === option.value}
                onChange={() => setDisplayMode(option.value)}
                className="mt-1"
              />
              <span className="space-y-0.5">
                <span className="block text-sm font-medium">
                  {option.label}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {option.description}
                </span>
              </span>
            </Label>
          ))}
        </div>
        {showPdfUrl && (
          <EditField
            name="minutes_pdf_url"
            label="公式議事録PDFのURL"
            type="url"
            value={session?.minutes_pdf_url}
            required
            hint="自治体公式サイトの議事録PDF URL（https://...）を入力してください。"
          />
        )}
        <EditField
          name="content"
          label="詳細議事録（原文）"
          value={session?.content}
          multiline
          hint={
            displayMode === "pdf"
              ? "公開画面では公式PDFリンクのみを表示し、この本文は表示しません（AI要約や検索・内部管理用に保存できます）。"
              : "原文の意味は変えず、段落などの整形に留めてください。空なら公開画面では更新中と表示されます。"
          }
        />
      </fieldset>
    </SaveForm>
  );
}
