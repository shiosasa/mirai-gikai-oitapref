import { resolveMayorPolicy } from "../../shared/utils/extract-mayor-policy";

type Props = {
  bio: string | null;
  policy_motto?: string | null;
  policy_heading?: string | null;
  policy_pillars?: string[] | null;
};

export function MayorPolicyPillars({
  bio,
  policy_motto,
  policy_heading,
  policy_pillars,
}: Props) {
  const policy = resolveMayorPolicy({
    bio,
    policy_motto,
    policy_heading,
    policy_pillars,
  });
  if (!policy.motto && policy.pillars.length === 0) return null;

  return (
    <div className="mt-6 border-t border-mirai-border pt-5">
      {policy.heading && (
        <h3 className="text-base font-bold text-mirai-text">
          {policy.heading}
        </h3>
      )}
      {policy.motto && (
        <p className="mt-2 text-sm font-semibold text-mirai-text-secondary">
          基本方針「{policy.motto}」
        </p>
      )}
      {policy.pillars.length > 0 && (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {policy.pillars.map((pillar) => (
            <li
              key={pillar}
              className="rounded-md bg-brand-light px-4 py-3 text-sm font-semibold text-mirai-text"
            >
              {pillar}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
