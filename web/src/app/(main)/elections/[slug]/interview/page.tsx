import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findElectionBySlug } from "@/features/elections/server/repositories/election-repository";
import { InterviewLPPage } from "@/features/interview-config/client/components/interview-lp-page";
import { getInterviewConfigByElectionId } from "@/features/interview-config/server/loaders/get-interview-config";
import { getLatestInterviewSession } from "@/features/interview-session/server/loaders/get-latest-interview-session";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { setting } = await findElectionBySlug(slug);
  if (!setting || !setting.is_published) {
    return { title: "AIインタビュー" };
  }
  return {
    title: `${setting.title} AIインタビュー`,
    description: `${setting.title}についての匿名AIインタビューページです。`,
  };
}

export default async function ElectionInterviewLPPage({ params }: Props) {
  const { slug } = await params;
  const { setting } = await findElectionBySlug(slug);

  if (!setting || !setting.is_published) {
    notFound();
  }

  const interviewConfig = await getInterviewConfigByElectionId(setting.id);
  if (!interviewConfig) {
    notFound();
  }

  const sessionInfo = await getLatestInterviewSession(interviewConfig.id);

  return (
    <InterviewLPPage
      election={{ id: setting.id, slug: setting.slug, title: setting.title }}
      interviewConfig={interviewConfig}
      sessionInfo={sessionInfo}
    />
  );
}
