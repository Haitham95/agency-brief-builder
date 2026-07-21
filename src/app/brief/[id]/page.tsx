import Link from "next/link";
import { notFound } from "next/navigation";

import { BriefSummary } from "@/components/BriefSummary";
import { DiscoveryQuestions } from "@/components/DiscoveryQuestions";
import { EmailBriefForm } from "@/components/EmailBriefForm";
import { RecentBriefs } from "@/components/RecentBriefs";
import { SubmittedEntries } from "@/components/SubmittedEntries";
import { getBrief, listRecentBriefs } from "@/lib/brief";

type BriefPageProps = { params: Promise<{ id: string }> };

export default async function BriefPage({ params }: BriefPageProps) {
  const { id } = await params;
  const brief = await getBrief(id);

  if (!brief) notFound();

  const recent = await listRecentBriefs();

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-4 py-10 sm:px-6 sm:py-16">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          Beyond X
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          {brief.input.companyName}
        </h1>
      </header>

      {brief.provider.endsWith("-fallback-mock") && (
        <p
          role="status"
          className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100"
        >
          Our AI service was unavailable, so this brief was written from Beyond X&apos;s
          offline template. It is still a usable starting point, and the team will
          review it before we get in touch.
        </p>
      )}

      <BriefSummary summary={brief.result.summary} />
      <DiscoveryQuestions questions={brief.result.discoveryQuestions} />
      <SubmittedEntries input={brief.input} />
      <EmailBriefForm briefId={brief.id} />
      <RecentBriefs briefs={recent} currentId={brief.id} />

      <Link
        href="/"
        className="inline-flex min-h-11 w-fit items-center rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-200"
      >
        Start another brief
      </Link>
    </main>
  );
}
