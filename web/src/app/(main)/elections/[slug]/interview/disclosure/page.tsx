import { notFound } from "next/navigation";
import { findElectionBySlug } from "@/features/elections/server/repositories/election-repository";
import { InterviewDisclosurePage } from "@/features/interview-config/server/components/interview-disclosure-page";
import { getInterviewConfigByElectionId } from "@/features/interview-config/server/loaders/get-interview-config";
import { getInterviewQuestions } from "@/features/interview-config/server/loaders/get-interview-questions";
import {
  buildInterviewSystemPrompt,
  buildSummarySystemPrompt,
} from "@/features/interview-session/server/utils/build-interview-system-prompt";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ElectionInterviewDisclosurePage({
  params,
}: Props) {
  const { slug } = await params;
  const { setting } = await findElectionBySlug(slug);

  if (!setting || !setting.is_published) {
    notFound();
  }

  const interviewConfig = await getInterviewConfigByElectionId(setting.id);
  if (!interviewConfig) {
    notFound();
  }

  const questions = await getInterviewQuestions(interviewConfig.id);
  const systemPrompt = buildInterviewSystemPrompt({
    bill: null,
    interviewConfig,
    questions,
    currentStage: "chat",
    askedQuestionIds: new Set(),
  });
  const summaryPrompt = buildSummarySystemPrompt({
    bill: null,
    interviewConfig,
    messages: [],
  });

  return (
    <InterviewDisclosurePage
      election={{ slug: setting.slug, title: setting.title }}
      billName={setting.title}
      interviewConfig={interviewConfig}
      systemPrompt={systemPrompt}
      summaryPrompt={summaryPrompt}
    />
  );
}
