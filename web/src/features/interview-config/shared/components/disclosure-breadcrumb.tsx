import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  getBillDetailLink,
  getElectionDetailLink,
  getElectionInterviewLPLink,
  getInterviewLPLink,
} from "../utils/interview-links";

interface DisclosureBreadcrumbProps {
  billId?: string | null;
  election?: { slug: string; title: string } | null;
  previewToken?: string;
}

export function DisclosureBreadcrumb({
  billId,
  election,
  previewToken,
}: DisclosureBreadcrumbProps) {
  const items = election
    ? [
        { label: "TOP", href: "/" },
        { label: election.title, href: getElectionDetailLink(election.slug) },
        {
          label: "AIインタビュー",
          href: getElectionInterviewLPLink(election.slug),
        },
        { label: "情報開示" },
      ]
    : [
        { label: "TOP", href: "/" },
        {
          label: "法案詳細",
          href: getBillDetailLink(billId ?? "", previewToken),
        },
        {
          label: "AIインタビュー",
          href: getInterviewLPLink(billId ?? "", previewToken),
        },
        { label: "情報開示" },
      ];

  return <Breadcrumb items={items} />;
}
