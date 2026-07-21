import Link from "next/link";

import { formatIsoDate } from "@/lib/utils";

import type { RecentBriefsProps } from "./types";

export function RecentBriefs({ briefs, currentId }: RecentBriefsProps) {
  if (briefs.length === 0) return null;

  return (
    <section aria-labelledby="recent-briefs" className="flex flex-col gap-3">
      <h2
        id="recent-briefs"
        className="text-xl font-semibold text-zinc-900 dark:text-zinc-50"
      >
        Recent submissions
      </h2>
      <ul className="flex flex-col gap-2">
        {briefs.map((brief) => (
          <li key={brief.id}>
            <Link
              href={`/brief/${brief.id}`}
              aria-current={brief.id === currentId ? "page" : undefined}
              className="flex min-h-11 flex-col justify-center rounded-lg border border-zinc-200 px-4 py-2 transition-colors hover:border-zinc-400 aria-[current=page]:border-zinc-900 aria-[current=page]:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-600 dark:aria-[current=page]:border-zinc-100 dark:aria-[current=page]:bg-zinc-900"
            >
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {brief.input.companyName}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {brief.input.sector} · {brief.input.budgetRange} · due{" "}
                {formatIsoDate(brief.input.desiredDeadline)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
