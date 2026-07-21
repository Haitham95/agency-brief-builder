/**
 * The single response shape for every entry point — the server action and the
 * route handler alike — so the UI and any external consumer parse one thing.
 */
export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

export type ApiError = {
  code: ApiErrorCode;
  message: string;
  fieldErrors?: FieldErrors;
};

export type ApiErrorCode = "VALIDATION_FAILED" | "NOT_FOUND" | "INTERNAL";

/** Keyed by form field name, matching the output of `z.flattenError`. */
export type FieldErrors = Record<string, string[] | undefined>;
