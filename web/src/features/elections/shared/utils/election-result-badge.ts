import type { ElectionResult } from "@mirai-gikai/shared/elections/election-constants";

/** Returns Oita Pref theme token classes for non-"none" election result badges. */
export function getElectionResultBadgeClass(result: ElectionResult): string {
  switch (result) {
    case "elected":
      return "bg-primary text-primary-foreground";
    case "uncontested":
      return "border border-trend-up bg-trend-up-bg text-trend-up";
    case "projected":
      return "border border-brand-accent bg-brand-light text-brand";
    default:
      return "";
  }
}
