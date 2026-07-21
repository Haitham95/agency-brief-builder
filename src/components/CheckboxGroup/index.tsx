import type { CheckboxGroupProps } from "./types";

export function CheckboxGroup({
  id,
  name,
  legend,
  options,
  defaultValue = [],
  hint,
  error,
}: CheckboxGroupProps) {
  return (
    <fieldset
      aria-invalid={error ? true : undefined}
      aria-describedby={
        [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") ||
        undefined
      }
      className="flex flex-col gap-1.5"
    >
      <legend className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
        {legend}
      </legend>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-zinc-500 dark:text-zinc-400">
          {hint}
        </p>
      )}
      <div className="mt-1 grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-800 transition-colors has-[:checked]:border-zinc-900 has-[:checked]:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:has-[:checked]:border-zinc-100 dark:has-[:checked]:bg-zinc-900"
          >
            <input
              type="checkbox"
              name={name}
              value={option}
              defaultChecked={defaultValue.includes(option)}
              className="size-4 shrink-0 accent-zinc-900 dark:accent-zinc-100"
            />
            {option}
          </label>
        ))}
      </div>
      {error && (
        <p
          id={`${id}-error`}
          className="text-sm font-medium text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
