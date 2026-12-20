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
