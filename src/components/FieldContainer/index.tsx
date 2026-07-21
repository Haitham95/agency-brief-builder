import type { FieldContainerProps } from "./types";

export function FieldContainer({
  id,
  label,
  hint,
  error,
  children,
}: FieldContainerProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
      >
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-zinc-500 dark:text-zinc-400">
          {hint}
        </p>
      )}
      {children}
      {/* No role="alert": the form's summary announces the failure once, and this
          message is read via aria-describedby when the control takes focus. */}
      {error && (
        <p
          id={`${id}-error`}
          className="text-sm font-medium text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}
