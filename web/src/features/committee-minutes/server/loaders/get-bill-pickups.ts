import "server-only";
import { createAdminClient } from "@mirai-gikai/supabase";
import {
  fetchFeaturedTopicVoices,
  getPublishedArticles,
} from "@/features/bills/server/loaders/get-articles";
import {
  findBillContentTitlesByIds,
  findBillStatusByIds,
  findBillUpdatedAtByIds,
  findTagsByBillIds,
} from "@/features/bills/server/repositories/bill-repository";
import {
  addBillPickupCategories,
  addBillPickupStatuses,
  addBillPickupTagCategories,
  addBillPickupTitles,
  addBillPickupUpdatedAt,
  addBillPickupVoicesAndInterviews,
  buildBillPickupItems,
  sortBillPickupItemsByLatestReferenceDate,
} from "../../shared/utils/build-bill-pickup-items";
import { getAllMeetingsAndCommittees } from "./get-all-meetings";

export async function getBillPickups() {
  const { plenaryMeetings, committeeMeetings } =
    await getAllMeetingsAndCommittees();
  const items = buildBillPickupItems([
    ...plenaryMeetings,
    ...committeeMeetings,
  ]);
  const billIds = items.map((item) => item.billId);
  const supabase = createAdminClient();
  const [
    articles,
    dates,
    statuses,
    tagsByBillId,
    titles,
    voicesByBillId,
    interviewConfigsResult,
  ] = await Promise.all([
    getPublishedArticles(),
    findBillUpdatedAtByIds(billIds),
    findBillStatusByIds(billIds),
    findTagsByBillIds(billIds),
    findBillContentTitlesByIds(billIds),
    fetchFeaturedTopicVoices(supabase),
    supabase.from("interview_configs").select("bill_id").eq("status", "public"),
  ]);
  const billsWithInterview = new Set(
    (interviewConfigsResult.data ?? [])
      .map((config) => config.bill_id)
      .filter((id): id is string => typeof id === "string")
  );
  const tagLabelsByBillId = new Map<string, string[]>();
  for (const [billId, tags] of tagsByBillId) {
    tagLabelsByBillId.set(
      billId,
      tags.map((tag) => tag.label)
    );
  }
  return sortBillPickupItemsByLatestReferenceDate(
    addBillPickupVoicesAndInterviews(
      addBillPickupStatuses(
        addBillPickupUpdatedAt(
          addBillPickupTitles(
            addBillPickupTagCategories(
              addBillPickupCategories(items, articles),
              tagLabelsByBillId
            ),
            titles
          ),
          dates
        ),
        statuses
      ),
      voicesByBillId,
      billsWithInterview
    )
  );
}
