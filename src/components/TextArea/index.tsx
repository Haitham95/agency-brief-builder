import type { TextAreaProps } from "./types";

export function TextArea({ id, hasHint, hasError, ...props }: TextAreaProps) {
  return (
    <textarea
      id={id}
      aria-invalid={hasError || undefined}
      aria-describedby={
        [hasHint && `${id}-hint`, hasError && `${id}-error`]
          .filter(Boolean)
          .join(" ") || undefined
      }
      className="min-h-28 w-full resize-y rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 shadow-sm transition-colors placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/20 focus:outline-none disabled:opacity-60 aria-[invalid=true]:border-red-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-100"
      {...props}
    />
  );
}
