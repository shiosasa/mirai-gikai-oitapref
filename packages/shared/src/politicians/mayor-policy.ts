export type MayorPolicy = {
  motto: string | null;
  pillars: string[];
};

export type ResolvedMayorPolicy = {
  motto: string | null;
  heading: string | null;
  pillars: string[];
};

export function formatMayorPolicyHeading(pillarCount: number): string {
  return pillarCount > 0
    ? `まちづくりの${pillarCount}つの柱`
    : "まちづくりの柱";
}

export function extractMayorPolicy(bio: string | null): MayorPolicy {
  if (!bio) return { motto: null, pillars: [] };

  const motto = bio.match(/「([^」]+)」を基本方針/)?.[1] ?? null;
  const pillarText = bio.match(
    /((?:「[^」]+」[、・と\s]*)+)(?:の|を)(?:[\d０-９一二三四五六七八九十]+つ(?:の|を)?)?[^。「]*?柱/
  )?.[1];
  const pillars = pillarText
    ? Array.from(pillarText.matchAll(/「([^」]+)」/g), (match) => match[1])
    : [];

  return { motto, pillars };
}

export function resolveMayorPolicy(input: {
  bio: string | null;
  policy_motto?: string | null;
  policy_heading?: string | null;
  policy_pillars?: string[] | null;
}): ResolvedMayorPolicy {
  const motto = input.policy_motto?.trim() || null;
  const customHeading = input.policy_heading?.trim() || null;
  const pillars = (input.policy_pillars ?? [])
    .map((item) => item.trim())
    .filter(Boolean);

  if (motto !== null || customHeading !== null || pillars.length > 0) {
    return {
      motto,
      heading:
        customHeading ??
        (pillars.length > 0 ? formatMayorPolicyHeading(pillars.length) : null),
      pillars,
    };
  }

  const extracted = extractMayorPolicy(input.bio);
  return {
    motto: extracted.motto,
    heading:
      extracted.pillars.length > 0
        ? formatMayorPolicyHeading(extracted.pillars.length)
        : null,
    pillars: extracted.pillars,
  };
}
