import { formatIsoDate, toSentenceList } from "@/lib/utils";

import type { SubmittedEntriesProps } from "./types";

export function SubmittedEntries({ input }: SubmittedEntriesProps) {
  const entries = [
    { term: "Company", detail: input.companyName },
    { term: "Sector", detail: input.sector },
    { term: "Objective", detail: input.objective },
    { term: "Audience", detail: input.audience },
    { term: "Services", detail: toSentenceList(input.neededServices) },
    { term: "Budget", detail: input.budgetRange },
    { term: "Deadline", detail: formatIsoDate(input.desiredDeadline) },
  ];

  return (
    <section aria-labelledby="submitted-entries" className="flex flex-col gap-3">
      <h2
        id="submitted-entries"
        className="text-xl font-semibold text-zinc-900 dark:text-zinc-50"
      >
        What you told us
      </h2>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[10rem_1fr]">
        {entries.map(({ term, detail }) => (
          <div key={term} className="contents">
            <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              {term}
            </dt>
            <dd className="text-base text-zinc-800 dark:text-zinc-200">{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
