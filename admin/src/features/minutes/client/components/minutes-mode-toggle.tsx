"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { saveMinutesMode } from "../../server/actions/save-minutes";

export function MinutesModeToggle({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [checked, setChecked] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCheckedChange(next: boolean | "indeterminate") {
    const nextValue = next === true;
    setError(null);
    setChecked(nextValue);
    startTransition(async () => {
      try {
        await saveMinutesMode(nextValue);
        router.refresh();
      } catch (err) {
        setChecked(!nextValue);
        setError(
          err instanceof Error
            ? err.message
            : "議事録モードの切り替えに失敗しました"
        );
      }
    });
  }

  return (
    <section className="rounded-lg border bg-card p-4 space-y-2">
      <div className="flex items-center gap-2">
        <Checkbox
          id="plenary-only-minutes-toggle"
          checked={checked}
          disabled={isPending}
          onCheckedChange={handleCheckedChange}
        />
        <Label
          htmlFor="plenary-only-minutes-toggle"
          className="font-semibold cursor-pointer"
        >
          本会議のみ（定例会・臨時会）モード
        </Label>
      </div>
      <p className="text-sm text-muted-foreground">
        有効にすると、会議区分の選択肢や公開サイトの議事録ページ・メニュー表示を「定例会」「臨時会」に切り替えられます。既存の「本会議」データもそのまま閲覧・編集できます。
      </p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
