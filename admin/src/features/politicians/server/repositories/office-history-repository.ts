import "server-only";
import { createAdminClient } from "@mirai-gikai/supabase";
import type {
  OfficeChangeInput,
  OfficePerson,
} from "../../shared/utils/office-change";

export async function loadOfficeHistory() {
  const db = createAdminClient();
  const [politicians, mayors, terms] = await Promise.all([
    db
      .from("politicians")
      .select("id,name,is_current")
      .neq("name", "欠番")
      .order("name"),
    db.from("mayor_profile").select("id,name,is_current").order("id"),
    db
      .from("office_terms")
      .select("*")
      .order("started_on", { ascending: false, nullsFirst: false })
      .order("id", { ascending: false }),
  ]);
  if (politicians.error || mayors.error || terms.error) {
    throw new Error(
      `任期履歴を取得できません: ${politicians.error?.message ?? mayors.error?.message ?? terms.error?.message}。必要なDB更新が適用されているか確認してください。`
    );
  }
  const people: OfficePerson[] = [
    ...mayors.data.map((person) => ({
      id: String(person.id),
      name: person.name ?? "氏名未設定",
      role: "mayor" as const,
      isCurrent: person.is_current === true,
    })),
    ...politicians.data.map((person) => ({
      id: person.id,
      name: person.name,
      role: "councillor" as const,
      isCurrent: person.is_current,
    })),
  ];
  return { people, terms: terms.data };
}

export async function changeOffice(input: OfficeChangeInput) {
  const { data, error } = await createAdminClient().rpc("change_office_term", {
    p_role: input.role,
    p_person_id: input.personId,
    p_action: input.action,
    p_expected_term: input.expectedTerm,
    p_started_on: input.startedOn,
    p_ended_on: input.endedOn,
    p_successor_id: input.successorId,
    p_seat_number: input.seatNumber,
    p_term_number: input.termNumber,
    p_source_url: input.sourceUrl,
  });
  if (error) throw new Error(`任期の変更に失敗しました: ${error.message}`);
  return data;
}

export async function restoreIncumbent(input: {
  role: "mayor" | "councillor";
  id: string;
}) {
  const db = createAdminClient();
  if (input.role === "mayor") {
    const mayorId = Number(input.id);
    if (!Number.isInteger(mayorId) || mayorId <= 0) {
      throw new Error("不正な首長IDです");
    }
    const demote = await db
      .from("mayor_profile")
      .update({ is_current: false })
      .neq("id", mayorId);
    if (demote.error) {
      throw new Error(`現職の更新に失敗しました: ${demote.error.message}`);
    }
    const promote = await db
      .from("mayor_profile")
      .update({ is_current: true })
      .eq("id", mayorId)
      .select("id")
      .single();
    if (promote.error) {
      throw new Error(`現職に戻せませんでした: ${promote.error.message}`);
    }
    const openTerm = await db
      .from("office_terms")
      .select("id")
      .eq("role", "mayor")
      .eq("mayor_id", mayorId)
      .is("ended_on", null)
      .maybeSingle();
    if (!openTerm.error && !openTerm.data) {
      const lastTerm = await db
        .from("office_terms")
        .select("id")
        .eq("role", "mayor")
        .eq("mayor_id", mayorId)
        .order("id", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!lastTerm.error && lastTerm.data) {
        await db
          .from("office_terms")
          .update({ ended_on: null })
          .eq("id", lastTerm.data.id);
      }
    }
    return;
  }

  const promote = await db
    .from("politicians")
    .update({ is_current: true })
    .eq("id", input.id)
    .neq("name", "欠番")
    .select("id")
    .single();
  if (promote.error) {
    throw new Error(`現職に戻せませんでした: ${promote.error.message}`);
  }
  const openTerm = await db
    .from("office_terms")
    .select("id")
    .eq("role", "councillor")
    .eq("politician_id", input.id)
    .is("ended_on", null)
    .maybeSingle();
  if (!openTerm.error && !openTerm.data) {
    const lastTerm = await db
      .from("office_terms")
      .select("id")
      .eq("role", "councillor")
      .eq("politician_id", input.id)
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!lastTerm.error && lastTerm.data) {
      await db
        .from("office_terms")
        .update({ ended_on: null })
        .eq("id", lastTerm.data.id);
    }
  }
}
