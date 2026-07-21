import type { BriefSummaryProps } from "./types";

export function BriefSummary({ summary }: BriefSummaryProps) {
  const sections = [
    { heading: "Executive summary", body: summary.executiveSummary },
    { heading: "Key challenge", body: summary.keyChallenge },
    { heading: "Proposed approach", body: summary.proposedApproach },
    { heading: "Estimated scope", body: summary.estimatedScope },
  ];

  return (
    <section aria-labelledby="brief-summary" className="flex flex-col gap-5">
      <h2
        id="brief-summary"
        className="text-xl font-semibold text-zinc-900 dark:text-zinc-50"
      >
        Your brief
      </h2>
      {sections.map(({ heading, body }) => (
        <div key={heading} className="flex flex-col gap-1.5">
          <h3 className="text-sm font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
            {heading}
          </h3>
          <p className="text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
            {body}
          </p>
        </div>
      ))}
    </section>
  );
}
