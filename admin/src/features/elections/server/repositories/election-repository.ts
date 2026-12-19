import "server-only";
import {
  normalizeAnswerRecord,
  normalizeCandidateStatus,
  normalizeContactStatus,
  normalizePressSources,
  normalizeSocialLinks,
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
    press_summary: String(row.press_summary ?? ""),
    press_sources: normalizePressSources(row.press_sources),
    is_ai_summarized: Boolean(row.is_ai_summarized),
    issue_answers: normalizeAnswerRecord(row.issue_answers),
    contact_status: normalizeContactStatus(row.contact_status),
    direct_headline: String(row.direct_headline ?? ""),
    direct_answers: normalizeAnswerRecord(row.direct_answers),
    answered_at: typeof row.answered_at === "string" ? row.answered_at : null,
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
  return data ?? [];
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
    return data;
  }

  const { data, error } = await supabase
    .from("election_settings")
    .insert(payload)
    .select("*")
    .single();
  if (error) {
    throw new Error(`選挙設定を作成できませんでした: ${error.message}`);
  }
  return data;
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
    press_summary: input.press_summary,
    press_sources: input.press_sources,
    is_ai_summarized: input.is_ai_summarized,
    issue_answers: input.issue_answers,
    contact_status: input.contact_status,
    direct_headline: input.direct_headline,
    direct_answers: input.direct_answers,
    answered_at: input.answered_at ?? null,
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
