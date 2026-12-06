import { isPlenaryMeetingType } from "@mirai-gikai/shared/meetings/meeting-type";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { getAllMeetingsAndCommittees } from "@/features/committee-minutes/server/loaders/get-all-meetings";
import { PlenaryMeetingSection } from "@/features/committee-minutes/shared/components/plenary-meeting-section";

type Props = {
  searchParams?: Promise<{ type?: string; meetingId?: string }>;
};

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const params = await searchParams;
  if (params?.meetingId) {
    const { plenaryMeetings } = await getAllMeetingsAndCommittees();
    const matched = plenaryMeetings.find(
      (meeting) => String(meeting.id) === params.meetingId
    );
    if (matched) {
      return { title: matched.title };
    }
  }
  const type = params?.type;
  return {
    title: isPlenaryMeetingType(type) ? type : "本会議",
  };
}

export default async function PlenaryPage({ searchParams }: Props) {
  const [{ plenaryMeetings }, params] = await Promise.all([
    getAllMeetingsAndCommittees(),
    searchParams,
  ]);
  const meetingId = params?.meetingId;
  const selectedType = isPlenaryMeetingType(params?.type)
    ? params?.type
    : undefined;
  const filteredMeetings = meetingId
    ? plenaryMeetings.filter((meeting) => String(meeting.id) === meetingId)
    : selectedType
      ? plenaryMeetings.filter(
          (meeting) => meeting.meetingType === selectedType
        )
      : plenaryMeetings;
  const heading =
    meetingId && filteredMeetings[0]
      ? filteredMeetings[0].title
      : (selectedType ?? "本会議");

  if (filteredMeetings.length === 0) {
    return (
      <Container className="py-8">
        <div className="text-center">
          <p className="text-sm text-mirai-text-muted">
            {heading}の記録は準備中です。
          </p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-8">
      <div className="mb-8">
        <Link
          href="/committees"
          className="text-sm text-primary-accent hover:text-primary font-medium mb-4 inline-block"
        >
          ← 戻る
        </Link>
        <h1 className="text-2xl font-bold text-mirai-text">{heading}</h1>
      </div>

      <div className="space-y-8">
        {filteredMeetings.map((meeting) => (
          <PlenaryMeetingSection key={meeting.id} meeting={meeting} />
        ))}
      </div>
    </Container>
  );
}
