export type SessionDisplayContent = {
  content?: string | null;
  has_content?: boolean;
  minutes_display_mode?: string | null;
  minutes_pdf_url?: string | null;
  summary?: string | null;
  detailed_summary?: string | null;
  decisions?: string | null;
  attendees?: object | null;
  bills?: readonly unknown[] | null;
};

export function hasMinutesContent(content: string | null | undefined): boolean {
  return Boolean(content?.trim());
}

export function hasSessionMinutes(
  session: Pick<
    SessionDisplayContent,
    "content" | "has_content" | "minutes_display_mode" | "minutes_pdf_url"
  >
): boolean {
  const hasText =
    session.has_content !== undefined
      ? session.has_content
      : hasMinutesContent(session.content);
  if (session.minutes_display_mode === "pdf") {
    return hasMinutesContent(session.minutes_pdf_url);
  }
  if (session.minutes_display_mode === "both") {
    return hasText || hasMinutesContent(session.minutes_pdf_url);
  }
  return hasText;
}

export function isMeetingUpdating(
  sessions: readonly Pick<
    SessionDisplayContent,
    "content" | "minutes_display_mode" | "minutes_pdf_url"
  >[]
): boolean {
  return sessions.every((session) => !hasSessionMinutes(session));
}

export function hasSessionDetails(session: SessionDisplayContent): boolean {
  return (
    hasSessionMinutes(session) ||
    [session.summary, session.detailed_summary, session.decisions].some(
      hasMinutesContent
    ) ||
    Boolean(session.attendees) ||
    (session.bills?.length ?? 0) > 0
  );
}
