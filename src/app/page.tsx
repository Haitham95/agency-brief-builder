import { BriefForm } from "@/components/BriefForm";
import { RecentBriefsDrawer } from "@/components/RecentBriefsDrawer";
import { listRecentBriefs } from "@/lib/brief";
import { todayIso } from "@/lib/utils";

/**
 * The recent list is read per request. Without this Next prerenders the page at
 * build time and freezes whatever rows existed then into the static HTML.
 */
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const recentBriefs = await listRecentBriefs();

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <header className="mb-8 flex flex-col gap-3">
        <p className="text-sm font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          Beyond X
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          Build your project brief
        </h1>
        <p className="text-base text-zinc-600 dark:text-zinc-400">
          Tell us about the work. We turn it into a structured brief and the
          questions our team would ask in a first call.
        </p>
        <div className="mt-2">
          <RecentBriefsDrawer briefs={recentBriefs} />
        </div>
      </header>

      <BriefForm minDeadline={todayIso()} />
    </main>
  );
}
