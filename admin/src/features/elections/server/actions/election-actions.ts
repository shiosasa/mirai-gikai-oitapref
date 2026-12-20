"use server";

import { createAdminClient } from "@mirai-gikai/supabase";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import {
  invalidateWebCache,
  WEB_CACHE_TAGS,
} from "@/lib/utils/cache-invalidation";
import {
  electionCandidateSchema,
  electionSettingSchema,
} from "../../shared/utils/election-validation";
import {
  deleteElectionCandidate,
  findCandidatesByElectionId,
  findElectionInterviewConfigByElectionId,
  updateElectionReportAdminVisibility,
  updateElectionReportFeatured,
  upsertElectionCandidate,
  upsertElectionInterviewStatus,
  upsertElectionSetting,
} from "../repositories/election-repository";

export async function loadElectionCandidatesAction(electionId: string) {
  await requireAdmin();
  return findCandidatesByElectionId(electionId);
}

export async function saveElectionSettingAction(input: unknown) {
  await requireAdmin();
  const parsed = electionSettingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues.map((issue) => issue.message).join("、"),
    };
  }

  try {
    const data = await upsertElectionSetting(parsed.data);
    revalidatePath("/elections");
    const invalidated = await invalidateWebCache([
      WEB_CACHE_TAGS.ELECTIONS,
      WEB_CACHE_TAGS.HOMEPAGE,
    ]);
    return {
      data,
      warning: invalidated
        ? undefined
        : "保存は完了しましたが、公開サイトのキャッシュ更新に失敗しました。",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "選挙設定を保存できませんでした",
    };
  }
}

export async function saveElectionCandidateAction(input: unknown) {
  await requireAdmin();
  const parsed = electionCandidateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues.map((issue) => issue.message).join("、"),
    };
  }

  try {
    const data = await upsertElectionCandidate(parsed.data);
    revalidatePath("/elections");
    const invalidated = await invalidateWebCache([WEB_CACHE_TAGS.ELECTIONS]);
    return {
      data,
      warning: invalidated
        ? undefined
        : "保存は完了しましたが、公開サイトのキャッシュ更新に失敗しました。",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "立候補予定者を保存できませんでした",
    };
  }
}

export async function deleteElectionCandidateAction(id: string) {
  await requireAdmin();
  try {
    await deleteElectionCandidate(id);
    revalidatePath("/elections");
    await invalidateWebCache([WEB_CACHE_TAGS.ELECTIONS]);
    return { success: true };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "立候補予定者を削除できませんでした",
    };
  }
}

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export async function uploadCandidateAvatarAction(formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "画像ファイルを選択してください" };
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return { error: "PNG / JPEG / WebP / GIF のみアップロードできます" };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { error: "画像サイズは 5MB 以下にしてください" };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `candidates/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const supabase = createAdminClient();
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage
    .from("election-images")
    .upload(path, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { error: `画像のアップロードに失敗しました: ${error.message}` };
  }

  const { data: publicUrlData } = supabase.storage
    .from("election-images")
    .getPublicUrl(path);

  return { url: publicUrlData.publicUrl };
}

export async function loadElectionInterviewConfigAction(electionId: string) {
  await requireAdmin();
  return findElectionInterviewConfigByElectionId(electionId);
}

export async function toggleElectionInterviewAction(
  electionId: string,
  electionTitle: string,
  enabled: boolean
) {
  await requireAdmin();
  try {
    const data = await upsertElectionInterviewStatus(
      electionId,
      electionTitle,
      enabled
    );
    revalidatePath("/elections");
    const invalidated = await invalidateWebCache([
      WEB_CACHE_TAGS.ELECTIONS,
      WEB_CACHE_TAGS.INTERVIEW_CONFIGS,
    ]);
    return {
      data,
      warning: invalidated
        ? undefined
        : "保存は完了しましたが、公開サイトのキャッシュ更新に失敗しました。",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "AIインタビュー設定を更新できませんでした",
    };
  }
}

export async function updateElectionReportAdminVisibilityAction(
  slug: string,
  reportId: string,
  isPublicByAdmin: boolean
) {
  await requireAdmin();
  try {
    await updateElectionReportAdminVisibility(reportId, isPublicByAdmin);
    revalidatePath(`/election/${slug}/reports`);
    await invalidateWebCache([WEB_CACHE_TAGS.ELECTIONS]);
    return { success: true };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "管理者公開状態の更新に失敗しました",
    };
  }
}

export async function toggleElectionReportFeaturedAction(
  slug: string,
  reportId: string,
  featured: boolean
) {
  await requireAdmin();
  try {
    await updateElectionReportFeatured(reportId, featured);
    revalidatePath(`/election/${slug}/reports`);
    await invalidateWebCache([WEB_CACHE_TAGS.ELECTIONS]);
    return { success: true };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "「みんなの生の声」掲載状態の更新に失敗しました",
    };
  }
}
