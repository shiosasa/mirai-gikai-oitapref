import { notFound } from "next/navigation";
import { findElectionBySlug } from "@/features/elections/server/repositories/election-repository";
import { getInterviewConfigByElectionId } from "@/features/interview-config/server/loaders/get-interview-config";
import { getInterviewQuestions } from "@/features/interview-config/server/loaders/get-interview-questions";
import { InterviewChatClient } from "@/features/interview-session/client/components/interview-chat-client";
import { InterviewSessionErrorView } from "@/features/interview-session/client/components/interview-session-error-view";
import { initializeInterviewChat } from "@/features/interview-session/server/loaders/initialize-interview-chat";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ElectionInterviewChatPage({ params }: Props) {
  const { slug } = await params;
  const { setting } = await findElectionBySlug(slug);

  if (!setting || !setting.is_published) {
    notFound();
  }

  const interviewConfig = await getInterviewConfigByElectionId(setting.id);
  if (!interviewConfig) {
    notFound();
  }

  const questions =
    interviewConfig.mode === "loop"
      ? await getInterviewQuestions(interviewConfig.id)
      : [];

  try {
    const { session, messages } = await initializeInterviewChat(
      null,
      interviewConfig.id,
      { electionTitle: setting.title }
    );

    return (
      <InterviewChatClient
        billId={null}
        interviewConfigId={interviewConfig.id}
        sessionId={session.id}
        billTitle={setting.title}
        initialMessages={messages}
        mode={interviewConfig.mode}
        totalQuestions={questions.length}
        estimatedDuration={interviewConfig.estimated_duration}
        sessionStartedAt={session.started_at}
        hasRated={session.rating != null}
        initialNickname={session.nickname}
      />
    );
  } catch (error) {
    console.error("Failed to initialize election interview session:", error);
    return <InterviewSessionErrorView billId={setting.slug} />;
  }
}
