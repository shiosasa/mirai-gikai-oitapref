"use client";

import {
  DEFAULT_ELECTION_POLICY_NOTE,
  ELECTION_CANDIDATE_STATUSES,
  ELECTION_CONTACT_STATUSES,
  ELECTION_DIRECT_QUESTIONS,
  ELECTION_RESULTS,
  ELECTION_SOCIAL_LINK_TYPES,
  ELECTION_SOURCE_CATEGORIES,
  type ElectionIssueField,
  type ElectionResult,
  OITA_PREF_DISTRICTS,
} from "@mirai-gikai/shared/elections/election-constants";
import {
  type ElectionPressSource,
  type ElectionSocialLink,
  formatVoteCountJa,
  getElectionResultBadgeLabel,
  resolveEffectiveIssueFields,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/elections/election-utils";
import {
  Edit,
  Eye,
  EyeOff,
  Loader2,
  MessageSquare,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  deleteElectionCandidateAction,
  loadElectionCandidatesAction,
  loadElectionInterviewConfigAction,
  saveElectionCandidateAction,
  saveElectionSettingAction,
  toggleElectionInterviewAction,
  uploadCandidateAvatarAction,
} from "../../server/actions/election-actions";
import type {
  AdminElectionCandidate,
  AdminElectionInterviewConfig,
  AdminElectionSetting,
} from "../../shared/types/election";

type Props = {
  initialSettings: AdminElectionSetting[];
  initialCandidates: AdminElectionCandidate[];
  initialInterviewConfig?: AdminElectionInterviewConfig | null;
};

type EditorTab = "basic" | "social" | "ai" | "direct";

function createEmptySetting(): Omit<
  AdminElectionSetting,
  "id" | "created_at" | "updated_at"
> & { id?: string } {
  return {
    slug: "",
    title: "",
    is_published: false,
    show_on_top: false,
    notice_date: null,
    early_voting_start: null,
    early_voting_end: null,
    voting_date: null,
    policy_note: DEFAULT_ELECTION_POLICY_NOTE,
    issue_fields: [],
  };
}

function createEmptyCandidate(setting: AdminElectionSetting): Omit<
  AdminElectionCandidate,
  "id" | "created_at" | "updated_at"
> & {
  id?: string;
} {
  return {
    election_id: setting.id,
    election_slug: setting.slug,
    district: null,
    name: "",
    kana: "",
    age: null,
    status: "新人",
    party_support: "無所属",
    profile_summary: "",
    policy_tags: [],
    avatar_url: null,
    social_links: [],
    source_category: "press",
    gazette_url: null,
    gazette_published_at: null,
    press_summary: "",
    press_sources: [],
    is_ai_summarized: false,
    issue_answers: {},
    contact_status: "未依頼",
    direct_headline: "",
    direct_answers: {},
    answered_at: null,
    official_url: null,
    sns_url: null,
    source_note: null,
    election_result: "none",
    vote_count: null,
    is_published: false,
  };
}

export function ElectionManagerClient({
  initialSettings,
  initialCandidates,
  initialInterviewConfig = null,
}: Props) {
  const [settings, setSettings] =
    useState<AdminElectionSetting[]>(initialSettings);
  const [selectedElectionId, setSelectedElectionId] = useState<string>(
    initialSettings[0]?.id ?? ""
  );
  const [settingDraft, setSettingDraft] = useState<
    ReturnType<typeof createEmptySetting> | AdminElectionSetting
  >(initialSettings[0] ?? createEmptySetting());
  const [isCreatingSetting, setIsCreatingSetting] = useState(
    initialSettings.length === 0
  );
  const [interviewConfig, setInterviewConfig] =
    useState<AdminElectionInterviewConfig | null>(initialInterviewConfig);

  const [candidates, setCandidates] = useState<AdminElectionCandidate[]>(
    sortCandidatesByKana(initialCandidates)
  );
  const [editingCandidate, setEditingCandidate] = useState<
    ReturnType<typeof createEmptyCandidate> | AdminElectionCandidate | null
  >(null);
  const [activeTab, setActiveTab] = useState<EditorTab>("basic");
  const [policyTagsText, setPolicyTagsText] = useState("");
  const [aiPressText, setAiPressText] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(null);

  const [isPending, startTransition] = useTransition();
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const effectiveIssueFields = resolveEffectiveIssueFields(
    settingDraft.issue_fields
  );

  async function handleSelectElection(electionId: string) {
    setSelectedElectionId(electionId);
    setIsCreatingSetting(false);
    setEditingCandidate(null);
    setFeedback(null);
    const found = settings.find((s) => s.id === electionId);
    if (found) {
      setSettingDraft(found);
      startTransition(async () => {
        const [list, config] = await Promise.all([
          loadElectionCandidatesAction(electionId),
          loadElectionInterviewConfigAction(electionId),
        ]);
        setCandidates(sortCandidatesByKana(list));
        setInterviewConfig(config);
      });
    }
  }

  function handleToggleElectionInterview(enabled: boolean) {
    if (!selectedElectionId) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleElectionInterviewAction(
        selectedElectionId,
        settingDraft.title || "選挙",
        enabled
      );
      if (res.error) {
        setFeedback({ type: "error", message: res.error });
        return;
      }
      if (res.data) {
        setInterviewConfig(res.data);
      }
      setFeedback({
        type: res.warning ? "warning" : "success",
        message:
          res.warning ??
          (enabled
            ? "匿名AIインタビューを公開にしました。"
            : "匿名AIインタビューを非公開にしました。"),
      });
    });
  }

  function handleStartNewElection() {
    setIsCreatingSetting(true);
    setEditingCandidate(null);
    setSettingDraft(createEmptySetting());
    setFeedback(null);
  }

  function handleSaveSetting() {
    setFeedback(null);
    startTransition(async () => {
      const res = await saveElectionSettingAction(settingDraft);
      if (res.error) {
        setFeedback({ type: "error", message: res.error });
        return;
      }
      if (res.data) {
        const saved = res.data;
        setSettings((prev) => {
          const exists = prev.some((s) => s.id === saved.id);
          return exists
            ? prev.map((s) => (s.id === saved.id ? saved : s))
            : [...prev, saved];
        });
        setSelectedElectionId(saved.id);
        setSettingDraft(saved);
        setIsCreatingSetting(false);
        if (isCreatingSetting) {
          setCandidates([]);
        }
        setFeedback({
          type: res.warning ? "warning" : "success",
          message: res.warning ?? "選挙設定を保存しました。",
        });
      }
    });
  }

  function openNewCandidate() {
    const activeSetting = settings.find((s) => s.id === selectedElectionId);
    if (!activeSetting) return;
    setEditingCandidate(createEmptyCandidate(activeSetting));
    setPolicyTagsText("");
    setAiPressText("");
    setActiveTab("basic");
    setFeedback(null);
  }

  function openEditCandidate(candidate: AdminElectionCandidate) {
    setEditingCandidate({ ...candidate });
    setPolicyTagsText(candidate.policy_tags.join("、"));
    setAiPressText("");
    setActiveTab("basic");
    setFeedback(null);
  }

  function handleSaveCandidate() {
    if (!editingCandidate) return;
    setFeedback(null);
    const parsedTags = policyTagsText
      .split(/[、,\n]/)
      .map((t) => t.trim())
      .filter(Boolean);

    startTransition(async () => {
      const res = await saveElectionCandidateAction({
        ...editingCandidate,
        policy_tags: parsedTags,
      });
      if (res.error) {
        setFeedback({ type: "error", message: res.error });
        return;
      }
      if (res.data) {
        const saved = res.data;
        setCandidates((prev) => {
          const exists = prev.some((c) => c.id === saved.id);
          const next = exists
            ? prev.map((c) => (c.id === saved.id ? saved : c))
            : [...prev, saved];
          return sortCandidatesByKana(next);
        });
        setEditingCandidate(null);
        setFeedback({
          type: res.warning ? "warning" : "success",
          message: res.warning ?? "立候補予定者を保存しました。",
        });
      }
    });
  }

  function handleToggleCandidatePublish(candidate: AdminElectionCandidate) {
    setFeedback(null);
    startTransition(async () => {
      const res = await saveElectionCandidateAction({
        ...candidate,
        is_published: !candidate.is_published,
      });
      if (res.error) {
        setFeedback({ type: "error", message: res.error });
        return;
      }
      if (res.data) {
        const saved = res.data;
        setCandidates((prev) =>
          sortCandidatesByKana(prev.map((c) => (c.id === saved.id ? saved : c)))
        );
        setFeedback({
          type: res.warning ? "warning" : "success",
          message:
            res.warning ??
            `${saved.name}を${saved.is_published ? "公開" : "非公開"}にしました。`,
        });
      }
    });
  }

  function handleDeleteCandidate(candidate: AdminElectionCandidate) {
    if (!window.confirm(`${candidate.name} を削除してもよろしいですか？`)) {
      return;
    }
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteElectionCandidateAction(candidate.id);
      if (res.error) {
        setFeedback({ type: "error", message: res.error });
        return;
      }
      setCandidates((prev) => prev.filter((c) => c.id !== candidate.id));
      if (editingCandidate?.id === candidate.id) {
        setEditingCandidate(null);
      }
      setFeedback({
        type: "success",
        message: `${candidate.name} を削除しました。`,
      });
    });
  }

  async function handleAvatarUpload(file: File | undefined) {
    if (!file || !editingCandidate) return;
    setIsUploadingAvatar(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadCandidateAvatarAction(formData);
      if (res.error) {
        setFeedback({ type: "error", message: res.error });
        return;
      }
      if (res.url) {
        setEditingCandidate({ ...editingCandidate, avatar_url: res.url });
        setFeedback({
          type: "success",
          message: "似顔絵画像をアップロードしました（「保存」で確定します）。",
        });
      }
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  async function handleGenerateAiDraft() {
    if (!editingCandidate) return;
    if (!editingCandidate.name.trim()) {
      setFeedback({
        type: "error",
        message: "基本情報タブで氏名を先に入力してください。",
      });
      return;
    }
    if (!aiPressText.trim()) {
      setFeedback({
        type: "error",
        message: "会見・報道テキストを入力してください。",
      });
      return;
    }

    setIsGeneratingAi(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/election/summarize-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateName: editingCandidate.name,
          district: editingCandidate.district ?? undefined,
          pressText: aiPressText,
          sourceUrls: editingCandidate.press_sources.map((s) => s.url),
          issueFields: effectiveIssueFields,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: json.error || "AI下書きの生成に失敗しました。",
        });
        return;
      }
      const draft = json.draft;
      setEditingCandidate({
        ...editingCandidate,
        profile_summary:
          editingCandidate.profile_summary || draft.profile_summary || "",
        press_summary: draft.press_summary || "",
        is_ai_summarized: true,
        issue_answers: {
          ...editingCandidate.issue_answers,
          ...(draft.issue_answers ?? {}),
        },
      });
      if (!policyTagsText.trim() && Array.isArray(draft.policy_tags)) {
        setPolicyTagsText(draft.policy_tags.join("、"));
      }
      setFeedback({
        type: "success",
        message:
          "AI要約下書きを反映しました。内容と出典を確認してから保存してください。",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "AI要約下書きの生成中に通信エラーが発生しました。",
      });
    } finally {
      setIsGeneratingAi(false);
    }
  }

  function addSocialLink() {
    if (!editingCandidate) return;
    const next: ElectionSocialLink[] = [
      ...editingCandidate.social_links,
      { type: "official", url: "", label: "" },
    ];
    setEditingCandidate({ ...editingCandidate, social_links: next });
  }

  function updateSocialLink(index: number, patch: Partial<ElectionSocialLink>) {
    if (!editingCandidate) return;
    const next = editingCandidate.social_links.map((item, i) =>
      i === index ? { ...item, ...patch } : item
    );
    setEditingCandidate({ ...editingCandidate, social_links: next });
  }

  function removeSocialLink(index: number) {
    if (!editingCandidate) return;
    const next = editingCandidate.social_links.filter((_, i) => i !== index);
    setEditingCandidate({ ...editingCandidate, social_links: next });
  }

  function addPressSource() {
    if (!editingCandidate) return;
    const next: ElectionPressSource[] = [
      ...editingCandidate.press_sources,
      { title: "", url: "", date: "" },
    ];
    setEditingCandidate({ ...editingCandidate, press_sources: next });
  }

  function updatePressSource(
    index: number,
    patch: Partial<ElectionPressSource>
  ) {
    if (!editingCandidate) return;
    const next = editingCandidate.press_sources.map((item, i) =>
      i === index ? { ...item, ...patch } : item
    );
    setEditingCandidate({ ...editingCandidate, press_sources: next });
  }

  function removePressSource(index: number) {
    if (!editingCandidate) return;
    const next = editingCandidate.press_sources.filter((_, i) => i !== index);
    setEditingCandidate({ ...editingCandidate, press_sources: next });
  }

  function addIssueField() {
    const next: ElectionIssueField[] = [
      ...settingDraft.issue_fields,
      { key: "", label: "" },
    ];
    setSettingDraft({ ...settingDraft, issue_fields: next });
  }

  function updateIssueField(index: number, patch: Partial<ElectionIssueField>) {
    const next = settingDraft.issue_fields.map((item, i) =>
      i === index ? { ...item, ...patch } : item
    );
    setSettingDraft({ ...settingDraft, issue_fields: next });
  }

  function removeIssueField(index: number) {
    const next = settingDraft.issue_fields.filter((_, i) => i !== index);
    setSettingDraft({ ...settingDraft, issue_fields: next });
  }

  return (
    <div className="space-y-8">
      {/* フィードバック */}
      {feedback && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : feedback.type === "warning"
                ? "border-amber-300 bg-amber-50 text-amber-900"
                : "border-emerald-300 bg-emerald-50 text-emerald-900"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* 選挙の選択・新規作成 */}
      <section className="rounded-xl border bg-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="election-select"
              className="text-sm font-semibold text-foreground"
            >
              管理対象の選挙：
            </label>
            <select
              id="election-select"
              value={isCreatingSetting ? "__new__" : selectedElectionId}
              onChange={(e) => {
                if (e.target.value === "__new__") {
                  handleStartNewElection();
                } else {
                  handleSelectElection(e.target.value);
                }
              }}
              className="rounded-md border bg-background px-3 py-2 text-sm"
            >
              {settings.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}（{s.is_published ? "公開中" : "非公開"}）
                </option>
              ))}
              {isCreatingSetting && (
                <option value="__new__">（新規選挙設定）</option>
              )}
            </select>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleStartNewElection}
          >
            <Plus className="mr-1 size-4" />
            新規選挙を追加
          </Button>
        </div>

        {/* 選挙設定フォーム */}
        <div className="grid gap-4 border-t pt-5 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="setting-title" className="text-xs font-semibold">
              選挙タイトル
            </label>
            <input
              id="setting-title"
              type="text"
              value={settingDraft.title}
              onChange={(e) =>
                setSettingDraft({ ...settingDraft, title: e.target.value })
              }
              placeholder="例：2027年 大分県知事選挙"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="setting-slug" className="text-xs font-semibold">
              URLスラッグ（半角英小文字・数字・ハイフン）
            </label>
            <input
              id="setting-slug"
              type="text"
              value={settingDraft.slug}
              onChange={(e) =>
                setSettingDraft({ ...settingDraft, slug: e.target.value })
              }
              placeholder="例：oita-pref-governor-2027"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="setting-notice" className="text-xs font-semibold">
              告示日
            </label>
            <input
              id="setting-notice"
              type="date"
              value={settingDraft.notice_date ?? ""}
              onChange={(e) =>
                setSettingDraft({
                  ...settingDraft,
                  notice_date: e.target.value || null,
                })
              }
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="setting-voting" className="text-xs font-semibold">
              投開票日
            </label>
            <input
              id="setting-voting"
              type="date"
              value={settingDraft.voting_date ?? ""}
              onChange={(e) =>
                setSettingDraft({
                  ...settingDraft,
                  voting_date: e.target.value || null,
                })
              }
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="setting-early-start"
              className="text-xs font-semibold"
            >
              期日前投票 開始日
            </label>
            <input
              id="setting-early-start"
              type="date"
              value={settingDraft.early_voting_start ?? ""}
              onChange={(e) =>
                setSettingDraft({
                  ...settingDraft,
                  early_voting_start: e.target.value || null,
                })
              }
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="setting-early-end"
              className="text-xs font-semibold"
            >
              期日前投票 終了日
            </label>
            <input
              id="setting-early-end"
              type="date"
              value={settingDraft.early_voting_end ?? ""}
              onChange={(e) =>
                setSettingDraft({
                  ...settingDraft,
                  early_voting_end: e.target.value || null,
                })
              }
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label htmlFor="setting-policy" className="text-xs font-semibold">
              掲載基準・ルール文面・似顔絵の扱い
            </label>
            <textarea
              id="setting-policy"
              rows={3}
              value={settingDraft.policy_note}
              onChange={(e) =>
                setSettingDraft({
                  ...settingDraft,
                  policy_note: e.target.value,
                })
              }
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          {/* 争点比較項目の動的設定 */}
          <div className="space-y-3 border-t pt-4 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold">
                  争点比較項目（空の場合はデフォルト4分野を表示）
                </p>
                <p className="text-[11px] text-muted-foreground">
                  ここで設定した項目が、立候補予定者の編集フォームと公開ページに自動反映されます。
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addIssueField}
              >
                <Plus className="mr-1 size-3.5" />
                争点項目を追加
              </Button>
            </div>
            {settingDraft.issue_fields.map((field, index) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: 編集中の動的リストは順序操作のみでインデックスが安定している
                key={`issue-field-${index}`}
                className="grid gap-2 rounded-lg border p-3 md:grid-cols-[200px_1fr_auto]"
              >
                <input
                  type="text"
                  value={field.key}
                  onChange={(e) =>
                    updateIssueField(index, { key: e.target.value })
                  }
                  placeholder="キー（例: childcare_education）"
                  className="rounded-md border bg-background px-2 py-1.5 text-sm"
                />
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) =>
                    updateIssueField(index, { label: e.target.value })
                  }
                  placeholder="表示ラベル（例: 子育て・教育）"
                  className="rounded-md border bg-background px-2 py-1.5 text-sm"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => removeIssueField(index)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-6 md:col-span-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={settingDraft.is_published}
                onChange={(e) =>
                  setSettingDraft({
                    ...settingDraft,
                    is_published: e.target.checked,
                  })
                }
              />
              特設ページを公開する（OFF時は直アクセスで「準備中」表示）
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={settingDraft.show_on_top}
                onChange={(e) =>
                  setSettingDraft({
                    ...settingDraft,
                    show_on_top: e.target.checked,
                  })
                }
              />
              トップページに特設バナーを表示する
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="button"
            onClick={handleSaveSetting}
            disabled={isPending}
          >
            <Save className="mr-1.5 size-4" />
            選挙設定を保存
          </Button>
        </div>

        {/* 匿名AIインタビュー（みんなの生の声）設定カード */}
        {!isCreatingSetting && selectedElectionId && settingDraft.slug && (
          <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <MessageSquare className="size-4 text-primary" />
                  <h3 className="text-sm font-bold">
                    匿名AIインタビュー（みんなの生の声）
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      interviewConfig?.status === "public"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {interviewConfig?.status === "public"
                      ? "公開中"
                      : interviewConfig
                        ? "非公開"
                        : "未設定"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  オンにすると一括回答モード（bulk）と初期4問でAIインタビューを公開します。
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={
                    interviewConfig?.status === "public" ? "outline" : "default"
                  }
                  disabled={isPending}
                  onClick={() =>
                    handleToggleElectionInterview(
                      interviewConfig?.status !== "public"
                    )
                  }
                >
                  {interviewConfig?.status === "public" ? (
                    <>
                      <EyeOff className="mr-1 size-3.5" />
                      非公開にする
                    </>
                  ) : (
                    <>
                      <Eye className="mr-1 size-3.5" />
                      公開をオンにする
                    </>
                  )}
                </Button>
                <Link href={`/election/${settingDraft.slug}/interview/edit`}>
                  <Button type="button" size="sm" variant="outline">
                    質問・インタビュー内容を編集 →
                  </Button>
                </Link>
                <Link href={`/election/${settingDraft.slug}/reports`}>
                  <Button type="button" size="sm" variant="outline">
                    「みんなの生の声」・回答レポート管理 →
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 立候補予定者管理（既存選挙が選択されているとき） */}
      {!isCreatingSetting && selectedElectionId && (
        <section className="rounded-xl border bg-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">
                立候補予定者一覧（{candidates.length}名・五十音順）
              </h2>
              <p className="text-xs text-muted-foreground">
                公開画面でも同じふりがな五十音順で表示されます。
              </p>
            </div>
            <Button type="button" onClick={openNewCandidate}>
              <Plus className="mr-1.5 size-4" />
              立候補予定者を追加
            </Button>
          </div>

          {candidates.length === 0 ? (
            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              まだ立候補予定者が登録されていません。
            </p>
          ) : (
            <div className="divide-y rounded-lg border">
              {candidates.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{c.name}</span>
                      <span className="text-xs text-muted-foreground">
                        （{c.kana}）
                      </span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                        {c.status}
                      </span>
                      {c.district && (
                        <span className="rounded-full border px-2 py-0.5 text-xs">
                          {c.district}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          c.is_published
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {c.is_published ? "公開中" : "非公開"}
                      </span>
                      <span className="rounded-full border px-2 py-0.5 text-xs">
                        回答：{c.contact_status}
                      </span>
                      {getElectionResultBadgeLabel(c.election_result) && (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                          {getElectionResultBadgeLabel(c.election_result)}
                        </span>
                      )}
                      {formatVoteCountJa(c.vote_count) && (
                        <span className="rounded-full border px-2 py-0.5 text-xs font-medium">
                          {formatVoteCountJa(c.vote_count)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      推薦・支持：{c.party_support || "未発表"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleCandidatePublish(c)}
                      disabled={isPending}
                    >
                      {c.is_published ? (
                        <>
                          <EyeOff className="mr-1 size-3.5" />
                          非公開にする
                        </>
                      ) : (
                        <>
                          <Eye className="mr-1 size-3.5" />
                          公開する
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditCandidate(c)}
                    >
                      <Edit className="mr-1 size-3.5" />
                      編集
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteCandidate(c)}
                      disabled={isPending}
                    >
                      <Trash2 className="mr-1 size-3.5" />
                      削除
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 立候補予定者 編集フォーム（4タブ構成） */}
      {editingCandidate && (
        <section className="rounded-xl border-2 border-primary/30 bg-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold">
              {editingCandidate.id
                ? `${editingCandidate.name || "立候補予定者"} の編集`
                : "新規 立候補予定者の登録"}
            </h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditingCandidate(null)}
            >
              閉じる
            </Button>
          </div>

          {/* 4タブナビゲーション */}
          <div className="flex flex-wrap gap-2 border-b pb-3">
            {(
              [
                ["basic", "1. 基本情報"],
                ["social", "2. SNS・公式リンク"],
                ["ai", "3. AI要約（報道・会見）"],
                ["direct", "4. 本人回答（取材・アンケート）"],
              ] as const
            ).map(([key, label]) => (
              <Button
                key={key}
                type="button"
                size="sm"
                variant={activeTab === key ? "default" : "outline"}
                onClick={() => setActiveTab(key)}
              >
                {label}
              </Button>
            ))}
          </div>

          {/* Tab 1: 基本情報 */}
          {activeTab === "basic" && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="candidate-name"
                  className="text-xs font-semibold"
                >
                  氏名（必須）
                </label>
                <input
                  id="candidate-name"
                  type="text"
                  value={editingCandidate.name}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      name: e.target.value,
                    })
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="candidate-kana"
                  className="text-xs font-semibold"
                >
                  ふりがな（必須・五十音順ソート用）
                </label>
                <input
                  id="candidate-kana"
                  type="text"
                  value={editingCandidate.kana}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      kana: e.target.value,
                    })
                  }
                  placeholder="例：おおいた たろう"
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="candidate-age"
                  className="text-xs font-semibold"
                >
                  年齢
                </label>
                <input
                  id="candidate-age"
                  type="number"
                  value={editingCandidate.age ?? ""}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      age: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="candidate-status"
                  className="text-xs font-semibold"
                >
                  区分
                </label>
                <select
                  id="candidate-status"
                  value={editingCandidate.status}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      status: e.target
                        .value as AdminElectionCandidate["status"],
                    })
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  {ELECTION_CANDIDATE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="candidate-district"
                  className="text-xs font-semibold"
                >
                  選挙区（県議選等のみ入力。知事選など全県1区は空欄）
                </label>
                <input
                  id="candidate-district"
                  type="text"
                  list="oita-districts-list"
                  value={editingCandidate.district ?? ""}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      district: e.target.value || null,
                    })
                  }
                  placeholder="例：大分市"
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
                <datalist id="oita-districts-list">
                  {OITA_PREF_DISTRICTS.map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="candidate-party"
                  className="text-xs font-semibold"
                >
                  政党推薦・支持状況
                </label>
                <input
                  id="candidate-party"
                  type="text"
                  value={editingCandidate.party_support}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      party_support: e.target.value,
                    })
                  }
                  placeholder="例：無所属 / 未発表"
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="candidate-election-result"
                  className="text-xs font-semibold"
                >
                  開票結果・当選区分（任意・落選表記なし）
                </label>
                <select
                  id="candidate-election-result"
                  value={editingCandidate.election_result}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      election_result: e.target.value as ElectionResult,
                    })
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  {ELECTION_RESULTS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="candidate-vote-count"
                  className="text-xs font-semibold"
                >
                  得票数（任意・未入力なら公開画面では非表示）
                </label>
                <input
                  id="candidate-vote-count"
                  type="number"
                  min={0}
                  step={1}
                  value={editingCandidate.vote_count ?? ""}
                  onChange={(e) => {
                    const raw = e.target.value.trim();
                    if (!raw) {
                      setEditingCandidate({
                        ...editingCandidate,
                        vote_count: null,
                      });
                      return;
                    }
                    const parsed = Number(raw);
                    setEditingCandidate({
                      ...editingCandidate,
                      vote_count:
                        Number.isInteger(parsed) && parsed >= 0 ? parsed : null,
                    });
                  }}
                  placeholder="例：123456"
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label
                  htmlFor="candidate-profile"
                  className="text-xs font-semibold"
                >
                  主な経歴（3行程度）
                </label>
                <textarea
                  id="candidate-profile"
                  rows={3}
                  value={editingCandidate.profile_summary}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      profile_summary: e.target.value,
                    })
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label
                  htmlFor="candidate-tags"
                  className="text-xs font-semibold"
                >
                  主な主張・キーワード（読点「、」またはカンマ区切り）
                </label>
                <input
                  id="candidate-tags"
                  type="text"
                  value={policyTagsText}
                  onChange={(e) => setPolicyTagsText(e.target.value)}
                  placeholder="例：子育て支援、地域医療、防災強化"
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label
                  htmlFor="candidate-avatar"
                  className="text-xs font-semibold"
                >
                  似顔絵画像URL（空欄時は「似顔絵作成中」表示）
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id="candidate-avatar"
                    type="url"
                    value={editingCandidate.avatar_url ?? ""}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        avatar_url: e.target.value || null,
                      })
                    }
                    placeholder="https://..."
                    className="min-w-64 flex-1 rounded-md border bg-background px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-3 py-2 text-xs font-semibold hover:bg-muted">
                    {isUploadingAvatar ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    画像アップロード
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="sr-only"
                      onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={editingCandidate.is_published}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        is_published: e.target.checked,
                      })
                    }
                  />
                  この立候補予定者カードを公開する
                </label>
              </div>
            </div>
          )}

          {/* Tab 2: SNS・公式リンク */}
          {activeTab === "social" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  公式サイト・SNSリンクを動的に追加・削除できます。
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addSocialLink}
                >
                  <Plus className="mr-1 size-3.5" />
                  リンクを追加
                </Button>
              </div>
              {editingCandidate.social_links.map((link, index) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: 編集中の動的リストは順序操作のみでインデックスが安定している
                  key={`social-${index}`}
                  className="grid gap-2 rounded-lg border p-3 md:grid-cols-[160px_1fr_180px_auto]"
                >
                  <select
                    value={link.type}
                    onChange={(e) =>
                      updateSocialLink(index, {
                        type: e.target.value as ElectionSocialLink["type"],
                      })
                    }
                    className="rounded-md border bg-background px-2 py-1.5 text-sm"
                  >
                    {ELECTION_SOCIAL_LINK_TYPES.map((t) => (
                      <option key={t.type} value={t.type}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="url"
                    value={link.url}
                    onChange={(e) =>
                      updateSocialLink(index, { url: e.target.value })
                    }
                    placeholder="https://..."
                    className="rounded-md border bg-background px-2 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    value={link.label ?? ""}
                    onChange={(e) =>
                      updateSocialLink(index, { label: e.target.value })
                    }
                    placeholder="表示ラベル（任意）"
                    className="rounded-md border bg-background px-2 py-1.5 text-sm"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => removeSocialLink(index)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: AI要約（報道・会見） */}
          {activeTab === "ai" && (
            <div className="space-y-5">
              <div className="grid gap-4 rounded-lg border p-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="candidate-source-category"
                    className="text-xs font-semibold"
                  >
                    情報源区分
                  </label>
                  <select
                    id="candidate-source-category"
                    value={editingCandidate.source_category}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        source_category: e.target
                          .value as AdminElectionCandidate["source_category"],
                      })
                    }
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  >
                    {ELECTION_SOURCE_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="candidate-gazette-date"
                    className="text-xs font-semibold"
                  >
                    選挙公報 確認日
                  </label>
                  <input
                    id="candidate-gazette-date"
                    type="date"
                    value={editingCandidate.gazette_published_at ?? ""}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        gazette_published_at: e.target.value || null,
                      })
                    }
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label
                    htmlFor="candidate-gazette-url"
                    className="text-xs font-semibold"
                  >
                    選挙公報PDF 公式URL（設定時のみ公開画面にリンクを表示）
                  </label>
                  <input
                    id="candidate-gazette-url"
                    type="url"
                    value={editingCandidate.gazette_url ?? ""}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        gazette_url: e.target.value || null,
                      })
                    }
                    placeholder="https://www.pref.oita.jp/..."
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label
                    htmlFor="candidate-source-note"
                    className="text-xs font-semibold"
                  >
                    出典メモ（管理者・補足メモ）
                  </label>
                  <input
                    id="candidate-source-note"
                    type="text"
                    value={editingCandidate.source_note ?? ""}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        source_note: e.target.value || null,
                      })
                    }
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* AI下書き補助 */}
              <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="candidate-ai-press-text"
                    className="text-xs font-bold"
                  >
                    AI要約下書き補助（会見テキストや報道内容を貼り付けて自動整理）
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={handleGenerateAiDraft}
                    disabled={isGeneratingAi}
                  >
                    {isGeneratingAi ? (
                      <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="mr-1.5 size-3.5" />
                    )}
                    AI要約下書きを生成
                  </Button>
                </div>
                <textarea
                  id="candidate-ai-press-text"
                  rows={4}
                  value={aiPressText}
                  onChange={(e) => setAiPressText(e.target.value)}
                  placeholder="出馬会見の文字起こしや報道記事の要点を入力してください..."
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={editingCandidate.is_ai_summarized}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      is_ai_summarized: e.target.checked,
                    })
                  }
                />
                公開カードに「報道・会見をもとにAIで整理」ラベルを表示する
              </label>

              <div className="space-y-1.5">
                <label
                  htmlFor="candidate-press-summary"
                  className="text-xs font-semibold"
                >
                  報道・会見ベースの要約テキスト
                </label>
                <textarea
                  id="candidate-press-summary"
                  rows={4}
                  value={editingCandidate.press_summary}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      press_summary: e.target.value,
                    })
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>

              {/* 出典リンク動的追加・削除 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold">
                    出典リンク（報道・会見動画など）
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addPressSource}
                  >
                    <Plus className="mr-1 size-3.5" />
                    出典を追加
                  </Button>
                </div>
                {editingCandidate.press_sources.map((src, index) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: 編集中の動的リストは順序操作のみでインデックスが安定している
                    key={`source-${index}`}
                    className="grid gap-2 rounded-lg border p-3 md:grid-cols-[1fr_1fr_150px_auto]"
                  >
                    <input
                      type="text"
                      value={src.title}
                      onChange={(e) =>
                        updatePressSource(index, { title: e.target.value })
                      }
                      placeholder="出典タイトル"
                      className="rounded-md border bg-background px-2 py-1.5 text-sm"
                    />
                    <input
                      type="url"
                      value={src.url}
                      onChange={(e) =>
                        updatePressSource(index, { url: e.target.value })
                      }
                      placeholder="https://..."
                      className="rounded-md border bg-background px-2 py-1.5 text-sm"
                    />
                    <input
                      type="date"
                      value={src.date ?? ""}
                      onChange={(e) =>
                        updatePressSource(index, { date: e.target.value })
                      }
                      className="rounded-md border bg-background px-2 py-1.5 text-sm"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => removePressSource(index)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* 争点別比較データ */}
              <div className="space-y-3 border-t pt-4">
                <p className="text-xs font-bold">
                  争点別比較テーブル用データ（確認できた分野のみ入力）
                </p>
                {effectiveIssueFields.map((issue) => (
                  <div key={issue.key} className="space-y-1">
                    <label
                      htmlFor={`issue-${issue.key}`}
                      className="text-xs font-semibold"
                    >
                      {issue.label}（キー: {issue.key}）
                    </label>
                    <textarea
                      id={`issue-${issue.key}`}
                      rows={2}
                      value={editingCandidate.issue_answers[issue.key] ?? ""}
                      onChange={(e) =>
                        setEditingCandidate({
                          ...editingCandidate,
                          issue_answers: {
                            ...editingCandidate.issue_answers,
                            [issue.key]: e.target.value,
                          },
                        })
                      }
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: 本人回答（取材・アンケート） */}
          {activeTab === "direct" && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="candidate-contact-status"
                    className="text-xs font-semibold"
                  >
                    取材・アンケートステータス
                  </label>
                  <select
                    id="candidate-contact-status"
                    value={editingCandidate.contact_status}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        contact_status: e.target
                          .value as AdminElectionCandidate["contact_status"],
                      })
                    }
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  >
                    {ELECTION_CONTACT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="candidate-answered-at"
                    className="text-xs font-semibold"
                  >
                    回答日
                  </label>
                  <input
                    id="candidate-answered-at"
                    type="date"
                    value={editingCandidate.answered_at ?? ""}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        answered_at: e.target.value || null,
                      })
                    }
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="candidate-direct-headline"
                  className="text-xs font-semibold"
                >
                  本人回答の注目政策（見出し）
                </label>
                <input
                  id="candidate-direct-headline"
                  type="text"
                  value={editingCandidate.direct_headline}
                  onChange={(e) =>
                    setEditingCandidate({
                      ...editingCandidate,
                      direct_headline: e.target.value,
                    })
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              {ELECTION_DIRECT_QUESTIONS.map((q) => (
                <div key={q.key} className="space-y-1.5">
                  <label
                    htmlFor={`direct-${q.key}`}
                    className="text-xs font-semibold"
                  >
                    {q.label}
                  </label>
                  <textarea
                    id={`direct-${q.key}`}
                    rows={3}
                    value={editingCandidate.direct_answers[q.key] ?? ""}
                    onChange={(e) =>
                      setEditingCandidate({
                        ...editingCandidate,
                        direct_answers: {
                          ...editingCandidate.direct_answers,
                          [q.key]: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingCandidate(null)}
            >
              キャンセル
            </Button>
            <Button
              type="button"
              onClick={handleSaveCandidate}
              disabled={isPending}
            >
              <Save className="mr-1.5 size-4" />
              立候補予定者を保存
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
