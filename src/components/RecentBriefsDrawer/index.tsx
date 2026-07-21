"use client";

import { useRef } from "react";

import { RecentBriefs } from "@/components/RecentBriefs";

import type { RecentBriefsDrawerProps } from "./types";

/**
 * A native <dialog> opened with showModal(): focus trapping, Esc-to-close,
 * backdrop and focus restoration to the trigger all come from the platform.
 */
export function RecentBriefsDrawer({ briefs }: RecentBriefsDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  if (briefs.length === 0) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-500 focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:outline-none dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-500"
      >
        Recent submissions
        <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-xs text-white dark:bg-zinc-100 dark:text-zinc-900">
          {briefs.length}
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="recent-briefs"
        className="ml-auto h-dvh max-h-dvh w-full max-w-sm bg-white p-6 text-zinc-900 backdrop:bg-black/50 dark:bg-zinc-950 dark:text-zinc-50"
      >
        <div className="flex h-full flex-col gap-5 overflow-y-auto">
          <RecentBriefs briefs={briefs} />

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="mt-auto inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-200"
          >
            Close
          </button>
        </div>
      </dialog>
    </>
  );
}
