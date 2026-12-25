import {
  homepageDefaults,
  isPlenaryOnlyMinutes,
} from "@mirai-gikai/shared/homepage/content";
import type { Metadata } from "next";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { CommitteesView } from "@/features/committee-minutes/server/components/committees-view";
import { getAllMeetingsAndCommittees } from "@/features/committee-minutes/server/loaders/get-all-meetings";
import { getHomepageContent } from "@/features/homepage/server/repositories/homepage-repository";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getHomepageContent().catch(() => homepageDefaults);
  const titlePrefix = isPlenaryOnlyMinutes(content)
    ? "定例会・臨時会で話し合われたこと"
    : "本会議・委員会で話し合われたこと";
  return {
    title: `${titlePrefix} | ${siteConfig.councilName}`,
  };
}

export const revalidate = 3600;

export default async function CommitteesPage() {
  const [{ plenaryMeetings, allCommitteeMeetings }, content] =
    await Promise.all([
      getAllMeetingsAndCommittees(),
      getHomepageContent().catch(() => homepageDefaults),
    ]);
  const plenaryOnly = isPlenaryOnlyMinutes(content);

  return (
    <Container className="py-8">
      <CommitteesView
        plenaryMeetings={plenaryMeetings}
        allCommitteeMeetings={allCommitteeMeetings}
        billPickupCount={0}
        plenaryOnly={plenaryOnly}
      />
    </Container>
  );
}
