import "server-only";
import {
  normalizeAnswerRecord,
  normalizeCandidateStatus,
  normalizeContactStatus,
  normalizeElectionResult,
  normalizeIssueFields,
  normalizePressSources,
  normalizeSocialLinks,
  normalizeSourceCategory,
  normalizeVoteCount,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/elections/election-utils";
import { createAdminClient } from "@mirai-gikai/supabase";
import type {
  AdminElectionCandidate,
  AdminElectionInterviewConfig,
  AdminElectionReportItem,
  AdminElectionSetting,
} from "../../shared/types/election";
import type {
  ElectionCandidateInput,
  ElectionSettingInput,
} from "../../shared/utils/election-validation";

function mapSettingRow(row: Record<string, unknown>): AdminElectionSetting {
  return {
    id: String(row.id),
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    is_published: Boolean(row.is_published),
    show_on_top: Boolean(row.show_on_top),
    notice_date: typeof row.notice_date === "string" ? row.notice_date : null,
    early_voting_start:
      typeof row.early_voting_start === "string"
        ? row.early_voting_start
        : null,
    early_voting_end:
      typeof row.early_voting_end === "string" ? row.early_voting_end : null,
    voting_date: typeof row.voting_date === "string" ? row.voting_date : null,
    policy_note: String(row.policy_note ?? ""),
    issue_fields: normalizeIssueFields(row.issue_fields),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapCandidateRow(row: Record<string, unknown>): AdminElectionCandidate {
  return {
    id: String(row.id),
    election_id: String(row.election_id),
    election_slug: String(row.election_slug),
    district: typeof row.district === "string" ? row.district : null,
    name: String(row.name ?? ""),
    kana: String(row.kana ?? ""),
    age: typeof row.age === "number" ? row.age : null,
    status: normalizeCandidateStatus(row.status),
    party_support: String(row.party_support ?? ""),
    profile_summary: String(row.profile_summary ?? ""),
    policy_tags: Array.isArray(row.policy_tags)
      ? row.policy_tags.filter((v): v is string => typeof v === "string")
      : [],
    avatar_url: typeof row.avatar_url === "string" ? row.avatar_url : null,
    social_links: normalizeSocialLinks(row.social_links),
    source_category: normalizeSourceCategory(row.source_category),
    gazette_url: typeof row.gazette_url === "string" ? row.gazette_url : null,
    gazette_published_at:
      typeof row.gazette_published_at === "string"
        ? row.gazette_published_at
        : null,
    press_summary: String(row.press_summary ?? ""),
    press_sources: normalizePressSources(row.press_sources),
    is_ai_summarized: Boolean(row.is_ai_summarized),
    issue_answers: normalizeAnswerRecord(row.issue_answers),
    contact_status: normalizeContactStatus(row.contact_status),
    direct_headline: String(row.direct_headline ?? ""),
    direct_answers: normalizeAnswerRecord(row.direct_answers),
    answered_at: typeof row.answered_at === "string" ? row.answered_at : null,
    official_url:
      typeof row.official_url === "string" ? row.official_url : null,
    sns_url: typeof row.sns_url === "string" ? row.sns_url : null,
    source_note: typeof row.source_note === "string" ? row.source_note : null,
    election_result: normalizeElectionResult(row.election_result),
    vote_count: normalizeVoteCount(row.vote_count),
    is_published: Boolean(row.is_published),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

export async function findAllElectionSettings(): Promise<
  AdminElectionSetting[]
> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_settings")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`選挙設定を取得できませんでした: ${error.message}`);
  }
  return (data ?? []).map((row) =>
    mapSettingRow(row as unknown as Record<string, unknown>)
  );
}

export async function findCandidatesByElectionId(
  electionId: string
): Promise<AdminElectionCandidate[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_candidates")
    .select("*")
    .eq("election_id", electionId);

  if (error) {
    throw new Error(`立候補予定者を取得できませんでした: ${error.message}`);
  }

  return sortCandidatesByKana(
    (data ?? []).map((row) =>
      mapCandidateRow(row as unknown as Record<string, unknown>)
    )
  );
}

export async function upsertElectionSetting(
  input: ElectionSettingInput
): Promise<AdminElectionSetting> {
  const supabase = createAdminClient();
  const payload = {
    slug: input.slug,
    title: input.title,
    is_published: input.is_published,
    show_on_top: input.show_on_top,
    notice_date: input.notice_date ?? null,
    early_voting_start: input.early_voting_start ?? null,
    early_voting_end: input.early_voting_end ?? null,
    voting_date: input.voting_date ?? null,
    policy_note: input.policy_note,
    issue_fields: input.issue_fields,
    updated_at: new Date().toISOString(),
  };

  if (input.id) {
    const { data, error } = await supabase
      .from("election_settings")
      .update(payload)
      .eq("id", input.id)
      .select("*")
      .single();
    if (error) {
      throw new Error(`選挙設定を更新できませんでした: ${error.message}`);
    }
    return mapSettingRow(data as unknown as Record<string, unknown>);
  }

  const { data, error } = await supabase
    .from("election_settings")
    .insert(payload)
    .select("*")
    .single();
  if (error) {
    throw new Error(`選挙設定を作成できませんでした: ${error.message}`);
  }
  return mapSettingRow(data as unknown as Record<string, unknown>);
}

export async function upsertElectionCandidate(
  input: ElectionCandidateInput
): Promise<AdminElectionCandidate> {
  const supabase = createAdminClient();
  const payload = {
    election_id: input.election_id,
    election_slug: input.election_slug,
    district: input.district ?? null,
    name: input.name,
    kana: input.kana,
    age: input.age ?? null,
    status: input.status,
    party_support: input.party_support,
    profile_summary: input.profile_summary,
    policy_tags: input.policy_tags,
    avatar_url: input.avatar_url ?? null,
    social_links: input.social_links,
    source_category: input.source_category,
    gazette_url: input.gazette_url ?? null,
    gazette_published_at: input.gazette_published_at ?? null,
    press_summary: input.press_summary,
    press_sources: input.press_sources,
    is_ai_summarized: input.is_ai_summarized,
    issue_answers: input.issue_answers,
    contact_status: input.contact_status,
    direct_headline: input.direct_headline,
    direct_answers: input.direct_answers,
    answered_at: input.answered_at ?? null,
    official_url: input.official_url ?? null,
    sns_url: input.sns_url ?? null,
    source_note: input.source_note ?? null,
    election_result: input.election_result,
    vote_count: input.vote_count ?? null,
    is_published: input.is_published,
    updated_at: new Date().toISOString(),
  };

  if (input.id) {
    const { data, error } = await supabase
      .from("election_candidates")
      .update(payload)
      .eq("id", input.id)
      .select("*")
      .single();
    if (error) {
      throw new Error(`立候補予定者を更新できませんでした: ${error.message}`);
    }
    return mapCandidateRow(data as unknown as Record<string, unknown>);
  }

  const { data, error } = await supabase
    .from("election_candidates")
    .insert(payload)
    .select("*")
    .single();
  if (error) {
    throw new Error(`立候補予定者を作成できませんでした: ${error.message}`);
  }
  return mapCandidateRow(data as unknown as Record<string, unknown>);
}

export async function deleteElectionCandidate(id: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("election_candidates")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(`立候補予定者を削除できませんでした: ${error.message}`);
  }
}

const DEFAULT_ELECTION_INTERVIEW_KNOWLEDGE = [
  "【中立性・公平性ルール】",
  "・特定の立候補予定者、政党、会派を推奨または批判しないでください。",
  "・選挙権の有無にかかわらず、有権者でない方の意見も歓迎して丁寧に聴き取ってください。",
  "・「投票に行かない」「まだ決めていない」という理由も否定や説得をせず、フラットに受け止めて理由を聴き取ってください。",
].join("\n");

const DEFAULT_ELECTION_INTERVIEW_QUESTIONS = [
  {
    question_order: 1,
    question:
      "今回の選挙の有権者（投票できる方）ですか？普段の暮らしとの関わりとあわせて教えてください。",
    quick_replies: [
      "有権者です",
      "有権者ではない（転入・未成年など）",
      "答えたくない",
    ],
  },
  {
    question_order: 2,
    question:
      "今回の選挙で投票に行く予定はありますか？行く理由・行かない理由、または迷っている理由があれば教えてください。",
    quick_replies: ["投票に行く予定", "まだ迷っている", "今回は行かない予定"],
  },
  {
    question_order: 3,
    question:
      "これからの地域・県政について、どんな街や暮らしになってほしいですか？力を入れてほしいテーマがあれば教えてください。",
    quick_replies: null,
  },
  {
    question_order: 4,
    question:
      "投票先を選ぶうえで重視したい視点や、候補者・県政へ伝えたい自由なメッセージがあれば教えてください。",
    quick_replies: null,
  },
];

export async function findElectionInterviewConfigByElectionId(
  electionId: string
): Promise<AdminElectionInterviewConfig | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("interview_configs")
    .select("id, election_id, status, mode")
    .eq("election_id", electionId)
    .maybeSingle();

  if (error) {
    throw new Error(`インタビュー設定を取得できませんでした: ${error.message}`);
  }
  if (!data || !data.election_id) return null;

  return {
    id: data.id,
    election_id: data.election_id,
    status: data.status,
    mode: data.mode,
  };
}

export async function upsertElectionInterviewStatus(
  electionId: string,
  electionTitle: string,
  enabled: boolean
): Promise<AdminElectionInterviewConfig> {
  const supabase = createAdminClient();
  const targetStatus = enabled ? "public" : "closed";
  const existing = await findElectionInterviewConfigByElectionId(electionId);

  if (existing) {
    const { data, error } = await supabase
      .from("interview_configs")
      .update({
        status: targetStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id)
      .select("id, election_id, status, mode")
      .single();

    if (error || !data || !data.election_id) {
      throw new Error(
        `インタビュー公開状態を更新できませんでした: ${error?.message ?? ""}`
      );
    }

    return {
      id: data.id,
      election_id: data.election_id,
      status: data.status,
      mode: data.mode,
    };
  }

  const { data: created, error: createError } = await supabase
    .from("interview_configs")
    .insert({
      bill_id: null,
      election_id: electionId,
      name: `${electionTitle} 市民インタビュー`,
      status: targetStatus,
      mode: "bulk",
      estimated_duration: 5,
      themes: ["投票・参加の意識", "地域の課題・理想像", "候補者選びの視点"],
      knowledge_source: DEFAULT_ELECTION_INTERVIEW_KNOWLEDGE,
    })
    .select("id, election_id, status, mode")
    .single();

  if (createError || !created || !created.election_id) {
    throw new Error(
      `インタビュー設定を作成できませんでした: ${createError?.message ?? ""}`
    );
  }

  const { error: qError } = await supabase.from("interview_questions").insert(
    DEFAULT_ELECTION_INTERVIEW_QUESTIONS.map((q) => ({
      interview_config_id: created.id,
      question_order: q.question_order,
      question: q.question,
      quick_replies: q.quick_replies,
    }))
  );

  if (qError) {
    throw new Error(`初期質問を作成できませんでした: ${qError.message}`);
  }

  return {
    id: created.id,
    election_id: created.election_id,
    status: created.status,
    mode: created.mode,
  };
}

export async function findElectionReportsBySlug(slug: string): Promise<{
  setting: AdminElectionSetting | null;
  reports: AdminElectionReportItem[];
}> {
  const supabase = createAdminClient();
  const { data: settingRow, error: settingError } = await supabase
    .from("election_settings")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (settingError) {
    throw new Error(`選挙設定を取得できませんでした: ${settingError.message}`);
  }
  if (!settingRow) {
    return { setting: null, reports: [] };
  }

  const setting = mapSettingRow(
    settingRow as unknown as Record<string, unknown>
  );
  const config = await findElectionInterviewConfigByElectionId(setting.id);
  if (!config) {
    return { setting, reports: [] };
  }

  const { data: sessions, error: sessionsError } = await supabase
    .from("interview_sessions")
    .select(
      "id, started_at, completed_at, nickname, interview_report(*), interview_messages(id, role, content, created_at)"
    )
    .eq("interview_config_id", config.id)
    .order("started_at", { ascending: false });

  if (sessionsError) {
    throw new Error(
      `インタビュー回答を取得できませんでした: ${sessionsError.message}`
    );
  }

  const reports: AdminElectionReportItem[] = [];
  for (const session of sessions ?? []) {
    const rawReport = Array.isArray(session.interview_report)
      ? session.interview_report[0]
      : session.interview_report;
    if (!rawReport) continue;

    const rawMessages = Array.isArray(session.interview_messages)
      ? session.interview_messages
      : [];
    const sortedMessages = [...rawMessages]
      .sort(
        (a, b) =>
          Date.parse(String(a.created_at)) - Date.parse(String(b.created_at))
      )
      .map((m) => ({
        id: String(m.id),
        role: (m.role === "assistant" ? "assistant" : "user") as
          | "assistant"
          | "user",
        content: String(m.content ?? ""),
        createdAt: String(m.created_at ?? ""),
      }));

    reports.push({
      reportId: String(rawReport.id),
      sessionId: String(session.id),
      startedAt: String(session.started_at),
      completedAt: session.completed_at ?? null,
      nickname: session.nickname ?? null,
      summary: rawReport.summary ?? null,
      stance: rawReport.stance ?? null,
      role: rawReport.role ?? null,
      roleTitle: rawReport.role_title ?? null,
      municipalityConnection: rawReport.municipality_connection ?? null,
      isPublicByUser: Boolean(rawReport.is_public_by_user),
      isPublicByAdmin: Boolean(rawReport.is_public_by_admin),
      featuredAt: rawReport.topic_voice_featured_at ?? null,
      messages: sortedMessages,
    });
  }

  return { setting, reports };
}

export async function updateElectionReportAdminVisibility(
  reportId: string,
  isPublicByAdmin: boolean
): Promise<void> {
  const supabase = createAdminClient();
  const patch: Record<string, unknown> = {
    is_public_by_admin: isPublicByAdmin,
  };
  if (!isPublicByAdmin) {
    patch.topic_voice_featured_at = null;
  }
  const { error } = await supabase
    .from("interview_report")
    .update(patch)
    .eq("id", reportId);

  if (error) {
    throw new Error(`管理者公開状態を更新できませんでした: ${error.message}`);
  }
}

export async function updateElectionReportFeatured(
  reportId: string,
  featured: boolean
): Promise<void> {
  const supabase = createAdminClient();
  const { data: row, error: fetchError } = await supabase
    .from("interview_report")
    .select("id, is_public_by_admin, is_public_by_user, summary")
    .eq("id", reportId)
    .single();

  if (fetchError || !row) {
    throw new Error("対象レポートが見つかりませんでした");
  }

  if (featured) {
    if (!row.is_public_by_user) {
      throw new Error(
        "本人の公開同意がないため「みんなの生の声」に掲載できません"
      );
    }
    if (!row.is_public_by_admin) {
      throw new Error("先に「管理者公開を承認」してください");
    }
    if (!row.summary?.trim()) {
      throw new Error("要約が空のため掲載できません");
    }
  }

  const { error } = await supabase
    .from("interview_report")
    .update({
      topic_voice_featured_at: featured ? new Date().toISOString() : null,
    })
    .eq("id", reportId);

  if (error) {
    throw new Error(`生の声の掲載状態を更新できませんでした: ${error.message}`);
  }
}
