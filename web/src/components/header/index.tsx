import {
  homepageDefaults,
  isPlenaryOnlyMinutes,
  isPoliticiansVisible,
} from "@mirai-gikai/shared/homepage/content";
import { siteConfig } from "@/config/site.config";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { getPublishedArticles } from "@/features/bills/server/loaders/get-articles";
import { hasPublishedMeetings } from "@/features/committee-minutes/server/loaders/has-published-meetings";
import { getLatestSessionWithQuestions } from "@/features/general-questions/server/loaders/get-latest-session-with-questions";
import { getHomepageContent } from "@/features/homepage/server/repositories/homepage-repository";
import { buildHeaderNavLinks } from "./build-header-nav-links";
import { HeaderClient } from "./header-client";

export async function Header() {
  const [difficultyLevel, content, latestQuestionsSlug, articles, hasMeetings] =
    await Promise.all([
      getDifficultyLevel(),
      getHomepageContent().catch(() => homepageDefaults),
      getLatestSessionWithQuestions().catch(() => null),
      getPublishedArticles().catch(() => []),
      hasPublishedMeetings().catch(() => true),
    ]);

  const navLinks = buildHeaderNavLinks({
    showQuestions: latestQuestionsSlug !== null,
    showTopics: articles.length > 0,
    showCommittees:
      hasMeetings || content.committeesUrl !== homepageDefaults.committeesUrl,
    showPoliticians: isPoliticiansVisible(content),
    showBudgetNavi: Boolean(siteConfig.externalLinks.budgetNavi),
    committeesLabel: isPlenaryOnlyMinutes(content)
      ? "定例会・臨時会"
      : "本会議・委員会",
    mayorLabel: siteConfig.mayorLabel,
  });

  return <HeaderClient difficultyLevel={difficultyLevel} navLinks={navLinks} />;
}
