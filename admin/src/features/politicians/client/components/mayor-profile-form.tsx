"use client";

import { resolveMayorPolicy } from "@mirai-gikai/shared/politicians/mayor-policy";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/config/site.config";
import {
  getMayorProfileFormValues,
  type MayorProfileContent,
  type MayorProfileInput,
  type MayorProfileRecord,
  parseMayorProfileForm,
} from "../../shared/utils/mayor-profile";

const fields = [
  { key: "name", label: "氏名", type: "text" },
  { key: "name_kana", label: "ふりがな", type: "text" },
  { key: "birth_date", label: "生年月日", type: "text" },
  { key: "start_date", label: "就任日", type: "date" },
  { key: "term_number", label: "期数", type: "number" },
  { key: "faction", label: "所属会派", type: "text" },
  { key: "image_url", label: "顔写真URL", type: "url" },
  {
    key: "official_url",
    label: `公式の${siteConfig.mayorLabel}室URL`,
    type: "url",
  },
  { key: "homepage", label: "個人公式HP URL", type: "url" },
  { key: "blog_url", label: "ブログURL", type: "url" },
  { key: "sns_x", label: "X（旧Twitter）URL", type: "url" },
  { key: "sns_instagram", label: "Instagram URL", type: "url" },
  { key: "sns_facebook", label: "Facebook URL", type: "url" },
  { key: "sns_youtube", label: "YouTube URL", type: "url" },
  { key: "sns_note", label: "note URL", type: "url" },
  { key: "sns_line", label: "LINE公式 URL", type: "url" },
] as const;

export function MayorProfileForm({
  initial,
  isCurrent = true,
  onSave,
  onUpload,
  onRestoreIncumbent,
  onRefresh,
}: {
  initial: MayorProfileRecord;
  isCurrent?: boolean;
  onSave: (input: MayorProfileInput) => Promise<{
    data?: MayorProfileRecord;
    error?: string;
    warning?: string;
  }>;
  onUpload?: (input: FormData) => Promise<{ url?: string; error?: string }>;
  onRestoreIncumbent?: (
    id: number
  ) => Promise<{ error?: string; warning?: string }>;
  onRefresh?: () => void;
}) {
  const [form, setForm] = useState(() => getMayorProfileFormValues(initial));
  const [saved, setSaved] = useState(initial);
  const [currentStatus, setCurrentStatus] = useState(isCurrent);
  const [preview, setPreview] = useState<MayorProfileContent | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const policy = resolveMayorPolicy(
    preview ?? {
      bio: null,
      policy_motto: null,
      policy_heading: null,
      policy_pillars: null,
    }
  );

  async function handleRestoreIncumbent() {
    if (!saved.id || !onRestoreIncumbent) return;
    setRestoring(true);
    setError("");
    setMessage("");
    try {
      const result = await onRestoreIncumbent(saved.id);
      if (result.error) {
        setError(result.error);
        return;
      }
      setCurrentStatus(true);
      setMessage("現職に戻しました。公開サイトの更新対象になりました。");
      setError(result.warning ?? "");
      onRefresh?.();
    } catch {
      setError("現職に戻せませんでした");
    } finally {
      setRestoring(false);
    }
  }

  function changeField(key: keyof typeof form, value: string) {
    setForm({ ...form, [key]: value });
    setPreview(null);
    setConfirmed(false);
    setMessage("");
  }

  async function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onUpload) return;
    setUploading(true);
    setError("");
    setMessage("");
    try {
      const formData = new FormData();
      formData.append("image", file);
      const result = await onUpload(formData);
      if (result.error || !result.url) {
        setError(result.error ?? "顔写真をアップロードできませんでした");
        return;
      }
      changeField("image_url", result.url);
      setMessage(
        "顔写真をアップロードしました。プレビューを確認して保存してください。"
      );
    } catch {
      setError("顔写真をアップロードできませんでした");
    } finally {
      setUploading(false);
    }
  }

  function showPreview() {
    const result = parseMayorProfileForm(form);
    setConfirmed(false);
    if (!result.success) {
      setError(result.error.issues.map((issue) => issue.message).join("、"));
      setPreview(null);
      return;
    }
    setError("");
    setPreview(result.data);
  }

  function resetForm() {
    setForm(getMayorProfileFormValues(saved));
    setPreview(null);
    setConfirmed(false);
    setError("");
    setMessage("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!preview || !confirmed) {
      setError("公式資料と保存前の表示を確認してください");
      return;
    }
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      const result = await onSave({
        id: saved.id || undefined,
        content: preview,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      if (!result.data) {
        setError(
          "保存結果を確認できませんでした。再読み込みして確認してください"
        );
        return;
      }
      setSaved(result.data);
      setForm(getMayorProfileFormValues(result.data));
      setPreview(null);
      setConfirmed(false);
      setMessage(
        saved.id
          ? `${siteConfig.mayorLabel}プロフィールを保存しました。公開サイトの更新対象になりました。`
          : "人物を登録しました。「交代と任期履歴」で就任を登録すると一覧に掲載されます。"
      );
      setError(result.warning ?? "");
    } catch (error) {
      console.error("Mayor profile form error:", error);
      setError(`${siteConfig.mayorLabel}プロフィールを保存できませんでした`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {saved.id > 0 && !currentStatus && onRestoreIncumbent && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm">
          <p>
            現在「非現職」として登録されています。誤って退任扱いにした場合などは「現職に戻す」で公開状態に戻せます。
          </p>
          <Button
            type="button"
            variant="outline"
            disabled={restoring || submitting}
            onClick={handleRestoreIncumbent}
          >
            {restoring ? "更新中..." : "現職に戻す"}
          </Button>
        </div>
      )}
      <fieldset
        disabled={submitting || uploading || restoring}
        className="space-y-5"
      >
        <div className="grid gap-4 md:grid-cols-2">
          {fields.map((field) => (
            <div className="space-y-2" key={field.key}>
              <Label htmlFor={`mayor-${field.key}`}>{field.label}</Label>
              <Input
                id={`mayor-${field.key}`}
                type={field.type}
                min={field.type === "number" ? 1 : undefined}
                step={field.type === "number" ? 1 : undefined}
                required={field.key === "name"}
                value={form[field.key]}
                onChange={(event) => changeField(field.key, event.target.value)}
              />
              {field.key === "image_url" && onUpload && (
                <div className="space-y-1">
                  <Label
                    htmlFor="mayor-image-upload"
                    className="text-xs text-muted-foreground"
                  >
                    顔写真ファイルをアップロード（PNG・JPEG・GIF・WebP /
                    5MB以下）
                  </Label>
                  <Input
                    id="mayor-image-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/gif,image/webp"
                    aria-label="顔写真をアップロード"
                    onChange={handleImageUpload}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          新規の人物はプロフィール登録だけでは現職・歴代の一覧に掲載されません。現職の切り替えや任期履歴は「交代と任期履歴」で確定してください。
        </p>
        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">
            基本方針・施策（任意・未入力は非表示）
          </h3>
          <div className="space-y-2">
            <Label htmlFor="mayor-policy-motto">基本方針</Label>
            <Input
              id="mayor-policy-motto"
              type="text"
              placeholder="例：安心・元気・未来創造"
              value={form.policy_motto}
              onChange={(event) =>
                changeField("policy_motto", event.target.value)
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mayor-policy-heading">
              施策・柱の見出し（空欄時は「まちづくりの○つの柱」）
            </Label>
            <Input
              id="mayor-policy-heading"
              type="text"
              placeholder="例：重点施策、県政の4つの柱"
              value={form.policy_heading}
              onChange={(event) =>
                changeField("policy_heading", event.target.value)
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mayor-policy-pillars">
              施策・柱の項目（1行に1項目・件数自由）
            </Label>
            <Textarea
              id="mayor-policy-pillars"
              rows={5}
              placeholder={
                "防災・福祉の充実\n地域経済の活性化\n未来へつながるまちづくり"
              }
              value={form.policy_pillars}
              onChange={(event) =>
                changeField("policy_pillars", event.target.value)
              }
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="mayor-bio">紹介文・経歴</Label>
          <Textarea
            id="mayor-bio"
            rows={12}
            value={form.bio}
            onChange={(event) => changeField("bio", event.target.value)}
          />
          <p className="text-sm text-muted-foreground">
            上の「基本方針・施策」欄が未入力の場合のみ、この紹介文から基本方針や柱を自動抽出します。下のプレビューで表示を確認できます。
          </p>
        </div>
        <Button type="button" variant="outline" onClick={showPreview}>
          保存前に表示を確認
        </Button>
        {preview && (
          <section
            aria-label={`保存前の${siteConfig.mayorLabel}プロフィール`}
            className="space-y-4 rounded-lg border bg-card p-5"
          >
            <div className="flex items-center gap-4">
              {preview.image_url && (
                <Image
                  src={preview.image_url}
                  alt="顔写真プレビュー"
                  width={96}
                  height={96}
                  unoptimized
                  className="size-24 rounded-full object-cover"
                />
              )}
              <div>
                <p className="text-sm">{preview.name_kana}</p>
                <h2 className="text-xl font-bold">{preview.name}</h2>
              </div>
            </div>
            <dl className="space-y-2 text-sm">
              <div>
                <dt>生年月日（年齢は公開時に自動計算）</dt>
                <dd>{preview.birth_date ?? "未設定"}</dd>
              </div>
              <div>
                <dt>就任日</dt>
                <dd>{preview.start_date ?? "未設定"}</dd>
              </div>
              <div>
                <dt>期数</dt>
                <dd>
                  {preview.term_number == null
                    ? "未設定"
                    : `${preview.term_number}期目`}
                </dd>
              </div>
              <div>
                <dt>所属会派</dt>
                <dd>{preview.faction ?? "未設定"}</dd>
              </div>
            </dl>
            <p className="whitespace-pre-wrap">{preview.bio}</p>
            {preview.official_url && (
              <a
                href={preview.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                {siteConfig.cityName}公式サイトの{siteConfig.mayorLabel}室を見る
              </a>
            )}
            <section
              aria-label="一覧カードの政策表示"
              className="space-y-2 border-t pt-4"
            >
              <h3 className="font-semibold">
                一覧カードの「{policy.heading ?? "基本方針・施策"}」
              </h3>
              {policy.motto || policy.pillars.length > 0 ? (
                <>
                  {policy.motto && <p>基本方針「{policy.motto}」</p>}
                  {policy.pillars.length > 0 && (
                    <ul className="list-disc pl-5">
                      {policy.pillars.map((pillar, index) => (
                        <li key={`${index}-${pillar}`}>{pillar}</li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <p>
                  基本方針・施策が設定されていないため、一覧カードには表示しません。
                </p>
              )}
            </section>
          </section>
        )}
        <div className="flex items-start gap-2">
          <Checkbox
            id="mayor-confirmed"
            checked={confirmed}
            disabled={!preview}
            onCheckedChange={(checked) => setConfirmed(checked === true)}
          />
          <Label htmlFor="mayor-confirmed">
            公式資料と表示、保存後の公開範囲を確認しました
          </Label>
        </div>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={resetForm}>
            変更を取り消す
          </Button>
          <Button type="submit" disabled={submitting || !preview || !confirmed}>
            {submitting
              ? "保存中..."
              : saved.id
                ? "変更を保存して公開"
                : "人物を登録（就任は別途）"}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
