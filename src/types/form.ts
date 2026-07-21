import type { FieldErrors } from "./api";

/** Raw submitted values, kept so the form can repopulate after a failed submit. */
export type BriefFormValues = {
  companyName?: string;
  sector?: string;
  objective?: string;
  audience?: string;
  neededServices?: string[];
  budgetRange?: string;
  desiredDeadline?: string;
};

/**
 * `useActionState` state for the brief form. There is no success variant: a
 * successful submit redirects to the generated brief.
 */
export type BriefFormState = {
  message?: string;
  fieldErrors?: FieldErrors;
  values?: BriefFormValues;
};

/** Emailing the brief stays on the page, so this one has a success variant. */
export type EmailFormState = {
  status: "idle" | "sent" | "error";
  message?: string;
};
