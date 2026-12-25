import "server-only";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import {
  buildMeetingArchives,
  findAllMeetings,
  findSessionContentById,
} from "../repositories/meeting-repository";

export const getAllMeetingsAndCommittees = unstable_cache(
  async () => {
    // すべての会議データ（本会議も委員会も）を、新しい meetings テーブルから一括取得する
    const meetings = await findAllMeetings();

    const meetingsByType = buildMeetingArchives(meetings);

    // 本会議と委員会を同じ仕組みで安全に分割する
    const plenaryMeetings = meetingsByType.get("本会議") ?? [];
    const committeeMeetings = meetingsByType.get("委員会") ?? [];

    return {
      plenaryMeetings,
      committeeMeetings,
      committeeArchives: [], // 古いアーカイブ依存を解消
      allMeetings: plenaryMeetings, // 本会議のみ
      allCommitteeMeetings: committeeMeetings, // 委員会のみ
    };
  },
  ["all-meetings-and-committees"],
  { revalidate: 3600, tags: [CACHE_TAGS.COUNCIL_SESSIONS] }
);

export const getSessionContentById = unstable_cache(
  async (sessionId: number) => findSessionContentById(sessionId),
  ["session-content-by-id"],
  { revalidate: 3600, tags: [CACHE_TAGS.COUNCIL_SESSIONS] }
);
