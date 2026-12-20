import { ArrowRight, Undo2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site.config";
import type { BillWithContent } from "@/features/bills/shared/types";
import { formatEstimatedDuration } from "@/features/interview-config/shared/utils/format-estimated-duration";
import {
  getBillDetailLink,
  getElectionDetailLink,
  getElectionInterviewDisclosureLink,
  getInterviewDisclosureLink,
} from "@/features/interview-config/shared/utils/interview-links";
import { InterviewStatusBadge } from "@/features/interview-session/client/components/interview-status-badge";
import type { LatestInterviewSession } from "@/features/interview-session/server/loaders/get-latest-interview-session";
import type { InterviewConfig } from "../../server/loaders/get-interview-config";
import { InterviewActionButtons } from "./interview-action-buttons";

interface InterviewLPPageProps {
  bill?: BillWithContent | null;
  election?: { id: string; slug: string; title: string } | null;
  interviewConfig: InterviewConfig;
  sessionInfo: LatestInterviewSession | null;
  previewToken?: string;
}

const FEATURES: {
  iconSrc: string;
  iconSize: { w: number; h: number };
  text: string;
}[] = [
  {
    iconSrc: "/icons/interview-ear.svg",
    iconSize: { w: 21, h: 29 },
    text: "AIがあなたの課題感や\nご経験をお聞きします",
  },
  {
    iconSrc: "/icons/interview-messages.svg",
    iconSize: { w: 33, h: 26 },
    text: siteConfig.managingParty
      ? `ご意見は${siteConfig.managingParty}の\n政策検討に活かします`
      : `ご意見は${siteConfig.municipalityKind}政への提言や\n公開データとして活かします`,
  },
  ...(siteConfig.managingParty
    ? [
        {
          iconSrc: "/icons/interview-landmark.svg",
          iconSize: { w: 30, h: 29 },
          text: `あなたの声が${siteConfig.managingParty}を通じて${siteConfig.councilName}に届けられる可能性があります`,
        },
      ]
    : []),
];

function _InterviewLPHeader({ bill }: { bill: BillWithContent }) {
  if (!bill.thumbnail_url) {
    return null;
  }

  return (
    <div className="relative w-full h-72 md:h-80">
      <Image
        src={bill.thumbnail_url}
        alt={bill.bill_content?.title ?? bill.name}
        fill
        className="object-cover"
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        priority
      />
    </div>
  );
}

function _InterviewLPHero({
  subjectTitle,
  subjectLink,
  heading,
  billId,
  electionSlug,
  interviewConfigId,
  sessionInfo,
  previewToken,
}: {
  subjectTitle: string;
  subjectLink: string;
  heading: string;
  billId?: string | null;
  electionSlug?: string | null;
  interviewConfigId: string;
  sessionInfo: LatestInterviewSession | null;
  previewToken?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-6 px-4">
      <div className="flex flex-col items-center gap-3">
        <div className="inline-flex items-center justify-center gap-2 px-6 py-2 mb-3 bg-primary rounded-2xl">
          <span className="text-[15px] font-medium text-white leading-tight">
            {siteConfig.interviewTone.talkBadgeLabel}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-center leading-[1.5]">
          {heading}
        </h1>
        <Link href={subjectLink}>
          <div className="inline-flex items-center justify-center gap-2.5 px-4 py-2 bg-white rounded-xl hover:bg-gray-50 transition-opacity cursor-pointer">
            <span className="text-[15px] font-bold text-black leading-[1.87]">
              {subjectTitle}
            </span>
          </div>
        </Link>
        {sessionInfo && <InterviewStatusBadge status={sessionInfo.status} />}
      </div>

      <div className="flex flex-col gap-4 w-full max-w-[334px] pl-4">
        {FEATURES.map((feature) => (
          <div key={feature.text} className="flex items-center gap-4">
            <div className="flex-shrink-0 w-[54px] h-[54px] bg-white rounded-[30px] flex items-center justify-center">
              <Image
                src={feature.iconSrc}
                alt=""
                width={feature.iconSize.w}
                height={feature.iconSize.h}
              />
            </div>
            <span className="text-[15px] font-medium text-black leading-[1.73] whitespace-pre-line">
              {feature.text}
            </span>
          </div>
        ))}
      </div>

      <div className="w-full max-w-[370px] mt-2 flex flex-col gap-3">
        <InterviewActionButtons
          billId={billId}
          electionSlug={electionSlug}
          interviewConfigId={interviewConfigId}
          sessionInfo={sessionInfo}
          previewToken={previewToken}
        />
      </div>
    </div>
  );
}

function _InterviewOverviewSection({
  subjectName,
  subjectLink,
  isElection,
}: {
  subjectName: string;
  subjectLink: string;
  isElection: boolean;
}) {
  return (
    <div className="w-full max-w-[370px] mx-auto bg-white rounded-2xl p-6 space-y-4">
      <h2 className="text-[22px] font-bold text-black leading-[1.64]">
        インタビュー概要
      </h2>
      <div className="space-y-4 text-[15px] font-normal text-black leading-[1.87]">
        <p>
          {isElection ? "" : `${siteConfig.councilName}で検討されている`}
          <Link
            href={subjectLink}
            className="text-primary underline underline-offset-2 hover:opacity-70 transition-opacity"
          >
            {subjectName}
          </Link>
          について、AIがあなたの考えを優しくお聞きするチャット型インタビューです
        </p>
        <p>
          皆さんからいただいたインタビュー内容は、{siteConfig.municipalityKind}
          政への提言や公開データとして活用させていただく場合があります。
        </p>
      </div>
      <div>
        <Link href={subjectLink}>
          <Button
            variant="outline"
            className="w-full border border-black rounded-[100px] h-[48px] px-6 font-bold text-[15px] hover:opacity-90 transition-opacity flex items-center justify-center gap-4"
          >
            <span>
              {isElection ? "特設ページはこちら" : "議案詳細はこちら"}
            </span>
            <ArrowRight className="size-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

function _InterviewDurationSection({
  estimatedDuration,
}: {
  estimatedDuration: number | null;
}) {
  const durationText = formatEstimatedDuration(estimatedDuration);

  if (!durationText) {
    return null;
  }

  return (
    <div className="w-full max-w-[370px] mx-auto bg-white rounded-2xl p-6 space-y-2">
      <h2 className="text-[22px] font-bold text-black leading-[1.64]">
        予定時間
      </h2>
      <p className="text-[22px] font-bold text-primary-accent leading-[1.64]">
        {durationText}
      </p>
    </div>
  );
}

function _InterviewThemesSection({
  themes,
}: {
  themes: string[] | null | undefined;
}) {
  if (!themes || themes.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-[370px] mx-auto bg-white rounded-2xl p-6 space-y-4">
      <h2 className="text-[22px] font-bold text-black leading-[1.64]">
        質問テーマ
      </h2>
      <div className="flex flex-col gap-3">
        {themes.map((theme) => (
          <div key={theme} className="flex gap-2">
            <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center">
              <Image
                src="/icons/check-icon.svg"
                alt=""
                width={24}
                height={24}
                className="object-contain mt-2"
              />
            </div>
            <span className="text-[15px] font-normal text-black leading-[1.87]">
              {theme}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function _InterviewNoticeSection() {
  return (
    <div className="w-full max-w-[370px] mx-auto bg-white rounded-2xl p-6 space-y-4">
      <h2 className="text-[22px] font-bold text-black leading-[1.64]">
        注意事項
      </h2>
      <div className="space-y-3 text-[13px] font-normal text-black leading-[1.69]">
        <p>
          このインタビューはAIが対話形式で実施します。
          リラックスして、ご自身の考えや経験をお聞かせください。
        </p>
        <p>
          インタビューログは公開される可能性があるため、個人情報や機密情報などセンシティブな内容については記載しないようにしてください。
        </p>
      </div>
    </div>
  );
}

function _InterviewDisclosureLink({
  disclosureLink,
}: {
  disclosureLink: string;
}) {
  return (
    <div className="w-full max-w-[370px] mx-auto">
      <Link
        href={disclosureLink}
        className="text-xs text-black leading-[1.83] underline underline-offset-2 hover:opacity-70 transition-opacity"
      >
        AIインタビューに関する情報開示
      </Link>
    </div>
  );
}

function _InterviewFooterActions({
  billId,
  electionSlug,
  subjectLink,
  backLabel,
  interviewConfigId,
  sessionInfo,
  previewToken,
}: {
  billId?: string | null;
  electionSlug?: string | null;
  subjectLink: string;
  backLabel: string;
  interviewConfigId: string;
  sessionInfo: LatestInterviewSession | null;
  previewToken?: string;
}) {
  return (
    <div className="flex flex-col w-full max-w-[370px] mx-auto space-y-4">
      <InterviewActionButtons
        billId={billId}
        electionSlug={electionSlug}
        interviewConfigId={interviewConfigId}
        sessionInfo={sessionInfo}
        previewToken={previewToken}
      />
      <Link href={subjectLink}>
        <Button variant="outline" className="w-full">
          <Undo2 className="size-5" />
          <span>{backLabel}</span>
        </Button>
      </Link>
    </div>
  );
}

export function InterviewLPPage({
  bill,
  election,
  interviewConfig,
  sessionInfo,
  previewToken,
}: InterviewLPPageProps) {
  const isElection = Boolean(election);
  const subjectTitle = election
    ? election.title
    : (bill?.bill_content?.title ?? bill?.name ?? "");
  const subjectLink = election
    ? getElectionDetailLink(election.slug)
    : getBillDetailLink(bill?.id ?? "", previewToken);
  const disclosureLink = election
    ? getElectionInterviewDisclosureLink(election.slug)
    : getInterviewDisclosureLink(bill?.id ?? "", previewToken);
  const heading = election
    ? `${election.title}についてのAIインタビュー`
    : "議案についてのAIインタビュー";
  const backLabel = election ? "選挙特設ページに戻る" : "議案詳細に戻る";

  return (
    <div
      className={`flex flex-col gap-8 pb-8 bg-mirai-light-gradient ${
        bill?.thumbnail_url ? "" : "pt-8"
      }`}
    >
      {bill && <_InterviewLPHeader bill={bill} />}
      <div className="flex flex-col items-center gap-8 px-4">
        <_InterviewLPHero
          subjectTitle={subjectTitle}
          subjectLink={subjectLink}
          heading={heading}
          billId={bill?.id}
          electionSlug={election?.slug}
          interviewConfigId={interviewConfig.id}
          sessionInfo={sessionInfo}
          previewToken={previewToken}
        />
        <_InterviewOverviewSection
          subjectName={subjectTitle}
          subjectLink={subjectLink}
          isElection={isElection}
        />
        <_InterviewDurationSection
          estimatedDuration={interviewConfig.estimated_duration}
        />
        <_InterviewThemesSection themes={interviewConfig.themes} />
        <_InterviewNoticeSection />
        <_InterviewDisclosureLink disclosureLink={disclosureLink} />
        <_InterviewFooterActions
          billId={bill?.id}
          electionSlug={election?.slug}
          subjectLink={subjectLink}
          backLabel={backLabel}
          interviewConfigId={interviewConfig.id}
          sessionInfo={sessionInfo}
          previewToken={previewToken}
        />
      </div>
    </div>
  );
}
